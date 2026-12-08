import Link from "next/link";
import type { ReactNode } from "react";

/** Balsamiq식 진회색 툴바. 화면 맨 위에 붙고 노치 영역까지 덮는다. */
export default function TopBar({
  back,
  title,
  right,
}: {
  back?: { href: string; label: string };
  title?: string;
  right?: ReactNode;
}) {
  return (
    <div className="sticky top-0 z-10 -mx-4 bg-chrome px-4 pt-[env(safe-area-inset-top)] text-white">
      <div className="flex h-12 items-center gap-3">
        {back ? (
          <Link
            href={back.href}
            className="sketch -ml-1 flex items-center gap-1 border-[1.5px] border-white/70 px-2.5 py-0.5 font-hand text-lg"
          >
            <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M8 2 4 6l4 4" />
            </svg>
            {back.label}
          </Link>
        ) : (
          <span className="flex items-center gap-2 font-hand text-lg font-bold">
            <Logo />
            {title}
          </span>
        )}
        {back && title && <span className="truncate font-hand text-lg opacity-80">{title}</span>}
        <div className="ml-auto flex shrink-0 items-center gap-2">{right}</div>
      </div>
    </div>
  );
}

/** 컵 세 잔 중 하나만 다른 모양 */
function Logo() {
  return (
    <svg viewBox="0 0 30 12" className="h-3 w-[30px]" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
      <circle cx="5" cy="6" r="4" />
      <circle cx="15" cy="6" r="4" />
      <circle cx="25" cy="6" r="4" fill="var(--note)" stroke="var(--note)" />
    </svg>
  );
}

/** 툴바 오른쪽 버튼 */
export const barBtn =
  "sketch-a border-[1.5px] border-white/70 px-2.5 py-0.5 font-hand text-lg";
