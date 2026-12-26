import { off, quad, thin } from "./wonk";

/** 동네 건물 조각(모두 직선 · 단색): 창 · 문 · 땅 그림자 · 처마 그늘 */

/** 창: 노란 불이 켜진 네모 + 세로 창살 하나 */
export const Win = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g>
    <path d={quad(x, y, w, h, 1.6)} fill="var(--window)" {...thin} />
    <path d={`M${x + w / 2} ${y}V${y + h}`} {...thin} />
  </g>
);

/** 문: 조금 기운 네모 + 손잡이 */
export const Door = ({ cx, base, w = 34, h = 52, color }: { cx: number; base: number; w?: number; h?: number; color: string }) => (
  <g>
    <path d={quad(cx - w / 2, base - h, w, h, 2.6)} fill={color} {...thin} />
    <path d={`M${cx + w * 0.26} ${base - h * 0.52}v7`} stroke="var(--butter)" strokeWidth={4} />
  </g>
);

/** 발밑에 납작한 그림자 */
export const Shade = ({ x, w, base }: { x: number; w: number; base: number }) => <path d={`M${x - 10} ${base}H${x + w + 14}L${x + w + 2} ${base + 10}H${x + 2}Z`} fill="var(--pen)" opacity={0.13} />;

/** 처마 바로 밑 그늘 한 줄 */
export const Eave = ({ x, top, w }: { x: number; top: number; w: number }) => <path d={`M${x} ${top}H${x + w}V${top + 9}L${x} ${top + 11 + off(x, top, 2)}Z`} fill="var(--pen)" opacity={0.16} />;
