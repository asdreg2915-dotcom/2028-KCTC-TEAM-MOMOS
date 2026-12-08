/**
 * 맨 위 로고 줄: MOMOS COFFEE · KCTC 2028. 두 로고를 같은 높이로 세운다.
 * 로고는 투명 PNG를 마스크로 써서 글자색(text 토큰)을 따른다 → 색 조합을 바꿔도 그대로.
 * KCTC 로고는 대회 로고에서 연도만 2028로 바꾼 팀 내부용.
 */
const LOGOS = [
  { src: "/brand/momos-coffee.png", ratio: 2168 / 764, label: "MOMOS COFFEE" },
  { src: "/brand/kctc-2028.png", ratio: 904 / 266, label: "Korea Cup Tasters Championship 2028" },
];

export default function BrandBar() {
  return (
    <div className="flex h-10 items-center gap-4">
      {LOGOS.map((l, i) => (
        <span key={l.src} className="flex h-full items-center gap-4">
          {i > 0 && <i className="h-6 w-px bg-line" aria-hidden />}
          <span
            role="img"
            aria-label={l.label}
            className="block h-full bg-text"
            style={{
              aspectRatio: l.ratio,
              maskImage: `url(${l.src})`,
              WebkitMaskImage: `url(${l.src})`,
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
            }}
          />
        </span>
      ))}
    </div>
  );
}
