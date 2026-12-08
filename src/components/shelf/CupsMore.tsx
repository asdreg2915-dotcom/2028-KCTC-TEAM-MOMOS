/**
 * 컵 6~10번째. Cup.tsx 와 같은 규칙: 100×100, 바닥선 y=95, 실루엣 · 손잡이 · 무늬 · 재질이 모두 다르다.
 */
const ln = { stroke: "var(--pen)", strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const open = { ...ln, fill: "none" };

/** 황동 홀더 튤립 잔: 허리가 잘록한 유리잔 · 황동 홀더의 고리 손잡이 · 구멍 무늬 · 금속과 유리 */
export function BrassCup({ uid }: { uid: string }) {
  const glass = "M37 28 C 35 42, 45 48, 45 56 C 45 62, 39 66, 40 74 L 60 74 C 61 66, 55 62, 55 56 C 55 48, 65 42, 63 28 Z";
  return (
    <g>
      <defs>
        <clipPath id={`${uid}t`}>
          <path d={glass} />
        </clipPath>
      </defs>
      <path d={glass} fill="var(--porcelain)" fillOpacity={0.55} {...ln} />
      <rect x="30" y="40" width="40" height="40" fill="var(--glaze-brown)" fillOpacity={0.75} clipPath={`url(#${uid}t)`} />
      <path d="M40 31 C 39 38, 43 43, 44 47" stroke="var(--porcelain)" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.85} />
      <ellipse cx="50" cy="28" rx="13" ry="2.8" fill="var(--porcelain)" fillOpacity={0.6} {...ln} />
      <path d="M61 64 C 78 61, 79 83, 60 81" fill="none" stroke="var(--brass)" strokeWidth={5} strokeLinecap="round" />
      <path d="M61 61 C 82 58, 83 86, 60 84.5 M61 67 C 74 65, 75 79, 60 77.5" {...open} strokeWidth={1.6} />
      <path d="M37 60 L 63 60 L 61 86 L 39 86 Z" fill="var(--brass)" {...ln} />
      <g fill="var(--brass-deep)">
        {[44, 50, 56].map((x) => (
          <ellipse key={x} cx={x} cy="70" rx="2" ry="4" />
        ))}
      </g>
      <path d="M38 64 L 62 64 M39.5 80 L 60.5 80" stroke="var(--brass-deep)" strokeWidth={1.4} />
      <path d="M33 86 L 67 86 L 63 95 L 37 95 Z" fill="var(--brass)" {...ln} />
    </g>
  );
}

/** 줄무늬 라떼 볼: 손잡이 없는 넓은 볼 · 가로 줄무늬 · 하트 라떼아트 · 무광 도기 */
export function StripeBowl({ uid }: { uid: string }) {
  const body = "M15 56 C 17 80, 32 90, 50 90 C 68 90, 83 80, 85 56 Z";
  return (
    <g>
      <defs>
        <clipPath id={`${uid}s`}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d="M39 89 L 40 95 L 60 95 L 61 89" fill="var(--stone)" {...ln} />
      <path d={body} fill="var(--stone)" {...ln} />
      <g clipPath={`url(#${uid}s)`} stroke="var(--espresso)" strokeWidth={3.4} fill="none">
        <path d="M10 66 C 30 70, 70 70, 90 66" />
        <path d="M10 75 C 30 79, 70 79, 90 75" />
        <path d="M10 84 C 30 88, 70 88, 90 84" />
      </g>
      <path d={body} {...open} />
      <ellipse cx="50" cy="56" rx="35" ry="7" fill="var(--roast-light)" {...ln} />
      <path d="M50 61 C 42 56, 43 51, 47 51 C 49 51, 50 53, 50 54 C 50 53, 51 51, 53 51 C 57 51, 58 56, 50 61 Z" fill="var(--porcelain)" />
    </g>
  );
}

