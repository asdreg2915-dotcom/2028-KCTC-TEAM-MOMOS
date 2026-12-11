import { memo } from "react";
import { line, open, PEN } from "@/components/shelf/MascotParts";
import type { Label, Obj, Tree, World } from "@/lib/walk/world";
import BldgArt, { Defs } from "./BldgArt";
import OverArt from "./OverArt";
import { PropArt } from "./WorldProps";

/** 바닥: 땅 → 잔디 · 길 · 물(물결) 순서대로 */
export const Ground = memo(function Ground({ world }: { world: World }) {
  return (
    <g>
      <Defs />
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

/** 나무 윗부분: 동그란 나무 · 소나무 · 벚나무 · 대나무 숲 · 다듬은 조형 소나무 */
function Crown({ t }: { t: Tree }) {
  const { x, y } = t;
  switch (t.kind) {
    case "pine":
      return <path d={`M${x} ${y - 104} L${x - 24} ${y - 64} L${x - 14} ${y - 64} L${x - 32} ${y - 26} L${x + 32} ${y - 26} L${x + 14} ${y - 64} L${x + 24} ${y - 64} Z`} fill="var(--forest)" {...line} />;
    case "bamboo":
      return (
        <g>
          {[-14, -4, 6, 15].map((dx, i) => (
            <g key={dx}>
              <path d={`M${x + dx} ${y} V${y - 90 - i * 8}`} {...open} stroke="var(--leaf)" strokeWidth={5} />
              <path d={`M${x + dx} ${y - 40 - i * 6} l 12 -8 M${x + dx} ${y - 70 - i * 4} l -12 -8`} {...open} stroke="var(--forest)" strokeWidth={3} />
            </g>
          ))}
        </g>
      );
    case "topiary":
      return (
        <g>
          <path d={`M${x} ${y - 20} C ${x - 14} ${y - 44}, ${x + 16} ${y - 56}, ${x - 2} ${y - 80}`} {...open} stroke="var(--espresso)" strokeWidth={6} />
          {[[-16, -48, 20], [14, -64, 17], [-4, -88, 15]].map(([dx, dy, r]) => (
            <ellipse key={dy} cx={x + dx} cy={y + dy} rx={r} ry={r * 0.55} fill="var(--forest)" {...line} />
          ))}
        </g>
      );
    default:
      return (
        <g>
          <circle cx={x} cy={y - 50} r={30} fill={t.kind === "cherry" ? "var(--rose)" : "var(--leaf)"} {...line} />
          {t.kind === "cherry" ? (
            [[-12, -58], [8, -64], [14, -44], [-6, -40]].map(([dx, dy]) => <circle key={`${dx}${dy}`} cx={x + dx} cy={y + dy} r={4} fill="var(--porcelain)" />)
          ) : (
            <path d={`M${x - 14} ${y - 64} q 8 -8 18 -6`} {...open} stroke="var(--porcelain)" opacity={0.5} />
          )}
        </g>
      );
  }
}

function TreeArt({ t }: { t: Tree }) {
  const { x, y } = t;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={20} ry={7} fill="var(--text)" opacity={0.12} />
      {(t.kind === "round" || t.kind === "pine" || t.kind === "cherry") && <rect x={x - 5} y={y - 26} width={10} height={26} rx={3} fill="var(--espresso)" {...line} strokeWidth={2.4} />}
      <Crown t={t} />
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
