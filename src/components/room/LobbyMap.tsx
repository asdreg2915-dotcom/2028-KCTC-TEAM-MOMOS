import type { LobbyMapId } from "@/lib/types";

/**
 * 대기실 맵 = 모모스커피 네 지점의 분위기(매장 소개 기사 · 방문 후기 글로 확인, 사진 · 로고는 베끼지 않고 우리 그림으로):
 * 온천장 본점 = 오래된 주택 여러 동 · 대나무 사이로 드는 빛 · 작은 마당 · 나무 바닥, 영도 로스터리 = 항만 창고(골함석 · 높은 천장) · 생두 자루 · 로스터,
 * 마린시티 = '모두의 거실'(앞뜰 너머 바다 · 소파 · 러그), 도모헌 = 붉은 벽돌 · 넓은 통창 · 잔디 정원 · 소나무
 */
export const LOBBY_MAPS: { id: LobbyMapId; name: string }[] = [
  { id: "oncheonjang", name: "온천장 본점" },
  { id: "yeongdo", name: "영도 로스터리" },
  { id: "marine", name: "마린시티" },
  { id: "domoheon", name: "도모헌" },
];
export const mapName = (id?: LobbyMapId) => LOBBY_MAPS.find((m) => m.id === (id ?? "oncheonjang"))?.name ?? "";

const line = { stroke: "var(--pen)", strokeWidth: 1.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, vectorEffect: "non-scaling-stroke" as const };

/** 칸 위쪽(캐릭터 무대, 100 × 108 좌표, 바닥선 y 92)에 까는 지점 그림 */
export function MapBackdrop({ map = "oncheonjang" }: { map?: LobbyMapId }) {
  return (
    <svg viewBox="0 0 100 108" preserveAspectRatio="xMidYMax slice" className="pointer-events-none absolute inset-x-0 top-0 h-27 w-full" aria-hidden>
      {map === "yeongdo" && <Yeongdo />}
      {map === "oncheonjang" && <Oncheonjang />}
      {map === "marine" && <Marine />}
      {map === "domoheon" && <Domoheon />}
    </svg>
  );
}

/** 영도: 골함석 창고 벽 · 높은 창 · 콘크리트 바닥 · 생두 자루 · 작은 로스터 */
function Yeongdo() {
  return (
    <g>
      <rect width={100} height={92} fill="var(--metal-hi)" />
      <path d={Array.from({ length: 13 }, (_, i) => `M${4 + i * 8} 0V92`).join("")} stroke="var(--metal)" strokeWidth={1.4} />
      <rect x={30} y={10} width={40} height={16} rx={2} fill="var(--sky)" {...line} />
      <path d="M50 10V26" {...line} />
      <rect y={88} width={100} height={20} fill="var(--stone)" />
      <path d="M0 92H100" {...line} />
      <path d="M4 92q-2-16 9-18q11 2 9 18Z" fill="var(--straw)" {...line} />
      <path d="M9 80h8" stroke="var(--roast-medium)" strokeWidth={1.4} />
      <g>
        <rect x={80} y={66} width={16} height={22} rx={3} fill="var(--charcoal)" {...line} />
        <circle cx={88} cy={74} r={5} fill="var(--metal)" {...line} />
        <path d="M84 66V56h8" fill="none" {...line} />
      </g>
    </g>
  );
}

/** 온천장 본점: 대나무 숲 · 사이로 드는 빛 · 낮은 주택 처마 · 나무 바닥 */
function Oncheonjang() {
  const stalk = (x: number, k: number) => (
    <g key={x}>
      <rect x={x} y={-4} width={4} height={96} fill={k ? "var(--leaf)" : "var(--forest)"} />
      <path d={`M${x} 22h4M${x} 48h4M${x} 72h4`} stroke="var(--lawn-deep)" strokeWidth={1.4} />
      <path d={`M${x + 4} ${30 + k * 10}q8-6 14-2q-8 4-14 2Z`} fill="var(--leaf)" />
    </g>
  );
  return (
    <g>
      <rect width={100} height={92} fill="var(--lawn)" />
      {[6, 22, 41, 63, 80, 94].map((x, i) => stalk(x, i % 2))}
      {[[30, 30], [70, 18], [54, 60]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={7} fill="var(--butter)" opacity={0.5} />
      ))}
      <path d="M-4 14L28 4L60 14" fill="var(--charcoal)" opacity={0.85} />
      <rect y={88} width={100} height={20} fill="var(--rattan)" />
      <path d="M0 96H100M0 102H100M22 88v8M58 96v6M80 88v8" stroke="var(--rattan-deep)" strokeWidth={1} />
      <path d="M0 92H100" {...line} />
    </g>
  );
}

/** 마린시티: '모두의 거실' — 큰 창 너머 하늘 · 바다, 앞뜰 풀, 소파 · 러그 · 스탠드 */
function Marine() {
  return (
    <g>
      <rect width={100} height={50} fill="var(--sky)" />
      <rect y={42} width={100} height={22} fill="var(--sea)" />
      <path d="M10 52q4-3 8 0M60 48q4-3 8 0M80 58q4-3 8 0" fill="none" stroke="var(--porcelain)" strokeWidth={1.4} strokeLinecap="round" />
      <rect y={62} width={100} height={30} fill="var(--lawn)" />
      <path d="M0 4H100M33 4V62M67 4V62" stroke="var(--porcelain)" strokeWidth={3} />
      <rect x={6} y={64} width={88} height={20} rx={8} fill="var(--clay)" {...line} />
      <rect x={10} y={58} width={22} height={12} rx={5} fill="var(--sand)" {...line} />
      <path d="M92 52V88M86 52h12l-3-8h-6Z" fill="var(--butter)" {...line} />
      <rect y={88} width={100} height={20} fill="var(--ivory-deep)" />
      <ellipse cx={50} cy={98} rx={40} ry={7} fill="var(--sand)" />
      <path d="M0 92H100" {...line} />
    </g>
  );
}

/** 도모헌: 붉은 벽돌 벽 · 넓은 통창(너머 정원) · 잔디 · 소나무 */
function Domoheon() {
  const bricks = Array.from({ length: 12 }, (_, r) => `M0 ${r * 8}H100` + Array.from({ length: 7 }, (_, c) => `M${c * 16 + (r % 2) * 8} ${r * 8}v8`).join("")).join("");
  return (
    <g>
      <rect width={100} height={92} fill="var(--clay)" />
      <path d={bricks} stroke="var(--roast-medium)" strokeWidth={0.8} opacity={0.6} />
      <rect x={18} y={8} width={64} height={56} fill="var(--sky)" {...line} />
      <path d="M18 46H82" stroke="var(--lawn)" strokeWidth={36} />
      <path d="M40 8V64M61 8V64" stroke="var(--porcelain)" strokeWidth={2.4} />
      <rect x={18} y={8} width={64} height={56} fill="none" {...line} />
      <rect y={88} width={100} height={20} fill="var(--lawn)" />
      <path d="M0 92H100" {...line} />
      <g>
        <rect x={86} y={66} width={4} height={24} fill="var(--roast-medium)" {...line} />
        <path d="M78 70q10-12 20 0q-6 2-10-1q-4 3-10 1Z M80 60q8-10 16 0q-8 3-16 0Z" fill="var(--forest)" {...line} />
      </g>
    </g>
  );
}
