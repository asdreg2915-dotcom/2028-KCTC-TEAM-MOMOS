// 산책 지도 대표 장소 이름표(marks): 실제 장소 자료(Overture places) · 실제 선(강 · 철도) 이름에서만 고름
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const UPM = 6;
const CACHE = join(import.meta.dirname, "..", ".cache", "overture");

/**
 * 동네를 알아볼 대표 장소(사용자 요청: 기본 확대에선 모모스 + 대표 장소 이름만, 나머지는 확대 · 탭할 때).
 * 이름 · 좌표는 Overture places 실제 자료에서만(지어내지 않음). r = 1 기본 확대에서도 보임, 2 = 확대했을 때만.
 * bridge = 그 이름의 다리 위(그려진 다리 선에서 장소 좌표와 가장 가까운 점)에 이름표. 가게면 그 건물 간판을 늘 보이게(lm).
 */
const LANDMARKS = {
  yeongdo: [
    { n: "부산대교", r: 1, bridge: true },
    { n: "홈플러스 영도점", r: 1 },
    { n: "영도 마리나", r: 2 },
  ],
  // 온천장: 실제 도시철도 1호선(지상 구간, Overture 철도 선) 위 온천장역 · 실제 강 이름 온천천
  oncheonjang: [
    { n: "온천장역", r: 1, st: true },
    { n: "온천천", r: 1, line: "river" },
    { n: "동해중학교", r: 2 },
  ],
};
export function landmarks(id, world, P) {
  const file = join(CACHE, `${id}-places.json`);
  if (!LANDMARKS[id] || !existsSync(file)) return [];
  const places = JSON.parse(readFileSync(file, "utf8"));
  const marks = [];
  for (const m of LANDMARKS[id]) {
    if (m.line) {
      // 이름 있는 실제 선(강 · 철도)에서 시작 자리와 가장 가까운 점(지도 안쪽, 시작 화면 위쪽 알약에 가리지 않게 너무 위는 뺌)
      let best = Infinity, at = null;
      for (const r of world.roads.filter((o) => o.k === m.line && o.n === m.n))
        for (let i = 0; i + 3 < r.p.length; i += 2) {
          const [ax, ay, bx, by] = r.p.slice(i, i + 4);
          for (let k = 0; k <= 40; k++) {
            const qx = Math.round(ax + ((bx - ax) * k) / 40), qy = Math.round(ay + ((by - ay) * k) / 40);
            if (qx < 120 || qy < 80 || qx > world.w - 120 || qy > world.h - 80) continue;
            const out = qy < world.start[1] - 300 || Math.abs(qx - world.start[0]) > 170;
            const d = Math.hypot(qx - world.start[0], qy - world.start[1]) + (out ? 1e6 : 0);
            if (d < best) [best, at] = [d, [qx, qy]];
          }
        }
      if (at) marks.push({ t: m.n, x: at[0], y: at[1], r: m.r });
      continue;
    }
    const pl = places.find((x) => x.n === m.n);
    if (!pl) continue;
    let [x, y] = P({ lon: pl.lon, lat: pl.lat });
    const b = world.bldgs.find((o) => o.s === m.n);
    if (b) { b.lm = m.r; continue; }
    if (m.bridge) {
      const pl0 = [x, y];
      let best = Infinity;
      for (const r of world.roads.filter((o) => o.b && o.k !== "foot"))
        for (let i = 0; i + 3 < r.p.length; i += 2) {
          // 선분 위 가장 가까운 점(지도 안쪽만)
          const [ax, ay, bx, by] = r.p.slice(i, i + 4);
          for (let k = 0; k <= 20; k++) {
            const qx = ax + ((bx - ax) * k) / 20, qy = ay + ((by - ay) * k) / 20;
            if (qx < 60 || qy < 60 || qx > world.w - 60 || qy > world.h - 60) continue;
            const d = Math.hypot(qx - pl0[0], qy - pl0[1]);
            if (d < best) [best, x, y] = [d, qx, qy];
          }
        }
    }
    if (m.st) {
      // 역: 실제 철도 선 위 가장 가까운 점에 작은 역 표시
      let best = Infinity;
      const pl0 = [x, y];
      for (const r of world.roads.filter((o) => o.k === "rail"))
        for (let i = 0; i + 3 < r.p.length; i += 2) {
          const [ax, ay, bx, by] = r.p.slice(i, i + 4);
          for (let k = 0; k <= 40; k++) {
            const qx = ax + ((bx - ax) * k) / 40, qy = ay + ((by - ay) * k) / 40;
            const d = Math.hypot(qx - pl0[0], qy - pl0[1]);
            if (d < best) [best, x, y] = [d, qx, qy];
          }
        }
      if (best > 60 * UPM) continue;
    }
    if (x > 0 && y > 0 && x < world.w && y < world.h) marks.push({ t: m.n, x: Math.round(x), y: Math.round(y), r: m.r, ...(m.st ? { st: 1 } : {}) });
  }
  return marks;
}

