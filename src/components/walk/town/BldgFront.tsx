import { memo } from "react";
import { bbox, bldgTall, type TownBldg } from "@/lib/walk/town";
import { Awning, Bands, type Box, Civic, Door, pen, RoofBox, Sawtooth, Signboard, Steeple, TempleEave, WindowRows } from "./frontParts";
import { pickRoof, pickWall } from "./palette";

const AWNING = ["alt", "teal", "sage", "tangerine", "navy", "rose"];
const pickOf = (list: string[], b: TownBldg) => list[Math.abs((b.p[0] * 3 + b.p[1] * 5) | 0) % list.length];

/**
 * 평면 지도 건물 한 채(맨 처음 그림 지도처럼 정면에서 본 모양): 발자국 상자 위쪽 = 지붕(위에서 본 면),
 * 남쪽 끝에 정면 벽을 세움. 종류마다 모양이 다름 — 단독주택 박공 · 빌라 벽돌 · 아파트 발코니 띠와 동 번호 ·
 * 고층 유리 · 상가 차양 간판 · 공장 톱니 지붕과 굴뚝 · 창고 둥근 지붕과 셔터 · 교회 첨탑 · 절 처마 · 학교 깃발과 시계
 */
export default memo(function BldgFront({ b, upm, detail = true }: { b: TownBldg; upm: number; detail?: boolean }) {
  const [bx0, by0, bx1, by1] = bbox(b.p);
  const D0 = Math.max(12, by1 - by0);
  // 비스듬히 놓인 건물은 상자보다 좁게(넓이 ÷ 깊이), 가운데는 발자국 가운데
  const w = Math.max(16, Math.min(bx1 - bx0, polyArea(b.p) / Math.max(12, D0 * 0.6)) - 4);
  const x = (bx0 + bx1) / 2 - w / 2;
  const T = b.k === "roof" ? 10 : bldgTall(b, upm);
  const base = by1;
  const f: Box = { x, y: base - T, w, h: T };
  const D = Math.min(D0, Math.max(12, Math.min(40, T * 0.35)));
  const roofTop = f.y - D;
  const roof = `var(--${pickRoof(b)})`;
  const wall = `var(--${pickWall(b)})`;
  const floors = Math.max(1, Math.min(Math.round(b.lv), Math.round(T / 18)));
  const cx = x + w / 2;
  const k = b.k;

  if (k === "roof")
    return (
      <g>
        <path d={`M${x + 4} ${base}v${-T}M${x + w - 4} ${base}v${-T}`} fill="none" {...pen} />
        <rect x={x} y={roofTop} width={w} height={D} rx={3} fill={roof} {...pen} />
      </g>
    );

  const roofRx = k === "shed" ? Math.min(D / 2, 18) : 3;
  // 문 앞에서 길까지 이어지는 짧은 보도(건물이 길을 보고 서 있게)
  const walk = <rect x={cx - 9} y={base - 2} width={18} height={34} fill="var(--lane)" />;
  if (!detail)
    return (
      <g>
        {walk}
        <rect x={x} y={f.y} width={w} height={T} fill={wall} {...pen} strokeOpacity={0.6} />
        <rect x={x} y={roofTop} width={w} height={D} rx={roofRx} fill={roof} {...pen} strokeOpacity={0.6} />
        <SimpleWindows f={f} />
      </g>
    );
  return (
    <g>
      {/* 발자국 = 건물 앞마당(옅은 보도 색). 지붕 색으로 깔면 정면 그림 뒤로 조각처럼 삐져나와 지저분함 */}
      {walk}
      <rect x={x} y={f.y} width={w} height={T} fill={wall} {...pen} />
      {k === "villa" && <rect x={x} y={f.y} width={w} height={T} fill="url(#wp-brick)" />}
      {(k === "factory" || k === "shed") && <rect x={x} y={f.y} width={w} height={T} fill="url(#wp-metal)" />}
      {k === "tower" && <rect x={x} y={f.y} width={w} height={T} fill="url(#wp-glass)" />}
      {k === "house" && <path d={`M${x - 3} ${f.y + 2}L${cx} ${f.y - Math.min(18, w * 0.25)}L${x + w + 3} ${f.y + 2}Z`} fill={roof} {...pen} />}
      <rect x={x} y={roofTop} width={w} height={D} rx={roofRx} fill={roof} {...pen} />
      {k === "house" && <rect x={x} y={roofTop} width={w} height={D} rx={roofRx} fill="url(#wp-tile)" />}
      {k === "house" && <path d={`M${x + 6} ${roofTop + D / 2}h${w - 12}`} {...pen} />}
      {k === "shed" && <rect x={x} y={roofTop} width={w} height={D} rx={roofRx} fill="url(#wp-metal)" />}
      <Face b={b} f={f} floors={floors} cx={cx} roofTop={roofTop} />
      {b.s && <Signboard cx={cx} y={roofTop - 34} text={b.s} momos={k === "momos"} />}
    </g>
  );
});

/** 멀리 있는 건물: 창 두세 개만 있는 단순한 실루엣 */
function SimpleWindows({ f }: { f: Box }) {
  const n = f.w > 110 ? 3 : 2;
  const cw = f.w / n;
  const y = f.y + Math.min(f.h * 0.3, 22);
  const d = Array.from({ length: n }, (_, i) => `M${f.x + i * cw + cw * 0.3} ${y}h${cw * 0.4}v14h${-cw * 0.4}Z`).join("");
  return <path d={d} fill="var(--sky)" stroke="var(--pen)" strokeWidth={1.6} strokeOpacity={0.6} />;
}

