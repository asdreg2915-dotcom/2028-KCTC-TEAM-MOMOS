import Link from "next/link";

type Icon = "back" | "calendar" | "user" | "more" | "today" | "book";

const PATHS: Record<Icon, React.ReactNode> = {
  back: <path d="M14.5 4 7 12l7.5 8" />,
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.5 20c1.2-3.8 4-5.6 7.5-5.6s6.3 1.8 7.5 5.6" />
    </>
  ),
  more: (
    <>
      <circle cx="5.5" cy="12" r="1.4" fill="currentColor" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
      <circle cx="18.5" cy="12" r="1.4" fill="currentColor" />
    </>
  ),
  book: (
    <>
      <path d="M5 4.5h10.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z" />
      <path d="M5 18a2 2 0 0 1 2-2h10.5M9 8.5h5" />
    </>
  ),
  today: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </>
  ),
};

const cls =
  "flex size-12 shrink-0 items-center justify-center rounded-tile bg-tile-dark text-frame-ink active:opacity-80";

/** 진한 회색 사각 타일 버튼 (레퍼런스 화면의 뒤로/더보기 타일) */
export default function IconTile({
  icon,
  href,
  onClick,
  label,
}: {
  icon: Icon;
  href?: string;
  onClick?: () => void;
  label: string;
}) {
  const svg = (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[icon]}
    </svg>
  );
  return href ? (
    <Link href={href} aria-label={label} className={cls}>
      {svg}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} className={cls}>
      {svg}
    </button>
  );
}
