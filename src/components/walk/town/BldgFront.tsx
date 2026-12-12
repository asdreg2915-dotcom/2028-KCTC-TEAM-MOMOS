import { memo } from "react";
import { bbox, bldgTall, type TownBldg } from "@/lib/walk/town";
import { Awning, Bands, type Box, Civic, Door, pen, RoofBox, Sawtooth, Signboard, Steeple, TempleEave, WindowRows } from "./frontParts";
import { pickRoof, pickWall } from "./palette";
import { MomosOncheonjang, MomosYeongdo, RoofLine, ShopFace, shapeOf } from "./silhouette";

const AWNING = ["alt", "teal", "sage", "tangerine", "navy", "rose"];
/**
 * 동네 포인트 색(차양 · 가게 앞): 앱 전체 선 · 밝은 톤은 같고 동네마다 이 몇 가지만 다름.
 * 영도 = 항구(바다 남색 · 청록, 깡깡이 선박 수리 동네의 녹 주황) — 매장 소개 · 지역 기사 글에서 뽑음
 */
const PLACE_ACCENT: Record<string, string[]> = { yeongdo: ["clay", "teal", "navy"], oncheonjang: ["sage", "rattan-deep", "alt"] };
/** 매장별 전용 모모스 그림(사진 · 글로 확인한 특징 하나를 과장). 없는 매장은 예전 모모스 그림이 임시 */
const MOMOS_ART: Record<string, typeof MomosYeongdo> = { yeongdo: MomosYeongdo, oncheonjang: MomosOncheonjang };
const pickOf = (list: string[], b: TownBldg) => list[Math.abs((b.p[0] * 3 + b.p[1] * 5) | 0) % list.length];

/**
 * 평면 지도 건물 한 채(맨 처음 그림 지도처럼 정면에서 본 모양): 발자국 상자 위쪽 = 지붕(위에서 본 면),
 * 남쪽 끝에 정면 벽을 세움. 종류마다 모양이 다름 — 단독주택 박공 · 빌라 벽돌 · 아파트 발코니 띠와 동 번호 ·
 * 고층 유리 · 상가 차양 간판 · 공장 톱니 지붕과 굴뚝 · 창고 둥근 지붕과 셔터 · 교회 첨탑 · 절 처마 · 학교 깃발과 시계
 */
type Props = { b: TownBldg; upm: number; detail?: boolean; sign?: boolean; place?: string };

