import { after } from "next/server";
import { denied, syncLocked } from "@/lib/sync/team";
import { backends, type Backend, type TableRow } from "@/lib/sync/backends";
import { changed, fresh, hold, known, loaded, put, revOf, unsaved, markSaved, waitChange } from "@/lib/sync/hub";
import { diff, isEmpty, validSnapshot, type Snapshot } from "@/lib/sync/merge.ts";
import type { Profile, Session } from "@/lib/types";

/**
 * 팀 저장 API.
 *  GET  → 저장소가 연결돼 있는지만 (기록은 주지 않는다). ?backups=1 → 되살릴 수 있는 백업 시각 목록
 *  POST → 이 기기 것을 합친 기록에 더해 저장하고, 이 기기에 없는 것을 돌려준다. {restore: 시각} → 그 백업
 *    rev 를 보내면(그 판까지 받은 기기) 바뀐 것만 오간다. {wait: true, rev} → 다른 기기가 바꿀 때까지 기다렸다 바로 돌려준다
 *    합친 기록은 서버 메모리(lib/sync/hub)에 있고, 저장소는 뒤에서 다시 읽는다
 * 앱을 연 기기는 모두 자동으로 저장한다(같은 주소에서 온 요청만). SYNC_LOCK=1 이면 팀 코드가 있어야 한다 (lib/sync/team).
 * 시간마다 한 번 합친 기록 전체를 백업으로 남긴다 (momos-sync/backups/<시각>.json, 덮어쓰지 않음).
 */
const NO_STORE = { "Cache-Control": "no-store" };
/** 기다리는 요청은 20초까지 (그 뒤 기기가 다시 건다) */
export const maxDuration = 60;
const WAIT_MS = 20_000;
/** 저장소 하나가 오래 걸리면 다음 저장소로 (서버가 재시도에 묶여 있어도 시트로 넘어간다) */
const LIMIT_MS = 6000;
/** 방금 실패한 저장소는 1분 동안 건너뛴다 (같은 서버 인스턴스 안에서) */
const downUntil = new Map<string, number>();
const within = <T>(p: Promise<T>) =>
  Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), LIMIT_MS))]);

/** 백업 이름 = 한국 시각 "YYYY-MM-DDTHH" */
const hourKey = (t: number) => new Date(t + 9 * 3600_000).toISOString().slice(0, 13);
/** 이 서버 인스턴스에서 이미 백업한 시각 (같은 시간에 또 쓰지 않게) */
let backedUp = "";

export async function GET(request: Request) {
  const list = backends();
  if (new URL(request.url).searchParams.has("backups")) {
    const stop = denied(request);
    if (stop) return stop;
    const b = list.find((x) => x.backups);
    const hours = b ? await within(b.backups!()).catch(() => [] as string[]) : [];
    return Response.json({ backups: hours.sort().reverse().slice(0, 72) }, { headers: NO_STORE });
  }
  // 값은 절대 내보내지 않고, 어떤 설정이 들어와 있는지만
  return Response.json(
    {
      enabled: list.length > 0,
      backends: list.map((b) => b.name),
      teamCode: !!process.env.SYNC_TEAM_CODE,
      locked: syncLocked(),
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    },
    { headers: NO_STORE },
  );
}

/** 시트에 함께 쓰는 사람용 표: 세션 하나에 한 줄 */
function table(snap: Snapshot): TableRow[] {
  const names = new Map<string, string>();
  for (const [k, v] of Object.entries(snap.records)) if (k.startsWith("p:")) names.set((v as Profile).id, (v as Profile).name);
  return Object.entries(snap.records)
    .filter(([k]) => k.startsWith("s:"))
    .map(([, v]) => v as Session)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((s) => {
      const graded = s.sets.filter((x) => x.answer !== null);
      const correct = graded.filter((x) => x.pick === x.answer).length;
      const time = s.timeMs === null ? "" : `${Math.floor(s.timeMs / 60000)}:${String(Math.floor(s.timeMs / 1000) % 60).padStart(2, "0")}`;
      return [s.date, names.get(s.profileId) ?? "", `${s.setCount}세트`, s.status === "submitted" ? "제출" : "푸는 중", correct, graded.length, time, s.beans.join(", "), s.note];
    });
}

/** 저장소를 모두 읽어 메모리에 합친다. 하나라도 읽었으면 true */
async function refresh(list: Backend[]) {
  return hold(async () => {
    const read = await Promise.allSettled(list.map((b) => within(b.readAll())));
    read.forEach((r, i) => {
      if (r.status === "fulfilled") return;
      console.error(`sync read failed on ${list[i].name}`, r.reason);
      downUntil.set(list[i].name, Date.now() + 60_000);
    });
    if (!read.some((r) => r.status === "fulfilled")) return null;
    const docs = read.flatMap((r) => (r.status === "fulfilled" ? r.value : [])).map((d) => validSnapshot(d)).filter((d): d is Snapshot => !!d);
    return { docs, all: list.length === backends().length && read.every((r) => r.status === "fulfilled") };
  });
}

