import { memo } from "react";
import { line, open, PEN } from "@/components/shelf/MascotParts";
import type { Bldg, Label, Obj, Tree, World } from "@/lib/walk/world";
import { OverArt, PropArt } from "./WorldProps";

/** 바닥: 땅 → 잔디 · 길 · 물(물결) 순서대로 */
export const Ground = memo(function Ground({ world }: { world: World }) {
  return (
    <g>
      <rect width={world.w} height={world.h} fill={world.base} />
      {world.areas.map((a, i) => (
        <rect key={i} x={a.x} y={a.y} width={a.w} height={a.h} rx={a.r} fill={a.fill} />
      ))}
      {world.areas
        .filter((a) => a.kind === "water")
        .flatMap((a, i) =>
          Array.from({ length: Math.floor(a.w / 150) * Math.floor(a.h / 100) }, (_, k) => {
            const cols = Math.floor(a.w / 150);
            const x = a.x + 30 + (k % cols) * 150 + (Math.floor(k / cols) % 2) * 60;
            const y = a.y + 50 + Math.floor(k / cols) * 100;
            return <path key={`${i}-${k}`} d={`M${x} ${y} q 12 -9 24 0 t 24 0`} {...open} stroke="var(--porcelain)" strokeWidth={2.6} opacity={0.7} />;
          }),
        )}
    </g>
  );
});

function BldgArt({ b }: { b: Bldg }) {
  const top = b.y + b.d;
  const from = top + (b.sign ? 50 : 14);
  const rows = b.win ? Math.max(0, Math.floor((b.tall - (from - top) - 34) / 30) + 1) : 0;
  const cols = Math.max(0, Math.floor((b.w - 28) / 30) + 1);
  const signW = b.sign ? Math.min(b.w - 16, b.sign.length * (/[가-힣]/.test(b.sign) ? 21 : 14) + 32) : 0;
  return (
    <g>
      <rect x={b.x} y={top} width={b.w} height={b.tall} fill={b.wall} {...line} />
      {Array.from({ length: rows * cols }, (_, i) => (
        <rect key={i} x={b.x + 14 + (i % cols) * 30} y={from + Math.floor(i / cols) * 30} width={14} height={16} rx={3} fill="var(--sky-deep)" opacity={0.75} />
      ))}
      {b.tall >= 40 && <rect x={b.x + b.w / 2 - 12} y={top + b.tall - 28} width={24} height={28} rx={3} fill="var(--espresso)" {...line} strokeWidth={2} />}
      <rect x={b.x} y={b.y} width={b.w} height={b.d} rx={6} fill={b.roof} {...line} />
      <path d={`M${b.x + 10} ${b.y + 10} H${b.x + b.w - 10}`} {...open} stroke="var(--porcelain)" opacity={0.35} />
      {b.sign && (
        <g>
          <rect x={b.x + b.w / 2 - signW / 2} y={top + 8} width={signW} height={34} rx={6} fill="var(--porcelain)" {...line} strokeWidth={2} />
          <text x={b.x + b.w / 2} y={top + 32} textAnchor="middle" fontSize={20} fontWeight={800} fill={PEN}>
            {b.sign}
          </text>
        </g>
      )}
    </g>
  );
}

function TreeArt({ t }: { t: Tree }) {
  const { x, y } = t;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={20} ry={7} fill="var(--text)" opacity={0.12} />
      <rect x={x - 5} y={y - 26} width={10} height={26} rx={3} fill="var(--espresso)" {...line} strokeWidth={2.4} />
      {t.kind === "pine" ? (
        <path d={`M${x} ${y - 104} L${x - 24} ${y - 64} L${x - 14} ${y - 64} L${x - 32} ${y - 26} L${x + 32} ${y - 26} L${x + 14} ${y - 64} L${x + 24} ${y - 64} Z`} fill="var(--forest)" {...line} />
      ) : (
        <g>
          <circle cx={x} cy={y - 50} r={30} fill={t.kind === "cherry" ? "var(--rose)" : "var(--leaf)"} {...line} />
          {t.kind === "cherry" ? (
            [[-12, -58], [8, -64], [14, -44], [-6, -40]].map(([dx, dy]) => <circle key={`${dx}${dy}`} cx={x + dx} cy={y + dy} r={4} fill="var(--porcelain)" />)
          ) : (
            <path d={`M${x - 14} ${y - 64} q 8 -8 18 -6`} {...open} stroke="var(--porcelain)" opacity={0.5} />
          )}
        </g>
      )}
    </g>
  );
}

/** 앞뒤가 있는 물건 하나 */
export const Thing = memo(function Thing({ o }: { o: Obj }) {
  if (o.t === "bldg") return <BldgArt b={o} />;
  if (o.t === "tree") return <TreeArt t={o} />;
  if (o.t === "over") return <OverArt o={o} />;
  return <PropArt p={o} />;
});

/** 장소 이름표(받침을 깔아 어디서나 읽힘) */
export function Labels({ labels }: { labels: Label[] }) {
  return (
    <g>
      {labels.map((l) => {
        const w = l.text.length * 22 + 36;
        return (
          <g key={l.text}>
            <rect x={l.x - w / 2} y={l.y - 24} width={w} height={40} rx={20} fill="var(--porcelain)" opacity={0.9} />
            <text x={l.x} y={l.y + 4} textAnchor="middle" fontSize={22} fontWeight={700} fill={PEN}>
              {l.text}
            </text>
          </g>
        );
      })}
    </g>
  );
}