export default memo(function BldgFront({ b, upm, detail = true, sign = detail, place }: Props) {
  const [bx0, by0, bx1, by1] = bbox(b.p);
  const D0 = Math.max(12, by1 - by0);
  // 비스듬히 놓인 건물은 상자보다 좁게(넓이 ÷ 깊이), 가운데는 발자국 가운데
  const w = Math.max(16, Math.min(bx1 - bx0, polyArea(b.p) / Math.max(12, D0 * 0.6)) - 4);
  const x = (bx0 + bx1) / 2 - w / 2;
  const shape = shapeOf(b);
  const T = b.k === "roof" ? 10 : Math.round(bldgTall(b, upm) * shape.hk);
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
  const Art = k === "momos" ? MOMOS_ART[place ?? ""] : undefined;
  // 문 앞에서 길까지 이어지는 짧은 보도(건물이 길을 보고 서 있게)
  const walk = <rect x={cx - 9} y={base - 2} width={18} height={34} fill="var(--walk)" />;
  if (!detail)
    return (
      <g className="ink-soft">
        {walk}
        <rect x={x} y={f.y} width={w} height={T} fill={wall} {...pen} strokeOpacity={0.6} />
        {shape.roof === "flat" ? <rect x={x} y={roofTop} width={w} height={D} rx={roofRx} fill={roof} {...pen} strokeOpacity={0.6} /> : <RoofLine f={f} roof={shape.roof} color={roof} />}
        <SimpleWindows f={f} />
        {(b.s ?? b.n) && sign && <Signboard cx={cx} y={(shape.roof === "flat" ? roofTop : f.y - 26) - 34} text={(b.s ?? b.n) as string} />}
      </g>
    );
  return (
    <g className={k === "momos" ? undefined : "ink-mid"}>
      {/* 발자국 = 건물 앞마당(옅은 보도 색). 지붕 색으로 깔면 정면 그림 뒤로 조각처럼 삐져나와 지저분함 */}
      {walk}
      <rect x={x} y={f.y} width={w} height={T} fill={wall} {...pen} />
      {k === "villa" && <rect x={x} y={f.y} width={w} height={T} fill="url(#wp-brick)" />}
      {(k === "factory" || k === "shed") && <rect x={x} y={f.y} width={w} height={T} fill="url(#wp-metal)" />}
      {k === "tower" && <rect x={x} y={f.y} width={w} height={T} fill="url(#wp-glass)" />}
      {k === "house" && <path d={`M${x - 3} ${f.y + 2}L${cx} ${f.y - Math.min(18, w * 0.25)}L${x + w + 3} ${f.y + 2}Z`} fill={roof} {...pen} />}
      {Art && <Art f={f} cx={cx} />}
      {shape.roof === "flat" && !Art && <rect x={x} y={roofTop} width={w} height={D} rx={roofRx} fill={roof} {...pen} />}
      {shape.roof !== "flat" && <RoofLine f={f} roof={shape.roof} color={roof} />}
      {k === "house" && <rect x={x} y={roofTop} width={w} height={D} rx={roofRx} fill="url(#wp-tile)" />}
      {k === "house" && <path d={`M${x + 6} ${roofTop + D / 2}h${w - 12}`} {...pen} />}
      {k === "shed" && <rect x={x} y={roofTop} width={w} height={D} rx={roofRx} fill="url(#wp-metal)" />}
      {!Art && <Face b={b} f={f} floors={floors} cx={cx} roofTop={roofTop} accent={PLACE_ACCENT[place ?? ""] ?? AWNING} />}
      {(b.s ?? b.n) && sign && <Signboard cx={cx} y={(Art ? f.y - Math.min(46, w * 0.34) : shape.roof === "flat" ? roofTop : f.y - 26) - 34} text={(b.s ?? b.n) as string} momos={k === "momos"} />}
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

function Face({ b, f, floors, cx, roofTop, accent }: { b: TownBldg; f: Box; floors: number; cx: number; roofTop: number; accent: string[] }) {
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
    case "momos": {
      const color = b.k === "momos" ? "var(--alt)" : `var(--${pickOf(accent, b)})`;
      const v = b.k === "momos" ? 0 : (b.v ?? 0);
      return (
        <g>
          {floors > 1 && <WindowRows f={{ ...f, h: f.h - 38 }} rows={floors - 1} colW={colW} glass />}
          {v === 0 ? <Awning f={f} color={color} /> : <ShopFace f={f} v={v} color={color} />}
        </g>
      );
    }
    case "factory":
      return (
        <g>
          <Sawtooth f={f} roofTop={roofTop} />
          <rect x={f.x + 8} y={base - Math.min(36, f.h - 4)} width={Math.min(46, f.w * 0.4)} height={Math.min(36, f.h - 4)} fill="var(--metal)" stroke="var(--pen)" strokeWidth={2} />
          <rect x={f.x + 8} y={base - Math.min(36, f.h - 4)} width={Math.min(46, f.w * 0.4)} height={Math.min(36, f.h - 4)} fill="url(#wp-shutter)" />
          {f.h > 40 && <WindowRows f={{ ...f, x: f.x + f.w * 0.45, w: f.w * 0.5, h: 22, y: f.y + 6 }} rows={1} colW={18} />}
        </g>
      );
    case "shed": {
      // 창고 셔터: 모양 번호마다 자리 · 개수가 다름(가운데 큰 것 · 왼쪽 · 둘 · 작은 문 + 창)
      const v = b.v ?? 0;
      const h = Math.min(34, f.h - 6);
      const sw = Math.min(80, f.w * 0.7);
      const doors = v === 2 ? [f.x + f.w * 0.08, f.x + f.w * 0.54].map((x) => [x, f.w * 0.38]) : v === 1 ? [[f.x + 8, sw * 0.7]] : v === 3 ? [[f.x + f.w - 8 - 24, 24]] : [[cx - sw / 2, sw]];
      return (
        <g>
          {doors.map(([x, w]) => (
            <g key={x}>
              <rect x={x} y={base - h} width={w} height={h} fill="var(--stone)" stroke="var(--pen)" strokeWidth={2} />
              <rect x={x} y={base - h} width={w} height={h} fill="url(#wp-shutter)" />
            </g>
          ))}
          {v === 3 && <WindowRows f={{ ...f, w: f.w - 40, h: Math.min(26, f.h - 8), y: base - Math.min(30, f.h - 4) }} rows={1} colW={22} />}
        </g>
      );
    }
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
