import { DOOR, ROOM_H, ROOM_W } from "@/lib/walk/interior";
import { pen } from "../town/frontParts";

const thin = { stroke: "var(--pen)", strokeWidth: 1.6, strokeLinejoin: "round" as const };

/**
 * 로스터리 바닥과 안쪽 벽(뒤 층): 매끈한 콘크리트 바닥 + 줄눈, 골함석 창고 벽, 높은 창 띠, 철골 트러스,
 * 벽에 단 스피커 일곱 개, 커피 바 뒤 메뉴판, 'MOMOS COFFEE ROASTERY' 글자, 입구 매트
 */
export default function RoomShell() {
  const joints = [];
  for (let x = 160; x < ROOM_W; x += 160) joints.push(`M${x} 236V${ROOM_H}`);
  for (let y = 396; y < ROOM_H; y += 160) joints.push(`M0 ${y}H${ROOM_W}`);
  return (
    <g>
      <rect x={0} y={0} width={ROOM_W} height={ROOM_H} fill="var(--stone)" />
      <path d={joints.join("")} fill="none" stroke="var(--pen)" strokeWidth={1.2} opacity={0.18} />
      {/* 안쪽 벽 */}
      <rect x={0} y={0} width={ROOM_W} height={236} fill="var(--metal-hi)" {...pen} />
      <rect x={0} y={0} width={ROOM_W} height={236} fill="url(#wp-metal)" />
      <rect x={0} y={20} width={ROOM_W} height={54} fill="var(--sky)" {...thin} />
      <path d={Array.from({ length: Math.floor(ROOM_W / 80) }, (_, i) => `M${(i + 1) * 80} 20v54`).join("")} {...thin} />
      <path d={`M0 10H${ROOM_W}${Array.from({ length: Math.ceil(ROOM_W / 80) }, (_, i) => `M${i * 80} 10l40 -10l40 10`).join("")}`} fill="none" {...pen} stroke="var(--charcoal)" />
      <text x={30} y={112} fontSize={24} fontWeight={800} fill="var(--espresso)" letterSpacing={2}>
        MOMOS COFFEE ROASTERY
      </text>
      {[0.05, 0.19, 0.33, 0.5, 0.64, 0.8, 0.95].map((u) => ROOM_W * u).map((x) => (
        <g key={x}>
          <rect x={x - 12} y={134} width={24} height={34} rx={4} fill="var(--charcoal)" {...thin} />
          <circle cx={x} cy={157} r={6} fill="var(--metal)" {...thin} />
        </g>
      ))}
      {/* 메뉴판 */}
      <rect x={430} y={100} width={290} height={64} rx={6} fill="var(--glaze-black)" {...pen} />
      <path d="M450 120h110M450 136h90M450 152h120M600 120h96M600 136h70M600 152h86" stroke="var(--porcelain)" strokeWidth={3} strokeLinecap="round" opacity={0.85} />
      <rect x={0} y={180} width={ROOM_W} height={56} fill="var(--ivory-deep)" {...thin} />
      {/* 옆벽 · 앞벽(아래) */}
      <path d={`M0 236V${ROOM_H}M${ROOM_W} 236V${ROOM_H}`} {...pen} strokeWidth={6} />
      <rect x={DOOR[0] + 10} y={ROOM_H - 90} width={DOOR[1] - DOOR[0] - 20} height={60} rx={6} fill="var(--espresso)" opacity={0.85} />
      <text x={(DOOR[0] + DOOR[1]) / 2} y={ROOM_H - 54} textAnchor="middle" fontSize={14} fontWeight={800} fill="var(--porcelain)">
        나가는 곳
      </text>
    </g>
  );
}
