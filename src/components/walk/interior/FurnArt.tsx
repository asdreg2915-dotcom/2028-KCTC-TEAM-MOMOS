import { memo, type ReactNode } from "react";
import type { Furn } from "@/lib/walk/interior";
import { pen } from "../town/frontParts";
import { Bonas, Crew, CrewFx, RoasterNpc } from "./Staff";
import { BEANS } from "@/lib/walk/beans";

const thin = { stroke: "var(--pen)", strokeWidth: 1.6, strokeLinejoin: "round" as const };

/** 가구 위 작은 이름표 */
function Tag({ x, y, text }: { x: number; y: number; text: string }) {
  const w = text.length * 15 + 22;
  return (
    <g>
      <rect x={x - w / 2} y={y - 22} width={w} height={24} rx={12} fill="var(--porcelain)" {...thin} />
      <text x={x} y={y - 5} textAnchor="middle" fontSize={14} fontWeight={800} fill="var(--pen)">
        {text}
      </text>
    </g>
  );
}

/** 생두 자루 하나(삼베 · 꿰맨 줄 · 찍힌 글자) */
function Sack({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y}q-4 -30 6 -44q24 -8 48 0q10 14 6 44Z`} fill="var(--rattan)" {...thin} />
      <path d={`M${x + 8} ${y - 40}q22 6 44 0`} fill="none" {...thin} opacity={0.6} />
      <text x={x + 30} y={y - 14} textAnchor="middle" fontSize={9} fontWeight={800} fill="var(--espresso)">
        COFFEE
      </text>
    </g>
  );
}

/** 로스터(드럼 · 호퍼 · 천장으로 가는 배기관 · 계기판 · 도는 냉각판), x = 왼쪽, base = 바닥 */
function RoasterArt({ x, base }: { x: number; base: number }) {
  return (
    <g>
      <path d={`M${x + 150} ${base - 150}V${base - 420}`} fill="none" stroke="var(--metal)" strokeWidth={14} />
      <path d={`M${x + 150} ${base - 150}V${base - 420}`} fill="none" stroke="var(--pen)" strokeWidth={2} strokeDasharray="2 30" />
      <rect x={x + 60} y={base - 160} width={180} height={120} rx={10} fill="var(--charcoal)" {...pen} />
      <rect x={x + 80} y={base - 40} width={140} height={40} fill="var(--glaze-black)" {...pen} />
      <circle cx={x + 110} cy={base - 100} r={34} fill="var(--metal)" {...pen} />
      <circle cx={x + 110} cy={base - 100} r={20} fill="var(--sky-deep)" {...thin} />
      <rect x={x + 170} y={base - 140} width={50} height={30} rx={4} fill="var(--porcelain)" {...thin} />
      <circle cx={x + 184} cy={base - 125} r={5} fill="var(--alt)">
        <animate attributeName="opacity" values="1;0.25;1" dur="1.2s" repeatCount="indefinite" />
      </circle>
      <circle cx={x + 204} cy={base - 125} r={5} fill="var(--leaf)" />
      <path d={`M${x + 120} ${base - 160}l-20 -46h60l-20 46Z`} fill="var(--metal-hi)" {...pen} />
      <ellipse cx={x + 40} cy={base - 30} rx={44} ry={18} fill="var(--metal)" {...pen} />
      <ellipse cx={x + 40} cy={base - 34} rx={38} ry={13} fill="var(--roast-medium)" {...thin} />
      <g>
        <path d={`M${x + 40} ${base - 34}h34`} {...pen} strokeWidth={3} />
        <animateTransform attributeName="transform" type="rotate" from={`0 ${x + 40} ${base - 34}`} to={`360 ${x + 40} ${base - 34}`} dur="3s" repeatCount="indefinite" />
      </g>
    </g>
  );
}

/** 통유리 방(로스팅실 · 생두 창고): 바닥 · 뒷유리 · 안 물건 · 앞유리(옅게 비침, 반사 줄) 순서. 앞이 보이는 높이 GH */
const GH = 120;
function GlassRoom({ f, children }: { f: Furn; children: ReactNode }) {
  const { x, y, w, h } = f;
  const base = y + h;
  const mull = (top: number) => Array.from({ length: Math.floor(w / 110) }, (_, i) => `M${x + (i + 1) * 110} ${top}v${GH}`).join("");
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="var(--ivory-deep)" opacity={0.55} />
      <rect x={x} y={y - GH} width={w} height={GH} fill="var(--sky)" opacity={0.35} {...thin} />
      <path d={mull(y - GH)} {...thin} opacity={0.6} />
      <path d={`M${x} ${y - GH}V${base - GH}M${x + w} ${y - GH}V${base - GH}M${x} ${y}V${base}M${x + w} ${y}V${base}`} {...pen} />
      {/* 흰 기둥(사진 레퍼런스: 유리 사이 굵은 흰 기둥) */}
      {[x - 10, x + w - 10].map((px) => (
        <rect key={px} x={px} y={y - GH - 10} width={20} height={h + 10} fill="var(--wall-white)" {...thin} />
      ))}
      {children}
      <rect x={x} y={base - GH} width={w} height={GH} fill="var(--sky)" opacity={0.16} {...pen} />
      <path d={mull(base - GH)} {...thin} />
      <path d={`M${x + 24} ${base - 20}l40 -70M${x + 44} ${base - 14}l22 -38M${x + w - 70} ${base - 24}l36 -62`} stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      {f.label && <Tag x={x + w / 2} y={y - GH - 8} text={f.label} />}
    </g>
  );
}

/**
 * 로스터리 가구(정면 그림, 바닥 상자의 아랫변에 세움): 커피 바(에스프레소 머신 · 그라인더 · 컵 · 드립 주전자),
 * 포장대(봉투 · 저울), 로스터(드럼 · 호퍼 · 굴뚝 · 도는 냉각판), 유리 칸막이, 생두 자루 팔레트, 원두 진열장, 큰 나무 탁자, 화분
 */
export default memo(function FurnArt({ f }: { f: Furn }) {
  const { x, y, w, h } = f;
  const base = y + h;
  const cx = x + w / 2;
  switch (f.k) {
    case "bar":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="var(--stone)" {...pen} />
          <Crew x={x} base={base} />
          <rect x={x} y={base - 48} width={w} height={48} fill="var(--wall-white)" {...pen} />
          <path d={`M${x} ${base - 12}h${w}`} stroke="var(--ivory-deep)" strokeWidth={6} />
          <rect x={x - 4} y={base - 56} width={w + 8} height={10} fill="var(--porcelain)" {...pen} />
          {/* 카운터를 낮춤(사용자 요청: 두 사람이 더 보이게). 왼쪽 끝 = 주문 받는 자리(데스 · 주문 태블릿), 그라인더 둘 · 드리퍼 받침 · 에스프레소 머신(다리 + 드립 받침) */}
          <rect x={x + 6} y={base - 72} width={22} height={16} rx={2} fill="var(--charcoal)" {...thin} />
          {[x + 120, x + 146].map((gx) => (
            <g key={gx}>
              <rect x={gx} y={base - 94} width={24} height={38} rx={3} fill="var(--charcoal)" {...thin} />
              <path d={`M${gx - 2} ${base - 94}l14 -20l14 20Z`} fill="var(--sky)" {...thin} />
            </g>
          ))}
          <path d={`M${x + 190} ${base - 56}v-12h26v12M${x + 186} ${base - 86}h34l-17 16Z`} fill="var(--porcelain)" {...thin} />
          <path d={`M${x + 262} ${base - 82}v26M${x + 356} ${base - 82}v26`} {...pen} strokeWidth={5} />
          <rect x={x + 262} y={base - 60} width={94} height={5} fill="var(--metal-hi)" {...thin} />
          <rect x={x + 254} y={base - 114} width={110} height={34} rx={6} fill="var(--metal)" {...pen} />
          <path d={`M${x + 280} ${base - 80}v4M${x + 338} ${base - 80}v4`} {...pen} strokeWidth={6} />
          <rect x={x + 266} y={base - 106} width={86} height={8} rx={3} fill="var(--alt)" {...thin} />
          <CrewFx x={x} base={base} />
          {f.label && <Tag x={cx} y={base - 180} text={f.label} />}
        </g>
      );
    case "pack":
      return (
        <g>
          <rect x={x} y={base - 50} width={w} height={16} fill="var(--rattan)" {...pen} />
          <path d={`M${x + 10} ${base - 34}v34M${x + w - 10} ${base - 34}v34`} {...pen} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${x + 20 + i * 34} ${base - 50}v-32l6 -6h16l6 6v32Z`} fill={i % 2 ? "var(--porcelain)" : "var(--butter-deep)"} {...thin} />
          ))}
          <rect x={x + w - 70} y={base - 64} width={50} height={14} rx={3} fill="var(--metal-hi)" {...thin} />
          <rect x={x + w - 60} y={base - 60} width={18} height={6} fill="var(--mint-glass)" />
          {f.label && <Tag x={cx} y={base - 96} text={f.label} />}
        </g>
      );
    case "roastroom":
      return (
        <GlassRoom f={f}>
          <RoasterArt x={x + 14} base={base - 16} />
          <RoasterNpc x={x + 284} base={base - 18} />
        </GlassRoom>
      );
    case "beanroom":
      return (
        <GlassRoom f={f}>
          {[0, 1, 2].map((p) => (
            <g key={p}>
              <rect x={x + 18 + p * 100} y={base - 30} width={88} height={14} fill="var(--rattan-deep)" {...thin} />
              <Sack x={x + 24 + p * 100} y={base - 30} />
              <Sack x={x + 44 + p * 100} y={base - 62} />
              <Sack x={x + 36 + p * 100 - 12 * (p % 2)} y={base - 94} />
            </g>
          ))}
          <path d={`M${x + 20} ${y + 30}h${w - 40}`} stroke="var(--pen)" strokeWidth={2} opacity={0.3} />
        </GlassRoom>
      );
    case "shelf":
      return (
        <g>
          {/* 흰 철제 선반(사진 레퍼런스): 위 칸 = 알록달록 상자, 아래 칸 = 원두 봉투, 오른쪽 끝 트로피 */}
          <rect x={x} y={base - 120} width={w} height={120} fill="var(--wall-white)" {...pen} />
          <path d={`M${x + w / 2} ${base - 120}v120`} {...thin} />
          {[base - 84, base - 44].map((sy, row) => (
            <g key={sy}>
              <path d={`M${x} ${sy}h${w}`} {...pen} />
              {Array.from({ length: Math.floor(w / 30) - (row ? 0 : 1) }, (_, i) =>
                row ? (
                  <rect key={i} x={x + 8 + i * 30} y={sy - 26} width={20} height={26} rx={4} fill={BEANS[i % BEANS.length].pack.band[0]} {...thin} />
                ) : (
                  <rect key={i} x={x + 8 + i * 30} y={sy - 20} width={24} height={20} rx={2} fill={["var(--pack-cobalt)", "var(--pack-sun)", "var(--pack-orange)", "var(--pack-magenta)", "var(--pack-sky)"][i % 5]} {...thin} />
                ),
              )}
            </g>
          ))}
          <path d={`M${x + w - 22} ${base - 84}v-8h12v8M${x + w - 26} ${base - 92}q10 -26 20 0Z`} fill="var(--butter-deep)" {...thin} />
          <Bonas x={x - 36} base={base + 6} />
          {f.label && <Tag x={cx} y={base - 118} text={f.label} />}
        </g>
      );
    case "table":
      return (
        <g>
          {/* 흰 탁자 + 푸른 회색 방석을 얹은 흰 상자 벤치(사진 레퍼런스), 벤치 자리 = 예전 스툴 자리(TABLES seat) */}
          <rect x={x} y={y} width={w} height={h - 30} fill="var(--wall-white)" {...pen} />
          <rect x={x} y={y + h - 30} width={w} height={8} fill="var(--ivory-deep)" {...pen} />
          <path d={`M${x + 14} ${y + h - 22}v22M${x + w - 14} ${y + h - 22}v22`} {...pen} strokeWidth={5} />
          {[0.2, 0.45, 0.7].map((u) => (
            <g key={u}>
              <ellipse cx={x + w * u} cy={y + 18} rx={9} ry={5} fill="var(--porcelain)" {...thin} />
              <rect x={x + w * u + 14} y={base - 6} width={40} height={20} rx={2} fill="var(--wall-white)" {...thin} />
              <rect x={x + w * u + 12} y={base - 12} width={44} height={8} rx={3} fill="var(--cushion)" {...thin} />
            </g>
          ))}
        </g>
      );
    case "plant":
      return (
        <g>
          <path d={`M${x + 8} ${base}l-4 -30h${w - 8}l-4 30Z`} fill="var(--clay)" {...thin} />
          <path d={`M${cx} ${base - 30}q-30 -30 -10 -70q6 30 10 70q-4 -50 24 -70q6 40 -24 70`} fill="var(--leaf)" {...thin} />
        </g>
      );
    default:
      return null;
  }
});
