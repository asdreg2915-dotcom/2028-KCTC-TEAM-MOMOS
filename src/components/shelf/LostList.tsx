"use client";

import Link from "next/link";
import { primaryBtn } from "@/components/ui";
import { itemName, lostItems, questItems } from "@/lib/lost";
import { useDb } from "@/lib/store";
import ItemArt from "./ItemArt";

/** 꾸미기 잠금 화면: 빼앗긴 소품(찾은 것은 ✓) + 영도점으로 찾으러 가기 */
export default function LostList({ id }: { id: string }) {
  const db = useDb();
  if (!db) return null;
  const left = lostItems(db.duels, id);
  return (
    <>
      <p className="text-body text-sub">산책의 모모스 영도점 안에 숨어 있어요. 다 찾으면 다시 꾸밀 수 있어요.</p>
      <ul className="flex flex-wrap justify-center gap-2">
        {questItems(db.duels, id).map((x) => (
          <li key={x} className={`flex w-24 flex-col items-center gap-1 rounded-btn bg-surface p-2 ${left.includes(x) ? "" : "opacity-60"}`}>
            <ItemArt item={x} className="h-12 w-16" />
            <span className="text-cap font-semibold">
              {left.includes(x) ? "" : "✓ "}
              {itemName(x)}
            </span>
          </li>
        ))}
      </ul>
      <Link href="/walk" className={`${primaryBtn} w-full`}>
        영도점으로 찾으러 가기
      </Link>
    </>
  );
}
