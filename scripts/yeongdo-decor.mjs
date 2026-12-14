// 영도 2D 귀여운 MMORPG 풍 꾸미기(사용자 요청: 컨셉 리셋 → 귀여운 2D MMORPG): 숲 덩어리 나무 · 꽃 · 덤불 · 바위 · 길가 가로등.
// 자리는 지도 자료(바다 · 길 · 건물 · 산책 코스)를 피해 정해지는 장식이고 실물 나무 위치가 아니다.
// 나무는 town.trees(부딪힘), 작은 장식은 town.deco = [x, y, 종류, …] (0 꽃 · 1 덤불 · 2 바위 · 3 풀숲 · 4 버섯), 가로등은 props(lamp).
import { segDist } from "./town-geom.mjs";

/** 자리마다 늘 같은 0~1 값(새로 만들어도 같은 그림) */
const hash = (x, y, s = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** 부드러운 덩어리(숲) 값: 칸 꼭짓점 값을 섞음 */
const noise = (x, y, cell) => {
  const [gx, gy] = [Math.floor(x / cell), Math.floor(y / cell)];
  const [fx, fy] = [x / cell - gx, y / cell - gy];
  const s = (t) => t * t * (3 - 2 * t);
  const a = hash(gx, gy, 9);
  const b = hash(gx + 1, gy, 9);
  const c = hash(gx, gy + 1, 9);
  const d = hash(gx + 1, gy + 1, 9);
  return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy);
};

/** city(x, y) = 0~1 도심 정도(높을수록 숲 덩어리를 덜 둠, 없으면 0) */
export function decorate({ W, H, inSea, roads, bldgs, route, start, bench, city = () => 0 }) {
  const segs = [];
  for (const r of roads) for (let i = 0; i + 3 < r.p.length; i += 2) segs.push([r.p[i], r.p[i + 1], r.p[i + 2], r.p[i + 3], r.w / 2]);
  const routeSegs = route.slice(1).map((p, i) => [...route[i], ...p]);
  const boxes = bldgs.map((b) => {
    const xs = b.p.filter((_, i) => !(i % 2));
    const ys = b.p.filter((_, i) => i % 2);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  });
  const roadGap = (x, y) => Math.min(...segs.map(([ax, ay, bx, by, hw]) => segDist(x, y, ax, ay, bx, by) - hw));
  const free = (x, y, pad, along = 40 + pad) => {
    if (x < 30 || y < 30 || x > W - 30 || y > H - 30) return false;
    if (inSea(x, y) || inSea(x, y + pad) || inSea(x + pad, y) || inSea(x - pad, y)) return false;
    // 건물 앞(남쪽)은 마당으로 넉넉히 비움, 나무는 산책 코스에서 더 멀리(잎이 길 위 캐릭터를 가리지 않게)
    if (boxes.some(([x0, y0, x1, y1]) => x > x0 - pad && x < x1 + pad && y > y0 - pad && y < y1 + pad * 3)) return false;
    if (routeSegs.some((s) => segDist(x, y, ...s) < along)) return false;
    if (Math.hypot(x - start[0], y - start[1]) < 160 || (bench && Math.hypot(x - bench[0], y - bench[1]) < 110)) return false;
    return roadGap(x, y) > pad;
  };
  const trees = [];
  const deco = [];
  const STEP = 84;
  for (let gy = STEP / 2; gy < H; gy += STEP)
    for (let gx = STEP / 2; gx < W; gx += STEP) {
      const [x, y] = [Math.round(gx + (hash(gx, gy) - 0.5) * 50), Math.round(gy + (hash(gy, gx) - 0.5) * 50)];
      const n = noise(x, y, 520) - city(x, y) * 0.35;
      if (n > 0.6 && hash(x, y, 2) < 0.8 && free(x, y, 34, 170)) trees.push(x, y);
      else if (n > 0.48 && hash(x, y, 3) < 0.14 && free(x, y, 30, 170)) trees.push(x, y);
    }
  for (let gy = 30; gy < H; gy += 60)
    for (let gx = 30; gx < W; gx += 60) {
      const [x, y] = [Math.round(gx + (hash(gx, gy, 5) - 0.5) * 44), Math.round(gy + (hash(gy, gx, 5) - 0.5) * 44)];
      const r = hash(x, y, 6);
      if (r > 0.1 || !free(x, y, 14)) continue;
      const k = r < 0.045 ? 0 : r < 0.065 ? 3 : r < 0.08 ? 1 : r < 0.093 ? 2 : 4;
      deco.push(x, y, k);
    }
  // 산책 코스 옆 가로등(코스 길이 따라 약 22m마다, 물 반대쪽)
  const props = [];
  let carry = 0;
  for (const [ax, ay, bx, by] of routeSegs) {
    const l = Math.hypot(bx - ax, by - ay);
    for (let d = 132 - carry; d < l; d += 132) {
      const [x, y] = [ax + ((bx - ax) * d) / l, ay + ((by - ay) * d) / l];
      const [nx, ny] = [-(by - ay) / l, (bx - ax) / l];
      const side = inSea(x + nx * 60, y + ny * 60) ? -1 : 1;
      const [px, py] = [Math.round(x + nx * 34 * side), Math.round(y + ny * 34 * side)];
      if (!inSea(px, py)) props.push({ k: "lamp", x: px, y: py });
    }
    carry = (carry + l) % 132;
  }
  return { trees, deco, props };
}
