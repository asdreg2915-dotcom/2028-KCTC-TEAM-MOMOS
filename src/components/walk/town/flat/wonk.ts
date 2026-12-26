/**
 * 산책 2D 의 그림 규칙(사용자와 정함): 둥글리지 않은 직선 · 자로 대충 그은 듯 살짝 삐뚤 · 매트한 단색(광택 · 무늬 · 얼굴 없음).
 * 둥근 것은 원두 캐릭터뿐이라 캐릭터가 눈에 띈다.
 */

/** 직선 외곽선: 모서리를 각지게. 굵기는 지도와 같이 커지고 작아짐(처음 배율 0.5 에서 w px) → 멀리 봐도 선이 뭉치지 않음 */
export const ink = (w: number) => ({ stroke: "var(--pen)", strokeWidth: w * 2, strokeLinejoin: "miter" as const, strokeLinecap: "butt" as const });
export const bold = ink(2.2);
export const thin = ink(1.5);

/** 자리 · 순번으로 정하는 0~1(새로고침해도 같은 삐뚤함) */
export const hash = (x: number, y: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/** 삐뚤한 정도(-a ~ a) */
export const off = (x: number, y: number, a: number) => (hash(x, y) - 0.5) * 2 * a;

/** 네 귀퉁이가 조금씩 어긋난 네모(왼쪽 위에서 시계 방향) */
export function quad(x: number, y: number, w: number, h: number, a = 2) {
  const o = (i: number) => off(x + i * 7, y + i * 13, a);
  return `M${x + o(1)} ${y + o(2)}L${x + w + o(3)} ${y + o(4)}L${x + w + o(5)} ${y + h}L${x + o(6)} ${y + h}Z`;
}

/** 위가 좁은 지붕 면: e = 처마가 벽 밖으로 나온 만큼, inset = 용마루가 안으로 들어간 만큼, 한쪽이 살짝 낮음 */
export function roofPath(x: number, w: number, top: number, rh: number, e: number, inset: number, tilt: number) {
  return `M${x - e} ${top + 3}L${x + inset} ${top - rh + tilt}L${x + w - inset} ${top - rh - tilt}L${x + w + e} ${top - 1}Z`;
}
