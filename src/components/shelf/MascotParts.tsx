import type { Look } from "@/lib/shelf/look.ts";

/**
 * 마스코트 소품 레이어. 모두 200×200 같은 좌표계: 몸 중심 x=100, 눈 y=122, 입 y=137, 오른손 (169,151).
 * 옷 · 목 장식은 몸 모양(clip) 안에만 그린다.
 */
export const PEN = "var(--pen)";
export const line = { stroke: PEN, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export const open = { ...line, fill: "none" };
const thin = { ...line, strokeWidth: 2.4 };

type K<T extends keyof Look> = NonNullable<Look[T]>;

export function Outfit({ kind, clip }: { kind: K<"outfit">; clip: string }) {
  if (kind === "apron-denim" || kind === "apron-linen")
    return (
      <g>
        <path d="M72 147 C 60 142, 48 136, 38 127 M128 147 C 140 142, 152 136, 162 127" {...open} strokeWidth={2.6} />
        <g clipPath={clip}>
          <path
            d="M70 146 L 130 146 C 132 162, 140 172, 160 176 L 160 200 L 40 200 L 40 176 C 60 172, 68 162, 70 146 Z"
            fill={kind === "apron-denim" ? "var(--apron-denim)" : "var(--apron-linen)"}
            {...line}
          />
          <path d="M74 152 L 126 152" stroke="var(--porcelain)" strokeWidth={1.6} strokeDasharray="3 4" opacity={0.7} />
          <rect x="89" y="160" width="22" height="13" rx="3" {...open} strokeWidth={2.2} />
        </g>
      </g>
    );
  if (kind === "stripe")
    return (
      <g clipPath={clip}>
        <path d="M20 146 C 60 157, 140 157, 180 146 L 180 200 L 20 200 Z" fill="var(--porcelain)" {...line} />
        {[163, 175, 187].map((y) => (
          <path key={y} d={`M20 ${y} C 60 ${y + 6}, 140 ${y + 6}, 180 ${y}`} stroke="var(--indigo)" strokeWidth={5} fill="none" opacity={0.85} />
        ))}
        <path d="M20 146 C 60 157, 140 157, 180 146" {...open} />
      </g>
    );
  // 니트 조끼: V넥, 꽈배기 무늬, 밑단 고무단
  return (
    <g clipPath={clip}>
      <path d="M20 146 C 50 153, 76 154, 86 152 L 100 174 L 114 152 C 124 154, 150 153, 180 146 L 180 200 L 20 200 Z" fill="var(--sage)" {...line} />
      <path d="M62 160 L 62 178 M138 160 L 138 178" stroke="var(--porcelain)" strokeWidth={2.2} strokeDasharray="2 3.5" opacity={0.7} fill="none" />
      <path d="M86 152 L 100 174 L 114 152" fill="none" stroke="var(--porcelain)" strokeWidth={1.6} strokeDasharray="2 3" opacity={0.6} />
      <path d="M30 176 C 70 184, 130 184, 170 176" {...open} strokeWidth={2.2} />
    </g>
  );
}

export function Neck({ kind, clip }: { kind: K<"neck">; clip: string }) {
  if (kind === "scarf")
    return (
      <g>
        <path d="M28 141 C 70 152, 130 152, 172 141 L 172 156 C 130 167, 70 167, 28 156 Z" fill="var(--ribbon-coral)" {...line} clipPath={clip} />
        <path d="M122 158 L 134 186 L 120 189 L 112 160 Z" fill="var(--ribbon-coral)" {...thin} />
        <path d="M122 189 L 121 194 M127 188 L 127 193 M132 187 L 133 192" {...open} strokeWidth={1.8} />
        <path d="M60 152 L 60 160 M80 155 L 80 163 M140 152 L 140 160" stroke="var(--porcelain)" strokeWidth={1.6} opacity={0.6} />
      </g>
    );
  if (kind === "bowtie")
    return (
      <g {...thin} fill="var(--indigo)">
        <path d="M100 152 L 83 142 C 80 148, 80 156, 83 162 Z" />
        <path d="M100 152 L 117 142 C 120 148, 120 156, 117 162 Z" />
        <rect x="95" y="147" width="10" height="10" rx="3" />
      </g>
    );
  return (
    <g>
      <path d="M66 143 C 88 151, 112 151, 134 143 L 100 174 Z" fill="var(--cherry)" {...thin} />
      <g fill="var(--porcelain)">
        <circle cx="88" cy="151" r="1.8" />
        <circle cx="100" cy="156" r="1.8" />
        <circle cx="112" cy="151" r="1.8" />
        <circle cx="94" cy="163" r="1.6" />
        <circle cx="106" cy="163" r="1.6" />
      </g>
      <path d="M134 143 L 144 138 M134 143 L 145 148" {...open} stroke="var(--cherry)" strokeWidth={4} />
    </g>
  );
}

/** 오른손에 든 것. 손(작은 원)을 맨 앞에 다시 그려 쥔 것처럼 */
export function Hold({ kind, skin }: { kind: K<"hold">; skin: string }) {
  const hand = <circle cx="169" cy="152" r="6.5" fill={skin} {...thin} />;
  if (kind === "spoon")
    return (
      <g>
        <path d="M163 162 L 183 122" stroke={PEN} strokeWidth={6.5} strokeLinecap="round" />
        <path d="M163 162 L 183 122" stroke="var(--spoon-silver)" strokeWidth={3} strokeLinecap="round" />
        <ellipse cx="187" cy="113" rx="7.5" ry="10" transform="rotate(26 187 113)" fill="var(--spoon-silver)" {...thin} />
        <ellipse cx="185.5" cy="111" rx="2.2" ry="4" transform="rotate(26 185.5 111)" fill="var(--porcelain)" opacity={0.8} />
        {hand}
      </g>
    );
  if (kind === "cup")
    return (
      <g>
        <path d="M158 140 L 192 140 L 188 168 C 182 171, 168 171, 162 168 Z" fill="var(--porcelain)" {...thin} />
        <ellipse cx="175" cy="140" rx="17" ry="3.6" fill="var(--espresso)" {...thin} />
        <path d="M166 146 L 167.5 163" stroke="var(--ivory-deep)" strokeWidth={3} strokeLinecap="round" />
        <path d="M170 132 C 166 128, 172 124, 168 119 M180 132 C 176 128, 182 124, 178 119" {...open} strokeWidth={1.8} opacity={0.5} />
        <circle cx="160" cy="154" r="6.5" fill={skin} {...thin} />
      </g>
    );
  if (kind === "kettle")
    return (
      <g>
        <path d="M188 174 C 197 172, 195 152, 199 144" fill="none" stroke={PEN} strokeWidth={6} strokeLinecap="round" />
        <path d="M188 174 C 197 172, 195 152, 199 144" fill="none" stroke="var(--metal-hi)" strokeWidth={2.6} strokeLinecap="round" />
        <path d="M159 170 C 157 156, 191 156, 189 170 L 190 184 C 186 189, 162 189, 158 184 Z" fill="var(--metal)" {...thin} />
        <path d="M164 166 L 165 182" stroke="var(--metal-hi)" strokeWidth={3} strokeLinecap="round" />
        <ellipse cx="174" cy="159" rx="9" ry="2.6" fill="var(--metal-hi)" {...thin} />
        <path d="M162 163 C 158 146, 184 140, 186 158" {...open} strokeWidth={3.6} />
        {hand}
      </g>
    );
  return (
    <g>
      <path d="M158 156 L 190 156 L 193 190 L 155 190 Z" fill="var(--beret-oat)" {...thin} />
      <path d="M158 156 L 190 156 L 190.6 163 L 157.4 163 Z" fill="var(--ivory-deep)" {...thin} />
      <ellipse cx="174" cy="177" rx="5.5" ry="7.5" transform="rotate(-18 174 177)" fill="var(--espresso)" {...thin} strokeWidth={1.8} />
      <path d="M172 171 C 176 175, 172 179, 176 183" {...open} strokeWidth={1.4} stroke="var(--porcelain)" />
      {hand}
    </g>
  );
}

export function Glasses({ kind }: { kind: K<"glasses"> }) {
  if (kind === "round")
    return (
      <g {...line} strokeWidth={2.6}>
        <circle cx="82" cy="122" r="11.5" fill="var(--porcelain)" fillOpacity={0.18} />
        <circle cx="118" cy="122" r="11.5" fill="var(--porcelain)" fillOpacity={0.18} />
        <path d="M93.5 120 Q 100 116, 106.5 120 M70.5 119 L 58 114 M129.5 119 L 142 114" fill="none" />
      </g>
    );
  if (kind === "square")
    return (
      <g {...line} strokeWidth={2.6}>
        <rect x="69" y="112" width="26" height="20" rx="5" fill="var(--porcelain)" fillOpacity={0.18} />
        <rect x="105" y="112" width="26" height="20" rx="5" fill="var(--porcelain)" fillOpacity={0.18} />
        <path d="M95 119 Q 100 116, 105 119 M69 118 L 57 114 M131 118 L 143 114" fill="none" />
      </g>
    );
  return (
    <g {...line} strokeWidth={2.6}>
      <path d="M67 113 L 96 113 C 96 127, 90 133, 82 133 C 72 133, 67 125, 67 113 Z" fill={PEN} fillOpacity={0.9} />
      <path d="M104 113 L 133 113 C 133 125, 128 133, 118 133 C 110 133, 104 127, 104 113 Z" fill={PEN} fillOpacity={0.9} />
      <path d="M96 116 Q 100 113, 104 116 M67 115 L 56 112 M133 115 L 144 112" fill="none" />
      <path d="M73 118 L 79 124 M110 118 L 116 124" stroke="var(--porcelain)" strokeWidth={2} opacity={0.7} />
    </g>
  );
}

export function Hair({ kind }: { kind: K<"hair"> }) {
  if (kind === "ribbon-coral" || kind === "ribbon-mint")
    return (
      <g {...line} fill={kind === "ribbon-coral" ? "var(--ribbon-coral)" : "var(--ribbon-mint)"} strokeWidth={2.6}>
        <path d="M150 82 C 137 68, 126 80, 132 90 C 136 95, 145 89, 150 82 Z" />
        <path d="M150 82 C 161 66, 174 74, 169 86 C 166 92, 156 89, 150 82 Z" />
        <path d="M148 86 L 141 100 M153 86 L 161 98" fill="none" />
        <circle cx="150" cy="83" r="5" />
      </g>
    );
  if (kind === "flower")
    return (
      <g>
        <path d="M152 86 C 162 92, 172 90, 176 82 C 168 78, 158 80, 152 86 Z" fill="var(--leaf)" {...thin} />
        <g fill="var(--porcelain)" {...thin}>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="150" cy="73" rx="4.6" ry="9" transform={`rotate(${r} 150 82)`} />
          ))}
        </g>
        <circle cx="150" cy="82" r="3.6" fill="var(--butter)" {...thin} strokeWidth={1.8} />
      </g>
    );
  // 커피 체리: 빨간 열매 두 알 + 잎
  return (
    <g>
      <path d="M150 70 C 162 62, 174 66, 176 74 C 166 78, 156 76, 150 70 Z" fill="var(--leaf)" {...thin} />
      <path d="M150 70 C 146 76, 143 80, 143 86 M150 70 C 153 77, 156 82, 157 88" {...open} strokeWidth={2} />
      <ellipse cx="142" cy="90" rx="6.5" ry="7.5" fill="var(--cherry)" {...thin} />
      <ellipse cx="157" cy="92" rx="6.5" ry="7.5" fill="var(--cherry)" {...thin} />
      <circle cx="140" cy="87.5" r="1.6" fill="var(--porcelain)" opacity={0.8} />
      <circle cx="155" cy="89.5" r="1.6" fill="var(--porcelain)" opacity={0.8} />
    </g>
  );
}

