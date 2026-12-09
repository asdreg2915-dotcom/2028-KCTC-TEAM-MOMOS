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
}

/** 시트에서 사람이 읽는 표 한 줄 (세션 하나) */
export type TableRow = (string | number)[];

const PREFIX = "momos-sync/devices/";

const blob: Backend = {
  name: "server",
  async readAll() {
    const docs: Snapshot[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
      for (const b of page.blobs) {
        const file = await get(b.pathname, { access: "private" });
        if (file?.stream) docs.push(JSON.parse(await new Response(file.stream).text()));
      }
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
});

export function backends(): Backend[] {
  const b: Backend[] = [];
  if (process.env.SYNC_FILE_DIR && !process.env.VERCEL) b.push(files(process.env.SYNC_FILE_DIR));
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) b.push(blob);
  if (process.env.SHEETS_WEBAPP_URL) b.push(sheets);
  return b;
}