let writeFailed = false;
let writing: Promise<boolean> | null = null;
/**
 * 저장소에 아직 없는 것을 쓴다. 한 번에 하나씩, 쓰는 동안 더 바뀌면 그것까지 모아 한 번 더 쓴다 (늦게 끝난 옛 쓰기가 새것을 덮지 않게).
 * 늘 합친 기록 전체를 쓰므로 어느 기기 문서에 써도 된다.
 */
async function flush(device: string): Promise<boolean> {
  while (known() && !isEmpty(unsaved(known()!))) {
    writing ??= writeOnce(device).finally(() => (writing = null));
    if (!(await writing)) return false;
  }
  return true;
}

async function writeOnce(device: string) {
  const snap = known()!;
  for (const b of backends()) {
    if ((downUntil.get(b.name) ?? 0) > Date.now() && backends().length > 1) continue;
    try {
      await within(b.write(device, snap, table(snap)));
      markSaved(snap);
      writeFailed = false;
      return true;
    } catch (e) {
      console.error(`sync write failed on ${b.name}`, e);
      downUntil.set(b.name, Date.now() + 60_000);
    }
  }
  writeFailed = true;
  return false;
}

/** 시간마다 한 번 전체 백업 (응답을 보낸 뒤에, 실패해도 저장은 계속) */
async function backup(list: Backend[]) {
  const hour = hourKey(Date.now());
  const keeper = list.find((x) => x.backup);
  const snap = known();
  if (!keeper || !snap || !loaded() || backedUp === hour || !Object.keys(snap.records).length) return;
  backedUp = hour;
  await within(keeper.backup!(hour, snap)).catch(() => {});
}

export async function POST(request: Request) {
  const stop = denied(request);
  if (stop) return stop;
  const all = backends();
  const up = all.filter((b) => (downUntil.get(b.name) ?? 0) < Date.now());
  const list = up.length ? up : all;
  if (!list.length) return Response.json({ error: "연결된 저장소가 없어요" }, { status: 503, headers: NO_STORE });

  let body: { device?: unknown; snapshot?: unknown; restore?: unknown; rev?: unknown; partial?: unknown; wait?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "잘못된 요청" }, { status: 400, headers: NO_STORE });
  }
  if (typeof body.restore === "string") {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}$/.test(body.restore)) return Response.json({ error: "잘못된 백업" }, { status: 400, headers: NO_STORE });
    const b = list.find((x) => x.readBackup);
    const snap = b ? validSnapshot(await within(b.readBackup!(body.restore)).catch(() => null)) : null;
    if (!snap) return Response.json({ error: "백업을 찾지 못했어요" }, { status: 404, headers: NO_STORE });
    return Response.json({ snapshot: snap }, { headers: NO_STORE });
  }
  const device = typeof body.device === "string" && /^[a-z0-9]{8,40}$/.test(body.device) ? body.device : null;
  const rev = typeof body.rev === "string" ? body.rev : null;

  if (body.wait === true && device && rev) {
    const has = revOf(rev);
    if (known() && has) await waitChange(has, WAIT_MS, request.signal, () => refresh(list));
    else if (!fresh(60_000)) await refresh(list);
    if (!known()) return Response.json({ error: "저장소를 읽지 못했어요" }, { status: 502, headers: NO_STORE });
    return Response.json({ snapshot: diff(has, known()!), rev: changed(), backend: list[0].name }, { headers: NO_STORE });
  }

  const mine = validSnapshot(body.snapshot);
  if (!device || !mine) return Response.json({ error: "기록 형식이 올바르지 않아요" }, { status: 400, headers: NO_STORE });

  // 메모리에 있으면 기다리지 않고 쓴다. 오래됐으면 응답 뒤에 다시 읽고, 처음이거나 1분 넘었으면 먼저 읽는다
  if (!fresh(60_000)) await refresh(list);
  else if (!fresh(2_500)) after(() => refresh(list));
  const partial = body.partial === true;
  // 이 서버가 준 판이 아니면(다른 인스턴스 · 새로 뜬 서버) 앞서 보낸 것을 모를 수 있으니 전부 다시 받는다
  if (partial && (!loaded() || !rev || !revOf(rev))) return Response.json({ needFull: true }, { status: 409, headers: NO_STORE });

  // 합치는 순간 기다리던 다른 기기들에 바로 간다 (저장소에 쓰는 것을 기다리지 않음)
  const merged = put(mine);
  const reply = () => Response.json({ snapshot: diff(partial && rev ? revOf(rev) : null, merged), rev: changed(merged), backend: list[0].name }, { headers: NO_STORE });
  after(() => backup(list));
  if (isEmpty(unsaved(merged))) return reply();
  // 저장소 쓰기(2~3초)는 응답 뒤에: 연달아 누른 다음 동작이 밀리지 않게. 직전 쓰기가 실패했으면 결과를 보고 답한다
  if (!writeFailed) {
    after(() => flush(device));
    return reply();
  }
  if (await flush(device)) return reply();
  return Response.json({ error: "저장소에 쓰지 못했어요. 기기에는 저장돼 있어요" }, { status: 502, headers: NO_STORE });
}
