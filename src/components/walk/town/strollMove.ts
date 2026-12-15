import type { Stroll } from "@/lib/walk/stroll";
import type { Town } from "@/lib/walk/town";

/** 카메라가 따라오는 빠르기(클수록 바짝): 캐릭터를 정중앙에 못 박지 않고 조금 늦게 따라옴 */
const FOLLOW = 2.6;
/** 걷는 쪽으로 미리 보여 주는 거리(그림 단위): 걷기 전에 다음 풍경이 조금 보이게 */
const LEAD = 150;
/** 멈춰 있을 때 다음 길잡이 쪽으로 기울이는 거리 */
const PEEK = 110;

export type Cam = { x: number; y: number; z: number; lx: number; ly: number };

/** 다음 길잡이 점: 지금 자리에서 가장 가까운 코스 구간의 끝 */
export function nextRoutePoint(s: Stroll, x: number, y: number): [number, number] | null {
  let best = -1;
  let bd = Infinity;
  s.route.forEach(([px, py], i) => {
    const d = Math.hypot(px - x, py - y);
    if (d < bd) [bd, best] = [d, i];
  });
  if (best < 0) return null;
  if (best === 0 && bd < 60 && s.peek0) return s.peek0;
  const i = bd < 60 ? best + 1 : best;
  return s.route[Math.min(i, s.route.length - 1)];
}

/**
 * 한 프레임 카메라: 목표 = 캐릭터 + 앞을 내다보는 만큼(움직이면 그 방향, 멈추면 다음 길잡이 쪽, 앉으면 바라보는 곳 쪽),
 * 지금 자리에서 목표로 부드럽게 다가감(배율도 같이). 반환 = 화면 왼쪽 위 그림 좌표
 */
export function moveCam(c: Cam, o: { x: number; y: number; vx: number; vy: number; dt: number; zoom: number; view: [number, number]; size: [number, number]; peek: [number, number] | null; seat: [number, number] | null }) {
  const k = 1 - Math.exp(-o.dt * FOLLOW);
  const sp = Math.hypot(o.vx, o.vy);
  let [tx, ty] = [0, 0];
  if (o.seat) [tx, ty] = [(o.seat[0] - o.x) * 0.45, (o.seat[1] - o.y) * 0.45];
  else if (sp > 1) [tx, ty] = [(o.vx / sp) * LEAD, (o.vy / sp) * LEAD];
  else if (o.peek) {
    const d = Math.hypot(o.peek[0] - o.x, o.peek[1] - o.y);
    if (d > 1) [tx, ty] = [((o.peek[0] - o.x) / d) * Math.min(PEEK, d), ((o.peek[1] - o.y) / d) * Math.min(PEEK, d)];
  }
  // 앞보기는 더 느리게 바뀌어 방향을 틀 때 화면이 휙 돌지 않게
  const kl = 1 - Math.exp(-o.dt * 1.4);
  c.lx += (tx - c.lx) * kl;
  c.ly += (ty - c.ly) * kl;
  c.z += (o.zoom - c.z) * (1 - Math.exp(-o.dt * 2));
  const vw = o.view[0] / c.z;
  const vh = o.view[1] / c.z;
  const fit = (v: number, view: number, size: number) => (size <= view ? (size - view) / 2 : Math.min(Math.max(v, 0), size - view));
  const gx = fit(o.x + c.lx - vw / 2, vw, o.size[0]);
  const gy = fit(o.y + c.ly - vh * 0.55, vh, o.size[1]);
  if (!c.x && !c.y) [c.x, c.y] = [gx, gy];
  c.x += (gx - c.x) * k;
  c.y += (gy - c.y) * k;
  // 캐릭터가 화면 밖으로 나가지 않게(가장자리 여백 15%)
  const m = 0.15;
  c.x = Math.min(Math.max(c.x, o.x - vw * (1 - m)), o.x - vw * m);
  c.y = Math.min(Math.max(c.y, o.y - vh * (1 - m)), o.y - vh * m);
  return { x: c.x, y: c.y, z: c.z };
}

/** 탭한 길 따라 한 프레임: 다음 점 쪽 방향(길이 1) 또는 다 오면 null */
export function pathDir(path: [number, number][], x: number, y: number): [number, number] | null {
  while (path.length && Math.hypot(path[0][0] - x, path[0][1] - y) < 6) path.shift();
  if (!path.length) return null;
  const [px, py] = path[0];
  const d = Math.hypot(px - x, py - y);
  return [(px - x) / d, (py - y) / d];
}

/** 산책 코스가 없는 장소의 예전 카메라: 캐릭터를 가로 가운데 · 세로 58%에 바로 맞춤(지도 밖은 안 보이게) */
/** 실내 카메라가 볼거리(at) 쪽으로 옮겨 가는 정도: 캐릭터와 볼거리의 가운데쯤, 캐릭터가 화면 밖으로 나가지 않게(화면 폭 vw 의 30% 안) 천천히 */
export type Focus = { at: [number, number] | null; dx: number; dy: number };
export function easeFocus(f: Focus, x: number, y: number, dt: number, vw: number): [number, number] {
  const lim = vw * 0.3;
  const [tx, ty] = f.at ? [Math.max(-lim, Math.min(lim, (f.at[0] - x) * 0.9)), Math.max(-lim, Math.min(lim, (f.at[1] - y) * 0.4))] : [0, 0];
  const k = Math.min(1, dt * 2.5);
  f.dx += (tx - f.dx) * k;
  f.dy += (ty - f.dy) * k;
  return [x + f.dx, y + f.dy];
}

export function fixedCam(x: number, y: number, zoom: number, view: [number, number], size: [number, number]) {
  const [vw, vh] = [view[0] / zoom, view[1] / zoom];
  const fit = (v: number, w: number, s: number) => (s <= w ? (s - w) / 2 : Math.min(Math.max(v, 0), s - w));
  return { x: fit(x - vw / 2, vw, size[0]), y: fit(y - vh * 0.58, vh, size[1]), z: zoom };
}

/** 땅 위 이름: 길 이름표 + (산책 코스면 코스의 실제 장소 이름만, 아니면 대표 장소) + 확대하면 대표 장소 전부. 역은 따로 */
export function labelsOf(t: Town, s: Stroll | undefined, close: boolean) {
  const marks = (t.marks ?? []).filter((m) => !m.st && (close || (!s && m.r === 1)));
  return [...t.labels.map((l) => ({ x: l.x, y: l.y, text: l.t })), ...(s?.names ?? []).map((n) => ({ x: n.x, y: n.y, text: n.t })), ...marks.map((m) => ({ x: m.x, y: m.y, text: m.t }))];
}
