import { line, open } from "./MascotParts";

/**
 * 산책 로스터리 NPC · 받은 음료 전용 소품(같은 200×200 좌표계). 아이보리 유니폼 셔츠(깃 · 단추 · 가슴 주머니),
 * 아이보리 모자(둥근 크라운 + 앞 챙), 데스 안경 · 라이스 반다나 · 귀걸이, 받은 음료(유리잔 · 데미타세 · 호뜨 잔) — 음료 색은 감싼 요소의 CSS 변수 --drink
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

/** 데스의 안경: 알이 작고 동그란 까만 테(눈 바로 둘레만) */
export function TinyGlasses() {
  return (
    <g {...line} strokeWidth={3.4} stroke="var(--glaze-black)">
      <circle cx="82" cy="122" r="8" fill="var(--glaze-black)" fillOpacity={0.12} />
      <circle cx="118" cy="122" r="8" fill="var(--glaze-black)" fillOpacity={0.12} />
      <path d="M90 121 Q 100 116, 110 121 M74 120 L 58 115 M126 120 L 142 115" fill="none" strokeWidth={2.4} />
    </g>
  );
}

/** 라이스의 머리 반다나: 정수리를 덮는 천 + 오른쪽 매듭 · 꼬리 두 갈래 + 흰 물방울 무늬 */
export function HeadBandana() {
  return (
    <g>
      <path d="M150 80 C 162 72, 172 76, 170 86 C 164 88, 156 86, 150 80 Z M150 82 C 160 90, 164 100, 156 104 C 150 98, 148 90, 150 82 Z" fill="var(--bandana)" {...thin} />
      <path d="M54 88 C 46 42, 154 38, 148 88 C 124 80, 78 80, 54 88 Z" fill="var(--bandana)" {...line} />
      <path d="M56 86 C 80 78, 124 78, 148 86" {...open} strokeWidth={1.6} opacity={0.4} />
      <g fill="var(--porcelain)" opacity={0.85}>
        {[[74, 66], [96, 56], [118, 58], [134, 70], [88, 74], [110, 70]].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" />
        ))}
      </g>
      <circle cx="151" cy="82" r="5" fill="var(--bandana)" {...thin} strokeWidth={1.8} />
    </g>
  );
}

/** 라이스의 귀걸이: 몸 양옆에 금빛 작은 고리 + 알 */
export function Earrings() {
  return (
    <g fill="none" stroke="var(--brass-deep)" strokeWidth={2.6}>
      {[33, 167].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="104" r="2.6" fill="var(--brass)" strokeWidth={1.4} />
          <circle cx={cx} cy="114" r="6.5" stroke="var(--brass)" />
          <circle cx={cx} cy="121" r="2.4" fill="var(--brass)" strokeWidth={1.2} />
        </g>
      ))}
    </g>
  );
}

/** 호뜨: 흰 무광 잔 + 옅은 우유 거품 + 잔에 기댄 씨앗 브리틀(호박씨 · 해바라기씨). 사용자가 보내 준 모모스 인스타 사진을 그림으로 */
export function Brittle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 L 7 -20 L 15 -18 L 12 2 Z" fill="var(--brittle)" {...thin} strokeWidth={1.6} />
      <ellipse cx="7" cy="-12" rx="1.6" ry="2.6" fill="var(--seed-green)" />
      <ellipse cx="10" cy="-4" rx="1.4" ry="2.4" fill="var(--seed-sun)" />
      <ellipse cx="5" cy="-4" rx="1.2" ry="2" fill="var(--seed-green)" />
    </g>
  );
}

/** 받은 음료: glass = 유리잔(음료가 비침), demi = 받침 위 작은 잔(둘 다 매장 잔), togo = 포장 종이컵(뚜껑 · 슬리브) */
export function Drink({ kind, skin }: { kind: "glass" | "demi" | "togo" | "hoatte"; skin: string }) {
  if (kind === "hoatte")
    return (
      <g>
        <ellipse cx="176" cy="164" rx="20" ry="4.5" fill="var(--porcelain)" {...thin} />
        <path d="M160 140 L 192 140 C 192 156, 186 162, 176 162 C 166 162, 160 156, 160 140 Z" fill="var(--porcelain)" {...thin} />
        <ellipse cx="176" cy="140" rx="16" ry="4" fill="var(--foam)" {...thin} strokeWidth={1.8} />
        <Brittle x={180} y={142} s={0.9} />
        <circle cx="160" cy="156" r="6.5" fill={skin} {...thin} />
      </g>
    );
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
