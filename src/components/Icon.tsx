export type IconName = "home" | "calendar" | "stats" | "book" | "back" | "more" | "plus" | "check" | "x" | "share" | "trophy" | "flame" | "sound" | "mute" | "next" | "bell" | "zoomIn" | "zoomOut" | "map" | "layers" | "minus" | "door" | "cup";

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
  next: <path d="M9.5 5l7 7-7 7" />,
  more: (
    <>
      <circle cx="5.5" cy="12" r="1.3" fill="currentColor" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" />
      <circle cx="18.5" cy="12" r="1.3" fill="currentColor" />
    </>
  ),
  bell: <path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2h-14zM10 20.5a2 2 0 0 0 4 0" />,
  plus: <path d="M12 5v14M5 12h14" />,
  zoomIn: <path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20 20M10.5 7.5v6M7.5 10.5h6" />,
  zoomOut: <path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20 20M7.5 10.5h6" />,
  map: <path d="M4 6.5 9 4.5l6 2 5-2v13l-5 2-6-2-5 2zM9 4.5v13M15 6.5v13" />,
  minus: <path d="M5 12h14" />,
  door: <path d="M7 20V4.5h10V20M4.5 20h15M13.5 12.5v.5" />,
  cup: <path d="M5.5 9h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16.5 10.5H18a2.5 2.5 0 0 1 0 5h-1.5M9 3.5v2.5M12.5 3.5v2.5" />,
  layers: <path d="M12 4 3.5 8.5 12 13l8.5-4.5zM3.5 12.5 12 17l8.5-4.5M3.5 16 12 20.5l8.5-4.5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  share: <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v6h14v-6" />,
  trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4M8.5 20h7" />,
  sound: <path d="M4.5 9.5h3.5L12.5 6v12L8 14.5H4.5zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />,
  mute: <path d="M4.5 9.5h3.5L12.5 6v12L8 14.5H4.5zM16.5 9.5l5 5M21.5 9.5l-5 5" />,
  flame: <path d="M12 20.5c-3.6 0-6-2.4-6-5.6 0-3.6 3-5.3 3.6-9.4 2.6 1.4 4.4 3.8 4.6 6.6.8-.6 1.3-1.6 1.4-2.8 1.6 1.4 2.4 3.4 2.4 5.6 0 3.2-2.4 5.6-6 5.6z" />,
};

export default function Icon({ name, className = "size-6", strokeWidth = 1.8 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
