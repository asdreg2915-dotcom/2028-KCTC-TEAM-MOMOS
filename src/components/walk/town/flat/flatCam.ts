import { nextRoutePoint } from "../strollMove";
import type { Town } from "@/lib/walk/town";

/** 지도 배율: 처음(로스터리 앞 + 물가가 같이 보이게) · 가장 멀리(영도 랜드마크가 한 화면) · 가장 가까이. FAR 보다 멀면 창 · 장식 없이 실루엣 + 이름만 */
export const Z0 = 0.5;
export const [ZMIN, ZMAX] = [0.045, 1.3];
export const FAR = 0.28;
/** 캐릭터 화면 키(CSS px): 처음 48, 지도를 축소해도 40 아래로는 안 줄어 얼굴이 보이게, 확대해도 60까지만 */
export const charPx = (z: number) => Math.min(60, Math.max(40, 48 * (z / Z0) ** 0.3));
/** 수다 장면(줌인)에서 캐릭터 화면 키 · 지도 배율 */
export const [TALK_PX, TALK_Z] = [128, 1.1];
/** 벤치에 앉을 때 몸을 드는 만큼(캐릭터 그림 80 기준) */
export const SEAT_LIFT = -14;
/** 캐릭터 그림의 자리(발끝 = 지도 위치) · 이름표의 자리(머리 위, 화면에서 같은 크기) */
export const heroAt = (x: number, y: number, hs: number) => `translate3d(${x - 40}px, ${y - 76}px, 0) scale(${hs})`;
export const tagAt = (x: number, y: number, hs: number, z: number) => `translate3d(${x}px, ${y - 74 * hs}px, 0) scale(${1 / z})`;
/** 지도 층을 실제로 그리는 배율(2의 거듭제곱, 1/16 ~ 1): 층 크기 = 지도 × 이것 */
export const bucketOf = (z: number) => 2 ** Math.min(0, Math.max(-4, Math.round(Math.log2(z))));
export const clampZ = (z: number) => Math.min(ZMAX, Math.max(ZMIN, z));

export type Cam = { x: number; y: number; z: number; lx: number; ly: number; init: boolean };
type Step = { town: Town; x: number; y: number; vx: number; vy: number; dt: number; W: number; H: number; zoomTo: number; sitLook?: [number, number] | null };

/**
 * 카메라 한 프레임: 배율이 바뀌면 캐릭터 발의 화면 자리를 그대로 두고(발 기준 확대 · 축소),
 * 그다음 걷는 쪽(멈추면 다음 길 쪽, 앉으면 바라보는 쪽)을 화면 px 로 조금 앞서 보며 천천히 따라감. 지도 밖은 안 보임.
 */
export function followCam(c: Cam, s: Step) {
  const { town, x, y, vx, vy, dt, W, H } = s;
  const z = c.z + (s.zoomTo - c.z) * (1 - Math.exp(-dt * 14));
  c.x = x - ((x - c.x) * c.z) / z;
  c.y = y - ((y - c.y) * c.z) / z;
  c.z = z;
  const sp = Math.hypot(vx, vy);
  const peek = town.stroll && !s.sitLook ? nextRoutePoint(town.stroll, x, y) : null;
  let [tx, ty] = [0, 0];
  if (s.sitLook) {
    // 멀리 볼 땐 화면 120px, 수다 상대처럼 가까우면 둘의 가운데까지만
    const d = Math.hypot(s.sitLook[0] - x, s.sitLook[1] - y) || 1;
    const far = Math.min(120, (d * z) / 2);
    [tx, ty] = [((s.sitLook[0] - x) / d) * far, ((s.sitLook[1] - y) / d) * far];
  }
  else if (sp > 0.01) [tx, ty] = [(vx / sp) * 70, (vy / sp) * 70];
  else if (peek) {
    // 다음 길 쪽으로 화면 40px — 배율과 상관없이 같은 px 라서 확대 · 축소해도 발 자리가 안 움직임
    const d = Math.hypot(peek[0] - x, peek[1] - y);
    if (d > 30 && d < 900) [tx, ty] = [((peek[0] - x) / d) * 40, ((peek[1] - y) / d) * 40];
  }
  const kl = c.init ? 1 - Math.exp(-dt * 1.4) : 1;
  c.lx += (tx - c.lx) * kl;
  c.ly += (ty - c.ly) * kl;
  const [vw, vh] = [W / z, H / z];
  const gx = x + c.lx / z - vw / 2;
  const gy = y + c.ly / z - vh * 0.55;
  const k = c.init ? 1 - Math.exp(-dt * 2.6) : 1;
  c.init = true;
  c.x += (gx - c.x) * k;
  c.y += (gy - c.y) * k;
  c.x = Math.min(Math.max(c.x, x - vw * 0.85), x - vw * 0.15);
  c.y = Math.min(Math.max(c.y, y - vh * 0.85), y - vh * 0.15);
  c.x = Math.min(Math.max(c.x, 0), town.w - vw);
  c.y = Math.min(Math.max(c.y, 0), town.h - vh);
}

/** 정렬된 수 목록에서 y 이하인 것의 개수(이분 탐색) */
export function rankOf(sp: number[], y: number) {
  let k = 0;
  for (let hi = sp.length; k < hi; ) {
    const mid = (k + hi) >> 1;
    if (sp[mid] <= y) k = mid + 1;
    else hi = mid;
  }
  return k;
}