function polyArea(p: number[]) {
  let a = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1];
  return Math.abs(a / 2);
}

function Face({ b, f, floors, cx, roofTop }: { b: TownBldg; f: Box; floors: number; cx: number; roofTop: number }) {
  const base = f.y + f.h;
  const colW = 22;
  switch (b.k) {
    case "house":
      return (
        <g>
          <WindowRows f={f} rows={floors} colW={30} glass />
          <Door cx={f.x + Math.min(18, f.w / 4)} base={base} />
        </g>
      );
    case "villa":
      return (
        <g>
          <WindowRows f={f} rows={floors} skip={floors > 2 ? 1 : 0} colW={colW} glass gap={1} />
          <rect x={cx - 7} y={f.y + 6} width={14} height={f.h - 6} fill="var(--porcelain)" stroke="var(--pen)" strokeWidth={1.6} opacity={0.9} />
          <Door cx={cx} base={base} w={14} h={22} fill="var(--sky-deep)" />
          {floors > 2 && <path d={`M${f.x + 6} ${base - 4}v-14M${f.x + f.w - 6} ${base - 4}v-14`} {...pen} />}
          <RoofBox cx={f.x + f.w * 0.75} y={f.y} tank />
        </g>
      );
    case "apt":
      return (
        <g>
          <WindowRows f={f} rows={floors} colW={colW} glass />
          <Bands f={f} rows={floors} />
          <rect x={f.x} y={f.y} width={f.w} height={8} fill={`var(--${pickRoof(b) === "stone" ? "teal" : "clay"})`} {...pen} strokeWidth={1.6} />
          {f.w > 60 && (
            <text x={f.x + 14} y={f.y + 24} fontSize={13} fontWeight={800} fill="var(--pen)">
              {101 + (Math.abs(b.p[0] + b.p[1]) % 9)}
            </text>
          )}
          <RoofBox cx={cx} y={f.y} />
        </g>
      );
    case "tower":
      return (
        <g>
          <path d={Array.from({ length: Math.max(1, Math.floor(f.w / 18)) }, (_, i) => `M${f.x + (i + 1) * 18} ${f.y}v${f.h}`).join("")} fill="none" stroke="var(--pen)" strokeWidth={1.2} opacity={0.5} />
          <Door cx={cx} base={base} w={22} h={20} fill="var(--sky-deep)" />
          <path d={`M${cx} ${roofTop}v-22`} fill="none" {...pen} />
          <circle cx={cx} cy={roofTop - 24} r={3} fill="var(--alt)" {...pen} strokeWidth={1.4} />
        </g>
      );
    case "shop":
    case "momos":
      return (
        <g>
          {floors > 1 && <WindowRows f={{ ...f, h: f.h - 34 }} rows={floors - 1} colW={colW} glass />}
          <Awning f={f} color={b.k === "momos" ? "var(--alt)" : `var(--${pickOf(AWNING, b)})`} />
        </g>
      );
    case "factory":
      return (
        <g>
          <Sawtooth f={f} roofTop={roofTop} />
          <rect x={f.x + 8} y={base - Math.min(36, f.h - 4)} width={Math.min(46, f.w * 0.4)} height={Math.min(36, f.h - 4)} fill="var(--metal)" stroke="var(--pen)" strokeWidth={2} />
          <rect x={f.x + 8} y={base - Math.min(36, f.h - 4)} width={Math.min(46, f.w * 0.4)} height={Math.min(36, f.h - 4)} fill="url(#wp-shutter)" />
          {f.h > 40 && <WindowRows f={{ ...f, x: f.x + f.w * 0.45, w: f.w * 0.5, h: 22, y: f.y + 6 }} rows={1} colW={18} />}
        </g>
      );
    case "shed":
      return (
        <g>
          <rect x={cx - Math.min(40, f.w * 0.35)} y={base - Math.min(34, f.h - 6)} width={Math.min(80, f.w * 0.7)} height={Math.min(34, f.h - 6)} fill="var(--stone)" stroke="var(--pen)" strokeWidth={2} />
          <rect x={cx - Math.min(40, f.w * 0.35)} y={base - Math.min(34, f.h - 6)} width={Math.min(80, f.w * 0.7)} height={Math.min(34, f.h - 6)} fill="url(#wp-shutter)" />
        </g>
      );
    case "church":
      return (
        <g>
          <WindowRows f={{ ...f, h: f.h - 4 }} rows={Math.min(floors, 3)} colW={26} tall glass />
          <Door cx={cx} base={base} w={18} h={28} arch />
          <Steeple cx={cx} top={roofTop + 6} />
        </g>
      );
    case "temple":
      return (
        <g>
          <path d={Array.from({ length: Math.max(2, Math.floor(f.w / 20)) + 1 }, (_, i) => `M${f.x + (i * f.w) / Math.max(2, Math.floor(f.w / 20))} ${f.y}v${f.h}`).join("")} fill="none" stroke="var(--clay)" strokeWidth={4} />
          <TempleEave f={f} />
          <Door cx={cx} base={base} w={20} h={22} fill="var(--clay)" />
        </g>
      );
    case "civic":
      return (
        <g>
          <WindowRows f={f} rows={floors} colW={20} glass />
          <Door cx={cx} base={base} w={24} h={24} fill="var(--sky-deep)" />
          <Civic cx={cx} top={f.y} wide={f.w > 70} />
        </g>
      );
    default:
      return (
        <g>
          <WindowRows f={f} rows={floors} colW={24} />
          <Door cx={f.x + f.w - 14} base={base} w={12} h={20} />
        </g>
      );
  }
}
