// 브이월드(국토교통부) 건물을 우리 서버 대리 경로(/api/walk/vworld, 서울 지역)로 받아 .cache/vworld/<장소>.json 에 둔다.
// 열쇠는 서버 환경변수에만 있다. 이 스크립트는 열쇠를 모른다.
// 사용: node scripts/vworld_fetch.mjs [id…]   (WALK_BASE 로 서버 주소를 바꿀 수 있음)
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AREAS } from "./osm-places.mjs";

const BASE = process.env.WALK_BASE ?? "https://2028-kctc-team-momos1.vercel.app";
const OUT = join(import.meta.dirname, "..", ".cache", "vworld");
mkdirSync(OUT, { recursive: true });

const only = process.argv.slice(2);
for (const { id } of AREAS.filter((p) => !only.length || only.includes(p.id))) {
  const items = [];
  for (let page = 1; page <= 50; page++) {
    const r = await fetch(`${BASE}/api/walk/vworld?place=${id}&page=${page}`);
    const j = await r.json().catch(() => ({ status: `HTTP ${r.status}` }));
    if (j.status === "NOT_FOUND") break;
    if (j.status !== "OK") throw new Error(`${id} ${page}쪽: ${j.status} ${JSON.stringify(j.error ?? j.body ?? "")}`);
    items.push(...j.items);
    if (+j.page.current >= +j.page.total) break;
  }
  writeFileSync(join(OUT, `${id}.json`), JSON.stringify({ items }));
  console.log(`${id}: 건물 ${items.length}`);
}
