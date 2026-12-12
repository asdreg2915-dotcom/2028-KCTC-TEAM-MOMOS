// 브이월드(국토교통부) 건물을 우리 서버 대리 경로(/api/walk/vworld, 서울 지역)로 받아 .cache/vworld/<장소>.json 에 둔다.
// 모양 · 용도 · 높이 · 층수 = GIS건물통합정보(data=bldg), 이름 = 도로명주소 건물(가운데가 안에 들어가는 것).
// 열쇠는 서버 환경변수에만 있다. 이 스크립트는 열쇠를 모른다.
// 사용: NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt node scripts/vworld_fetch.mjs [id…]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AREAS } from "./osm-places.mjs";

const BASE = process.env.WALK_BASE ?? "https://2028-kctc-team-momos1.vercel.app";
const OUT = join(import.meta.dirname, "..", ".cache", "vworld");
mkdirSync(OUT, { recursive: true });

async function all(id, data) {
  const items = [];
  for (let page = 1; page <= 50; page++) {
    const r = await fetch(`${BASE}/api/walk/vworld?place=${id}&page=${page}${data ? `&data=${data}` : ""}&v=2`);
    const j = await r.json().catch(() => ({ status: `HTTP ${r.status}` }));
    if (j.status === "NOT_FOUND") break;
    if (j.status !== "OK") throw new Error(`${id} ${data ?? "spbd"} ${page}쪽: ${j.status} ${JSON.stringify(j.error ?? j.body ?? "")}`);
    items.push(...j.items);
    if (+j.page.current >= +j.page.total) break;
  }
  return items;
}

const mid = (ring) => [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
function inside(ring, [x, y]) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

const only = process.argv.slice(2);
for (const { id } of AREAS.filter((p) => !only.length || only.includes(p.id))) {
  const [bldg, spbd] = [await all(id, "bldg"), await all(id)];
  for (const b of bldg) {
    const ring = b.g[0];
    if (!ring) continue;
    const m = spbd.find((s) => s.g[0] && inside(ring, mid(s.g[0])));
    if (m?.n && !b.n) b.n = m.n;
    if (m?.f && !b.f) b.f = m.f;
  }
  // 통합정보에 없는 도로명주소 건물(가운데가 어떤 통합정보 건물에도 안 들어감)은 덧붙임
  const extra = spbd.filter((s) => s.g[0] && !bldg.some((b) => b.g[0] && inside(b.g[0], mid(s.g[0]))));
  const items = [...bldg, ...extra];
  writeFileSync(join(OUT, `${id}.json`), JSON.stringify({ items }));
  console.log(`${id}: 통합정보 ${bldg.length} + 주소건물 ${extra.length} · 용도 있음 ${bldg.filter((b) => b.u).length}`);
}
