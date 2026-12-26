import type { TownProp } from "@/lib/walk/town";
import { bold, quad, thin } from "./wonk";

/** 바다 쪽을 등지고 앉는 벤치: 등받이 판자 둘 + 앉는 판(캐릭터가 그 앞에 얹힘) */
export function Bench({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x - 62} ${y}h128l-8 9h-112Z`} fill="var(--pen)" opacity={0.13} />
      <path d={`M${x - 50} ${y}v-20M${x + 50} ${y}v-20`} {...bold} strokeWidth={7} />
      <path d={quad(x - 62, y - 58, 124, 14, 2)} fill="var(--roast-light)" {...bold} />
      <path d={quad(x - 62, y - 40, 124, 13, 2)} fill="var(--roast-light)" {...bold} />
      <path d={`M${x - 66} ${y - 12}L${x - 60} ${y - 25}H${x + 61}L${x + 66} ${y - 13}Z`} fill="var(--rattan)" {...bold} />
    </g>
  );
}

/** 길가 · 앞마당 · 물가 소품(모두 직선 · 단색). 모르는 종류는 그리지 않음 */
export function Prop({ k, x, y }: { k: TownProp["k"]; x: number; y: number }) {
  if (k === "bench") return <Bench x={x} y={y} />;
  const at = `translate(${x} ${y})`;
  if (k === "lamp")
    return (
      <g transform={at}>
        <path d="M-12 0H14L10 6H-8Z" fill="var(--pen)" opacity={0.13} />
        <path d="M-3 0L-2 -108H4L4 0Z" fill="var(--charcoal)" />
        <path d="M-13 -106L-11 -130L13 -131L14 -106Z" fill="var(--butter)" {...thin} />
        <path d="M-18 -129L-9 -140H11L19 -131Z" fill="var(--charcoal)" {...thin} />
      </g>
    );
  if (k === "bollard")
    return (
      <g transform={at}>
        <path d="M-10 0L-9 -20H9L10 0Z" fill="var(--charcoal)" {...thin} />
        <path d="M-16 -18L-15 -30L15 -31L16 -19Z" fill="var(--butter-deep)" {...thin} />
      </g>
    );
  if (k === "table") {
    const c = ["var(--clay)", "var(--slate-deep)", "var(--butter-deep)", "var(--sage)"][Math.abs(Math.round(x / 10 + y)) % 4];
    return (
      <g transform={at}>
        <path d="M-34 0H38L30 8H-28Z" fill="var(--pen)" opacity={0.13} />
        <path d="M-46 0L-44 -18H-26V0ZM28 0L27 -18H45L46 0Z" fill="var(--rattan)" {...thin} />
        <path d="M-3 0V-96H4V0Z" fill="var(--charcoal)" />
        <path d="M-24 -26L-22 -36L24 -37L25 -26Z" fill="var(--porcelain)" {...thin} />
        <path d="M-58 -82L-2 -118L60 -84Z" fill={c} {...bold} />
      </g>
    );
  }
  if (k === "crate")
    return (
      <g transform={at}>
        <path d={quad(-22, -36, 44, 36, 2)} fill="var(--roast-light)" {...bold} />
        <path d="M-22 -18L22 -20" {...thin} />
      </g>
    );
  if (k === "pot")
    return (
      <g transform={at}>
        <path d="M-20 -20L-16 -46L2 -52L19 -44L20 -20Z" fill="var(--leaf)" {...thin} />
        <path d="M-15 -22H16L12 0H-11Z" fill="var(--clay)" {...thin} />
      </g>
    );
  if (k === "boat" || k === "ship")
    return (
      <g transform={at}>
        <g className="boat-bob">
          <path d="M-100 -38L110 -42L70 20H-66Z" fill="var(--clay)" {...bold} />
          <path d="M-40 -40V-92H30V-41Z" fill="var(--window)" {...bold} />
          <path d="M-24 -78H-2V-58H-24Z" fill="var(--sky)" {...thin} />
          <path d="M56 -42V-120" {...bold} strokeWidth={5} />
          <path d="M58 -118L92 -106L58 -94Z" fill="var(--porcelain)" {...thin} />
        </g>
      </g>
    );
  return null;
}
