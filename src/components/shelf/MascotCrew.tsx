import { line, open } from "./MascotParts";

/**
 * 산책 로스터리 직원 전용 소품(같은 200×200 좌표계, 꾸미기 목록엔 없음):
 * 보나스 곱슬머리, 데스가 사셰를 소개할 때 입는 하늘색 워크 재킷 · 한 손엔 구리 주전자 트로피 · 다른 손 엄지척(사용자가 보낸 사진의 특징만 그림)
 */
const thin = { ...line, strokeWidth: 2.4 };

/** 곱슬머리: 정수리를 덮는 작은 동그라미 송이들 */
export function Curls() {
  const curls: [number, number, number][] = [[64, 78, 11], [78, 64, 12], [96, 56, 13], [116, 58, 12], [133, 68, 12], [142, 84, 10], [58, 94, 9], [88, 72, 9], [108, 70, 9], [126, 80, 8]];
  return (
    <g>
      {curls.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="var(--curl)" {...thin} />
      ))}
      {curls.slice(0, 6).map(([cx, cy, r]) => (
        <path key={`s${cx}`} d={`M${cx - r / 2} ${cy}c2 -4 6 -4 6 0`} {...open} strokeWidth={1.4} stroke="var(--porcelain)" opacity={0.35} />
      ))}
    </g>
  );
}

/** 하늘색 워크 재킷: 큰 깃 · 앞 여밈 단추 · 가슴 주머니 */
export function Jacket({ clip }: { clip: string }) {
  return (
    <g clipPath={clip}>
      <path d="M20 140 C 60 150, 140 150, 180 140 L 180 200 L 20 200 Z" fill="var(--jacket)" {...line} />
      <path d="M72 144 L 98 170 L 92 146 Z M128 144 L 102 170 L 108 146 Z" fill="var(--jacket-deep)" {...thin} />
      <path d="M100 170 L 100 200" {...open} strokeWidth={2} />
      {[180, 192].map((y) => (
        <circle key={y} cx="104" cy={y} r="2.2" fill="var(--jacket-deep)" />
      ))}
      <path d="M118 168 h22 v14 h-22 Z M118 172 h22" fill="none" {...thin} strokeWidth={1.8} />
      <path d="M40 160 C 44 176, 46 186, 46 200" {...open} strokeWidth={1.4} opacity={0.35} />
    </g>
  );
}

/** 오른손 = 구리 주전자 트로피(가지 · 잎이 달린 줄기 위에 드립 주전자), 왼손 = 엄지척 */
export function Trophy({ skin }: { skin: string }) {
  return (
    <g>
      <path d="M176 196 C 172 176, 180 160, 176 134" fill="none" stroke="var(--copper-deep)" strokeWidth={5} strokeLinecap="round" />
      <path d="M176 172 c 10 -6 14 -2 14 6 c -8 2 -12 0 -14 -6 Z M177 152 c -10 -4 -14 2 -12 8 c 8 0 12 -2 12 -8 Z" fill="var(--copper)" {...thin} strokeWidth={1.6} />
      <path d="M160 132 C 158 112, 194 112, 192 132 Z" fill="var(--copper)" {...thin} />
      <path d="M189 120 C 200 118, 204 106, 210 100" fill="none" stroke="var(--copper-deep)" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M162 118 C 152 118, 150 130, 160 132" {...open} strokeWidth={3} stroke="var(--copper-deep)" />
      <ellipse cx="176" cy="114" rx="8" ry="2.4" fill="var(--copper-deep)" />
      <circle cx="176" cy="110" r="2.6" fill="var(--copper)" {...thin} strokeWidth={1.4} />
      <path d="M166 124 C 168 120, 170 118, 174 117" stroke="var(--porcelain)" strokeWidth={2} strokeLinecap="round" opacity={0.6} fill="none" />
      <circle cx="169" cy="156" r="7" fill={skin} {...thin} />
      {/* 왼손 엄지척 */}
      <rect x="20" y="142" width="16" height="14" rx="5" fill={skin} {...thin} />
      <path d="M26 143 C 25 134, 27 128, 31 128 C 34 128, 33 136, 33 143" fill={skin} {...thin} />
    </g>
  );
}
