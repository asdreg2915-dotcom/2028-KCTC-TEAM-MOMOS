import { line, open } from "./MascotParts";

/**
 * 산책 로스터리 NPC · 받은 음료 전용 소품(같은 200×200 좌표계). 아이보리 유니폼 셔츠(깃 · 단추 · 가슴 주머니),
 * 아이보리 모자(둥근 크라운 + 앞 챙), 받은 음료(유리잔 · 데미타세) — 음료 색은 감싼 요소의 CSS 변수 --drink
 */
const thin = { ...line, strokeWidth: 2.4 };

export function Uniform({ clip }: { clip: string }) {
  return (
    <g clipPath={clip}>
      <path d="M20 144 C 60 154, 140 154, 180 144 L 180 200 L 20 200 Z" fill="var(--ivory)" {...line} />
      <path d="M78 150 L 100 168 L 122 150 L 112 147 L 100 158 L 88 147 Z" fill="var(--ivory-deep)" {...thin} />
      <path d="M100 168 L 100 200" {...open} strokeWidth={1.8} opacity={0.5} />
      {[176, 188].map((y) => (
        <circle key={y} cx="100" cy={y} r="2.2" fill="var(--espresso)" />
      ))}
      <rect x="120" y="166" width="18" height="14" rx="2" fill="none" {...thin} strokeWidth={1.8} />
      <circle cx="129" cy="172" r="2.4" fill="var(--roast-medium)" />
    </g>
  );
}

export function Cap() {
  return (
    <g>
      <path d="M58 80 C 54 40, 146 40, 142 80 Z" fill="var(--ivory)" {...line} />
      <path d="M100 44 L 100 80 M78 50 C 74 62, 74 70, 76 80 M122 50 C 126 62, 126 70, 124 80" {...open} strokeWidth={1.6} opacity={0.35} />
      <circle cx="100" cy="43" r="4" fill="var(--ivory-deep)" {...thin} strokeWidth={1.8} />
      <path d="M56 78 C 80 86, 132 86, 150 78 C 160 82, 162 90, 150 92 C 128 96, 80 96, 56 88 Z" fill="var(--ivory-deep)" {...line} />
      <rect x="92" y="58" width="16" height="10" rx="2" fill="var(--roast-medium)" {...thin} strokeWidth={1.6} />
    </g>
  );
}

/** 받은 음료: glass = 유리잔(음료가 비침), demi = 받침 위 작은 잔(둘 다 매장 잔), togo = 포장 종이컵(뚜껑 · 슬리브) */
export function Drink({ kind, skin }: { kind: "glass" | "demi" | "togo"; skin: string }) {
  if (kind === "togo")
    return (
      <g>
        <path d="M162 130 L 190 130 L 186 172 C 180 175, 172 175, 166 172 Z" fill="var(--porcelain)" {...thin} />
        <path d="M163.6 146 L 188.4 146 L 187 160 L 165 160 Z" fill="var(--rattan)" {...thin} strokeWidth={1.6} />
        <circle cx="176" cy="153" r="3" fill="var(--drink, var(--espresso))" />
        <path d="M159 124 L 193 124 L 191 131 L 161 131 Z" fill="var(--ivory-deep)" {...thin} />
        <path d="M164 124 C 166 119, 186 119, 188 124" fill="var(--ivory-deep)" {...thin} strokeWidth={1.6} />
        <circle cx="160" cy="154" r="6.5" fill={skin} {...thin} />
      </g>
    );
  if (kind === "demi")
    return (
      <g>
        <ellipse cx="176" cy="160" rx="18" ry="4.5" fill="var(--porcelain)" {...thin} />
        <path d="M164 142 L 188 142 L 185 158 C 180 161, 172 161, 167 158 Z" fill="var(--porcelain)" {...thin} />
        <ellipse cx="176" cy="142" rx="12" ry="3" fill="var(--drink, var(--espresso))" {...thin} strokeWidth={1.8} />
        <path d="M188 146 C 195 146, 195 154, 187 154" {...open} strokeWidth={2.2} />
        <path d="M172 134 C 168 130, 174 126, 170 121 M181 134 C 177 130, 183 126, 179 121" {...open} strokeWidth={1.6} opacity={0.45} />
        <circle cx="163" cy="156" r="6.5" fill={skin} {...thin} />
      </g>
    );
  return (
    <g>
      <path d="M161 128 L 191 128 L 187 170 C 181 173, 171 173, 165 170 Z" fill="var(--sky)" opacity={0.55} />
      <path d="M162.4 142 L 189.6 142 L 187 170 C 181 173, 171 173, 165 170 Z" fill="var(--drink, var(--espresso))" />
      <path d="M161 128 L 191 128 L 187 170 C 181 173, 171 173, 165 170 Z" fill="none" {...thin} />
      <path d="M167 134 L 168.5 164" stroke="var(--porcelain)" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
      <path d="M182 128 L 188 112" {...open} strokeWidth={3} stroke="var(--charcoal)" />
      <circle cx="160" cy="154" r="6.5" fill={skin} {...thin} />
    </g>
  );
}
