import { diff, isEmpty, merge, type Snapshot } from "./merge.ts";

/**
 * 서버 인스턴스 하나가 들고 있는 팀 기록 (서버 전용). 모든 기기가 같은 메모리를 보고, 바뀌는 순간 기다리던 요청을 깨운다.
 * 인스턴스가 여럿이면 저장소를 다시 읽을 때(기다리는 요청이 있으면 2.5초마다) 따라잡는다.
 */
let snap: Snapshot | null = null;
let readAt = 0;
/** 저장소를 빠짐없이 읽은 적이 있나. 아니면 기기가 바뀐 것만 보내는 것을 받지 않는다 (기기 문서를 덜 찬 것으로 덮어쓰지 않게) */
let complete = false;
/** 저장소에 들어 있는 것으로 확인된 기록 */
let saved: Snapshot | null = null;

/** 최근 판들: 기기가 '여기까지 받았다'고 하면 그 뒤 바뀐 것만 준다. 오래된 판은 버리고 전부 준다 */
const KEEP = 80;
const revs = new Map<string, Snapshot>();
const boot = Math.random().toString(36).slice(2, 8);
let count = 0;
let current = "";
const waiters = new Set<() => void>();

function commit(next: Snapshot) {
  if (snap && isEmpty(diff(snap, next))) return snap;
  snap = next;
  current = `${boot}-${++count}`;
  revs.set(current, next);
  if (revs.size > KEEP) revs.delete(revs.keys().next().value!);
  [...waiters].forEach((w) => w());
  return next;
}

export const known = () => snap;
export const loaded = () => complete;
export const fresh = (ms: number) => !!snap && Date.now() - readAt < ms;
export const revOf = (rev: string) => revs.get(rev) ?? null;
/** 이 기록의 판 번호 (안 주면 지금 판) */
export function changed(of?: Snapshot) {
  if (of && of !== snap) for (const [k, v] of revs) if (v === of) return k;
  return current;
}

/** 기기가 보낸 것을 더한다 */
export const put = (mine: Snapshot) => commit(merge(snap ? [snap, mine] : [mine]));

export const unsaved = (s: Snapshot) => diff(saved, s);
export const markSaved = (s: Snapshot) => {
  saved = merge(saved ? [saved, s] : [s]);
};

/** 저장소 읽기는 한 번에 하나만: 겹치면 같은 결과를 같이 기다린다. 읽지 못했으면 false */
let reading: Promise<boolean> | null = null;
export function hold(read: () => Promise<{ docs: Snapshot[]; all: boolean } | null>) {
  reading ??= read()
    .then((got) => {
      if (!got) return false;
      const stored = merge(got.docs);
      complete ||= got.all;
      saved = merge(saved ? [saved, stored] : [stored]);
      commit(merge(snap ? [snap, stored] : [stored]));
      readAt = Date.now();
      return true;
    })
    .finally(() => {
      reading = null;
    });
  return reading;
}

const REREAD_MS = 2_500;

/** has 뒤로 바뀐 게 생길 때까지 (또는 ms 까지) 기다린다 */
export async function waitChange(has: Snapshot, ms: number, signal: AbortSignal, reread: () => Promise<unknown>) {
  const end = Date.now() + ms;
  const same = () => !snap || snap === has || isEmpty(diff(has, snap));
  while (same() && Date.now() < end && !signal.aborted) {
    if (!fresh(REREAD_MS)) void reread().catch(() => {});
    await new Promise<void>((done) => {
      const wake = () => {
        clearTimeout(t);
        waiters.delete(wake);
        signal.removeEventListener("abort", wake);
        done();
      };
      const t = setTimeout(wake, Math.max(1, Math.min(REREAD_MS, end - Date.now())));
      waiters.add(wake);
      signal.addEventListener("abort", wake);
    });
  }
}