/** 라탄 손잡이 아이스 잔: 길쭉한 유리 원통 · 라탄 감은 손잡이 · 얼음과 커피 층 */
export function RattanGlass({ uid }: { uid: string }) {
  const glass = "M33 24 L 67 24 L 65 95 L 35 95 Z";
  return (
    <g>
      <defs>
        <clipPath id={`${uid}g`}>
          <path d={glass} />
        </clipPath>
      </defs>
      <path d="M66 38 C 86 38, 86 78, 65 78" fill="none" stroke="var(--pen)" strokeWidth={9} strokeLinecap="round" />
      <path d="M66 38 C 86 38, 86 78, 65 78" fill="none" stroke="var(--rattan)" strokeWidth={5.6} strokeLinecap="round" />
      <path d="M71 40 L 74 45 M76 44 L 80 47 M79 51 L 83 53 M80 58 L 84 59 M80 65 L 83 66 M77 71 L 81 74 M72 75 L 74 79" {...open} stroke="var(--rattan-deep)" strokeWidth={1.6} />
      <path d={glass} fill="var(--porcelain)" fillOpacity={0.45} {...ln} />
      <g clipPath={`url(#${uid}g)`}>
        <rect x="30" y="56" width="40" height="40" fill="var(--espresso)" fillOpacity={0.85} />
        <path d="M30 58 C 40 50, 52 62, 70 52 L 70 46 L 30 46 Z" fill="var(--roast-light)" fillOpacity={0.8} />
        <rect x="30" y="88" width="40" height="8" fill="var(--porcelain)" fillOpacity={0.35} />
      </g>
      <g fill="var(--porcelain)" fillOpacity={0.7} stroke="var(--pen)" strokeWidth={1.2} strokeOpacity={0.5}>
        <rect x="38" y="30" width="11" height="10" rx="2.5" transform="rotate(-10 43 35)" />
        <rect x="51" y="34" width="10" height="10" rx="2.5" transform="rotate(12 56 39)" />
        <rect x="42" y="42" width="10" height="9" rx="2.5" transform="rotate(4 47 46)" />
      </g>
      <path d="M37 28 L 38.5 86" stroke="var(--porcelain)" strokeWidth={3} strokeLinecap="round" opacity={0.85} />
      <ellipse cx="50" cy="24" rx="17" ry="3" fill="var(--porcelain)" fillOpacity={0.5} {...ln} />
    </g>
  );
}

/** 남색 붓무늬 유노미: 손잡이 없는 높은 원통 · 굽 · 붓 자국 · 흘러내린 유약 · 석기 */
export function IndigoYunomi() {
  return (
    <g>
      <path d="M38 88 L 38.5 95 L 61.5 95 L 62 88" fill="var(--stone)" {...ln} />
      <path d="M31 28 C 30 56, 32 78, 35 89 L 65 89 C 68 78, 70 56, 69 28 Z" fill="var(--stone)" {...ln} />
      <path
        d="M31 28 L 69 28 L 69 38 C 65 38, 64 47, 62 47 C 60 47, 60 39, 55 39 C 51 39, 51 52, 48 52 C 45 52, 45 39, 41 39 C 37 39, 36 44, 31.3 43 Z"
        fill="var(--indigo)"
        {...ln}
      />
      <path d="M37 64 C 44 58, 50 70, 58 62 C 61 59, 63 60, 64 61" fill="none" stroke="var(--indigo)" strokeWidth={4.5} strokeLinecap="round" opacity={0.9} />
      <path d="M40 76 C 46 72, 52 79, 60 74" fill="none" stroke="var(--indigo)" strokeWidth={2.6} strokeLinecap="round" opacity={0.75} />
      <ellipse cx="50" cy="28" rx="19" ry="3.6" fill="var(--glaze-brown)" {...ln} />
    </g>
  );
}

/** 흑유 커핑 볼: 낮고 넓은 볼 · 은색 테 · 굽 · 검은 유약의 갈색 결 · 커피 크러스트 */
export function BlackBowl() {
  return (
    <g>
      <path d="M38 89 L 39 95 L 61 95 L 62 89" fill="var(--glaze-black)" {...ln} />
      <path d="M13 64 C 15 82, 31 90, 50 90 C 69 90, 85 82, 87 64 Z" fill="var(--glaze-black)" {...ln} />
      <path d="M26 70 L 29 80 M36 71 L 37 85 M46 72 L 46 87 M56 72 L 55 87 M66 71 L 64 84 M75 69 L 72 79" stroke="var(--glaze-brown)" strokeWidth={1.6} strokeLinecap="round" opacity={0.85} />
      <path d="M19 70 C 21 78, 26 83, 31 85" stroke="var(--porcelain)" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.35} />
      <ellipse cx="50" cy="64" rx="37" ry="7" fill="var(--glaze-brown)" stroke="var(--spoon-silver)" strokeWidth={3.4} />
      <ellipse cx="50" cy="64" rx="37" ry="7" {...open} strokeWidth={1.2} />
      <g fill="var(--roast-light)" opacity={0.85}>
        <circle cx="38" cy="63" r="1.6" />
        <circle cx="46" cy="66" r="1.3" />
        <circle cx="55" cy="62" r="1.8" />
        <circle cx="63" cy="65" r="1.3" />
        <circle cx="31" cy="66" r="1.1" />
        <circle cx="70" cy="62.5" r="1.2" />
      </g>
    </g>
  );
}
