import { get, list, put } from "@vercel/blob";
import type { Snapshot } from "./merge.ts";

/**
 * 팀 저장소 (서버 전용). 기기마다 문서 하나 — 서로 덮어쓰지 않는다.
 *  1) Vercel Blob (비공개 저장소) — 기본 서버 저장. 프로젝트에 연결하면 BLOB_STORE_ID + 자동 OIDC 로그인(요즘 기본) 또는 BLOB_READ_WRITE_TOKEN 이 들어온다
 *  2) 구글 시트 (Apps Script 웹 앱, SHEETS_WEBAPP_URL + SHEETS_SECRET) — 서버 저장이 없거나 안 될 때
 * 읽기는 되는 곳을 모두 읽어 합치고, 쓰기는 앞에서부터 처음 성공한 곳에 한다.
 */
export interface Backend {
  name: "server" | "sheets";
  readAll(): Promise<Snapshot[]>;
  write(device: string, doc: Snapshot, table: TableRow[]): Promise<void>;
  /** 시간마다 한 번, 합친 기록 전체를 남긴다 (있으면 건너뜀). 실수로 지워도 되살릴 수 있게 */
  backup?(hour: string, doc: Snapshot): Promise<void>;
  backups?(): Promise<string[]>;
  readBackup?(hour: string): Promise<Snapshot | null>;
}

/** 시트에서 사람이 읽는 표 한 줄 (세션 하나) */
export type TableRow = (string | number)[];

const PREFIX = "momos-sync/devices/";
const BACKUP = "momos-sync/backups/";

/** 이미 읽은 기기 문서 (경로 → 버전 · 내용). 안 바뀐 문서는 다시 내려받지 않는다: 첫 읽기 2~3초, 그 뒤는 목록 한 번 + 바뀐 것만 */
const seen = new Map<string, { tag: string; doc: Snapshot }>();
async function cached(path: string, tag: string, read: () => Promise<Snapshot | null>) {
  const had = seen.get(path);
  if (had?.tag === tag) return had.doc;
  const doc = await read();
  if (doc) seen.set(path, { tag, doc });
  return doc;
}

const blob: Backend = {
  name: "server",
  async readAll() {
    const docs: Snapshot[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
      // CDN 캐시를 거치면 덮어쓴 기기 문서가 1분 가까이 옛날 것으로 보인다 → 늘 원본에서, 한꺼번에 읽는다
      const read = await Promise.all(
        page.blobs.map((b) =>
          cached(b.pathname, `${b.etag}|${new Date(b.uploadedAt).getTime()}|${b.size}`, async () => {
            const file = await get(b.pathname, { access: "private", useCache: false });
            return file?.stream ? JSON.parse(await new Response(file.stream).text()) : null;
          }),
        ),
      );
      docs.push(...read.filter((d) => d !== null));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return docs;
  },
  async write(device, doc) {
    await put(`${PREFIX}${device}.json`, JSON.stringify(doc), {
      access: "private",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
    });
  },
  async backup(hour, doc) {
    await put(`${BACKUP}${hour}.json`, JSON.stringify(doc), { access: "private", allowOverwrite: false, addRandomSuffix: false, contentType: "application/json" });
  },
  async backups() {
    const out: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: BACKUP, cursor, limit: 1000 });
      out.push(...page.blobs.map((b) => b.pathname.slice(BACKUP.length, -5)));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return out;
  },
  async readBackup(hour) {
    const file = await get(`${BACKUP}${hour}.json`, { access: "private", useCache: false }).catch(() => null);
    return file?.stream ? JSON.parse(await new Response(file.stream).text()) : null;
  },
};

async function callSheets(body: object) {
  const res = await fetch(process.env.SHEETS_WEBAPP_URL as string, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ secret: process.env.SHEETS_SECRET ?? "", ...body }),
    redirect: "follow",
    cache: "no-store",
  });
  const out = await res.json();
  if (!res.ok || !out.ok) throw new Error(out.error ?? `sheets ${res.status}`);
  return out;
}

const sheets: Backend = {
  name: "sheets",
  async readAll() {
    const out = await callSheets({ op: "list" });
    return (out.docs as string[]).map((d) => JSON.parse(d));
  },
  async write(device, doc, table) {
    await callSheets({ op: "put", device, doc: JSON.stringify(doc), table });
  },
};

/** 로컬 시험용 (SYNC_FILE_DIR): 폴더에 기기별 JSON 파일. Vercel 에서는 쓰지 않는다 */
const files = (dir: string): Backend => ({
  name: "server",
  async readAll() {
    const { readdir, readFile } = await import("node:fs/promises");
    const names = await readdir(dir).catch(() => [] as string[]);
    return Promise.all(names.filter((n) => n.endsWith(".json")).map(async (n) => JSON.parse(await readFile(`${dir}/${n}`, "utf8"))));
  },
  async write(device, doc) {
    const { mkdir, writeFile } = await import("node:fs/promises");
    await mkdir(dir, { recursive: true });
    await writeFile(`${dir}/${device}.json`, JSON.stringify(doc));
  },
  async backup(hour, doc) {
    const { mkdir, writeFile } = await import("node:fs/promises");
    await mkdir(`${dir}/backups`, { recursive: true });
    await writeFile(`${dir}/backups/${hour}.json`, JSON.stringify(doc), { flag: "wx" });
  },
  async backups() {
    const { readdir } = await import("node:fs/promises");
    return (await readdir(`${dir}/backups`).catch(() => [] as string[])).filter((n) => n.endsWith(".json")).map((n) => n.slice(0, -5));
  },
  async readBackup(hour) {
    const { readFile } = await import("node:fs/promises");
    return JSON.parse(await readFile(`${dir}/backups/${hour}.json`, "utf8").catch(() => "null"));
  },
});

export function backends(): Backend[] {
  const b: Backend[] = [];
  if (process.env.SYNC_FILE_DIR && !process.env.VERCEL) b.push(files(process.env.SYNC_FILE_DIR));
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) b.push(blob);
  if (process.env.SHEETS_WEBAPP_URL) b.push(sheets);
  return b;
}
