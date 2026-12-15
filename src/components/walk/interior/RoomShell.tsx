import { DOOR, ROOM_H, ROOM_W } from "@/lib/walk/interior";
import { pen } from "../town/frontParts";

const thin = { stroke: "var(--pen)", strokeWidth: 1.6, strokeLinejoin: "round" as const };

/** 안쪽 벽 오른쪽 통창(부두 쪽): 하늘 · 바다 · 정박한 배 · 항만 크레인 · 창살 */
function Harbor({ x0, x1 }: { x0: number; x1: number }) {
  const w = x1 - x0;
  return (
    <g>
      <rect x={x0} y={24} width={w} height={150} fill="var(--sky)" />
      <rect x={x0} y={118} width={w} height={56} fill="var(--sea)" />
      <path d={`M${x0 + 20} 132h60M${x0 + 140} 150h80M${x0 + 300} 138h70`} stroke="var(--porcelain)" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      {/* 크레인 */}
      <path d={`M${x1 - 90} 118V44h-80M${x1 - 90} 60l-60 -16M${x1 - 150} 44v26`} fill="none" stroke="var(--tangerine)" strokeWidth={6} strokeLinejoin="round" />
      {/* 배 */}
      <g>
        <path d={`M${x0 + 60} 112h190l-20 22h-150Z`} fill="var(--navy)" {...pen} />
        <rect x={x0 + 150} y={88} width={60} height={24} fill="var(--porcelain)" {...thin} />
        <path d={`M${x0 + 160} 98h10M${x0 + 180} 98h10`} {...thin} />
        <rect x={x0 + 188} y={74} width={10} height={14} fill="var(--cherry)" {...thin} />
        <animateTransform attributeName="transform" type="translate" values="0 0;0 2;0 0" dur="3.4s" repeatCount="indefinite" />
      </g>
      <rect x={x0} y={24} width={w} height={150} fill="none" {...pen} />
      <path d={Array.from({ length: Math.floor(w / 72) }, (_, i) => `M${x0 + (i + 1) * 72} 24v150`).join("") + `M${x0} 98H${x1}`} stroke="var(--charcoal)" strokeWidth={4} />
    </g>
  );
}

/** 천장(사용자가 준 매장 사진 레퍼런스): 어두운 나무 트러스가 X 자로 얽히고 레일 조명이 점점이 켜짐 */
function Truss() {
  const xs = Array.from({ length: Math.ceil(ROOM_W / 120) + 1 }, (_, i) => i * 120);
  return (
    <g>
      <rect x={0} y={0} width={ROOM_W} height={30} fill="var(--truss-deep)" />
      <path d={xs.map((x) => `M${x} 0l60 30l60 -30`).join("") + `M0 2H${ROOM_W}M0 28H${ROOM_W}`} fill="none" stroke="var(--truss)" strokeWidth={6} strokeLinecap="round" />
      {xs.map((x) => (
        <circle key={x} cx={x + 60} cy={34} r={4} fill="var(--butter)" stroke="var(--pen)" strokeWidth={1.2} />
      ))}
    </g>
  );
}

/** 입구 안내판 둘(사진: '테이크아웃 및 상품 구매 고객님' · '매장 이용') — 포장 / 매장 주문과 같은 갈림 */
function Guide({ x, text }: { x: number; text: string }) {
  return (
    <g>
      <path d={`M${x} ${ROOM_H - 30}l10 -64M${x + 70} ${ROOM_H - 30}l-10 -64`} stroke="var(--charcoal)" strokeWidth={3} />
      <rect x={x} y={ROOM_H - 104} width={70} height={46} rx={3} fill="var(--porcelain)" stroke="var(--charcoal)" strokeWidth={3} />
      <text x={x + 35} y={ROOM_H - 86} textAnchor="middle" fontSize={8} fontWeight={800} fill="var(--pen)" letterSpacing={1}>MOMOS</text>
      <text x={x + 35} y={ROOM_H - 70} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--pen)">{text}</text>
    </g>
  );
}

/**
 * 로스터리 바닥과 안쪽 벽(뒤 층), 사용자가 준 매장 사진을 레퍼런스로: 광택 콘크리트 바닥(옅은 실금), 어두운 나무 트러스 천장 + 레일 조명,
 * 흰 벽(글자 · 스피커 · 메뉴판), 오른쪽은 부두 쪽 통창(배 · 크레인), 입구 안내판(포장 · 매장)
 */
export default function RoomShell() {
  const joints = [];
  for (let x = 160; x < ROOM_W; x += 160) joints.push(`M${x} 236V${ROOM_H}`);
  for (let y = 396; y < ROOM_H; y += 160) joints.push(`M0 ${y}H${ROOM_W}`);
  const mid = 400;
  return (
    <g>
      <rect x={0} y={0} width={ROOM_W} height={ROOM_H} fill="var(--concrete)" />
      <path d={joints.join("")} fill="none" stroke="var(--pen)" strokeWidth={1.2} opacity={0.1} />
      <path d="M120 520l40 30l-10 40l50 34M640 700l-30 50l20 40M260 960l60 -20l30 30" fill="none" stroke="var(--pen)" strokeWidth={1} opacity={0.18} />
      {/* 안쪽 벽 */}
      <rect x={0} y={0} width={ROOM_W} height={236} fill="var(--wall-white)" {...pen} />
      <Harbor x0={mid + 10} x1={ROOM_W - 10} />
      <Truss />
      <text x={28} y={56} fontSize={24} fontWeight={800} fill="var(--espresso)" letterSpacing={2}>
        MOMOS COFFEE
      </text>
      <text x={28} y={84} fontSize={20} fontWeight={800} fill="var(--espresso)" letterSpacing={4}>
        ROASTERY &amp; COFFEE BAR
      </text>
      {[40, 150, 260, 370].map((x) => (
        <g key={x}>
          <rect x={x - 12} y={100} width={24} height={34} rx={4} fill="var(--charcoal)" {...thin} />
          <circle cx={x} cy={123} r={6} fill="var(--metal)" {...thin} />
        </g>
      ))}
      {/* 메뉴판 */}
      <rect x={80} y={140} width={240} height={34} rx={6} fill="var(--glaze-black)" {...pen} />
      <path d="M96 152h80M96 162h60M200 152h100M200 162h70" stroke="var(--porcelain)" strokeWidth={3} strokeLinecap="round" opacity={0.85} />
      <rect x={0} y={180} width={ROOM_W} height={56} fill="var(--ivory-deep)" {...thin} />
      {/* 옆벽 · 앞벽(아래) */}
      <path d={`M0 236V${ROOM_H}M${ROOM_W} 236V${ROOM_H}`} {...pen} strokeWidth={6} />
      <Guide x={DOOR[0] - 90} text="포장 · 상품" />
      <Guide x={DOOR[1] + 20} text="매장 이용" />
      <rect x={DOOR[0] + 10} y={ROOM_H - 90} width={DOOR[1] - DOOR[0] - 20} height={60} rx={6} fill="var(--espresso)" opacity={0.85} />
      <text x={(DOOR[0] + DOOR[1]) / 2} y={ROOM_H - 54} textAnchor="middle" fontSize={14} fontWeight={800} fill="var(--porcelain)">
        나가는 곳
      </text>
    </g>
  );
}
