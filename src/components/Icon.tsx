export type IconName = "home" | "calendar" | "stats" | "book" | "back" | "more" | "plus" | "check" | "x" | "share" | "trophy" | "flame" | "play" | "next" | "sound" | "mute" | "timer" | "medal";

const PATHS: Record<IconName, React.ReactNode> = {
  home: <path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z" />,
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  stats: <path d="M5 20V12M10 20V5M15 20v-9M20 20V8" />,
  book: (
    <>
      <path d="M5 4.5h10.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z" />
      <path d="M5 18a2 2 0 0 1 2-2h10.5M9 8.5h5" />
    </>
  ),
  back: <path d="M14.5 5 7.5 12l7 7" />,
  more: (
    <>
      <circle cx="5.5" cy="12" r="1.3" fill="currentColor" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" />
      <circle cx="18.5" cy="12" r="1.3" fill="currentColor" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  share: <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v6h14v-6" />,
  trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4M8.5 20h7" />,
  play: <path d="M8 5.5v13l10.5-6.5z" />,
  next: <path d="M9.5 5l7 7-7 7" />,
  sound: <path d="M4.5 9.5h3.5L12.5 6v12L8 14.5H4.5zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />,
  mute: <path d="M4.5 9.5h3.5L12.5 6v12L8 14.5H4.5zM16.5 9.5l5 5M21.5 9.5l-5 5" />,
  timer: <path d="M12 21a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM12 9.5v4l2.5 1.5M9.5 2.5h5" />,
  medal: <path d="M8 3l2.5 6M16 3l-2.5 6M12 21a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM12 13.5v4" />,
  flame: <path d="M12 20.5c-3.6 0-6-2.4-6-5.6 0-3.6 3-5.3 3.6-9.4 2.6 1.4 4.4 3.8 4.6 6.6.8-.6 1.3-1.6 1.4-2.8 1.6 1.4 2.4 3.4 2.4 5.6 0 3.2-2.4 5.6-6 5.6z" />,
};

export default function Icon({ name, className = "size-6", strokeWidth = 1.8 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