export function Hat({ kind }: { kind: K<"hat"> }) {
  if (kind === "beret-oat" || kind === "beret-berry")
    return (
      <g {...line}>
        <path
          d="M52 74 C 54 51, 90 38, 120 42 C 147 46, 158 60, 151 73 C 131 82, 74 84, 52 74 Z"
          fill={kind === "beret-oat" ? "var(--beret-oat)" : "var(--beret-berry)"}
        />
        <path d="M57 73 C 80 80, 128 79, 148 71" strokeWidth={2.2} opacity={0.5} fill="none" />
        <path d="M108 42 C 108 36, 111 33, 115 32" fill="none" />
      </g>
    );
  if (kind === "beanie")
    return (
      <g>
        <path d="M54 80 C 48 34, 152 34, 146 80 Z" fill="var(--knit)" {...line} />
        <path d="M78 46 C 74 58, 74 68, 76 78 M100 40 L 100 78 M122 46 C 126 58, 126 68, 124 78" {...open} strokeWidth={1.8} opacity={0.35} />
        <path d="M50 74 C 80 82, 120 82, 150 74 L 151 88 C 120 96, 80 96, 49 88 Z" fill="var(--knit)" {...line} />
        <path
          d={Array.from({ length: 12 }, (_, i) => `M${57 + i * 8} ${79 + Math.abs(5.5 - i) * 0.3} L ${57 + i * 8} ${90 + Math.abs(5.5 - i) * 0.3}`).join(" ")}
          {...open}
          strokeWidth={1.6}
          opacity={0.4}
        />
        <circle cx="100" cy="34" r="10" fill="var(--ivory)" {...line} />
      </g>
    );
  // 밀짚모자: 넓은 챙 · 낮은 크라운 · 코랄 띠 · 엮은 결
  return (
    <g>
      <ellipse cx="100" cy="76" rx="70" ry="13" fill="var(--straw)" {...line} />
      <path d="M44 74 L 52 79 M60 83 L 68 86 M132 86 L 140 83 M148 79 L 156 74" {...open} strokeWidth={1.6} opacity={0.4} />
      <path d="M66 76 C 64 44, 136 44, 134 76 Z" fill="var(--straw)" {...line} />
      <path d="M66 68 C 90 74, 110 74, 134 68 L 134.4 76 C 110 82, 90 82, 65.6 76 Z" fill="var(--ribbon-coral)" {...thin} />
    </g>
  );
}
