import Link from "next/link";
import type { ReactNode } from "react";
import Icon from "./Icon";

/** 화면 위 머리줄: [뒤로] 제목 [오른쪽] */
export default function TopBar({ title, back, right }: { title: ReactNode; back?: string; right?: ReactNode }) {
  return (
    <header className="relative flex min-h-12 items-center gap-2">
      {back && (
        <Link href={back} aria-label="뒤로" className="-ml-3 flex size-12 shrink-0 items-center justify-center text-text active:opacity-60">
          <Icon name="back" />
        </Link>
      )}
      <h1 className="flex-1 truncate text-title font-bold">{title}</h1>
      {right}
    </header>
  );
}
