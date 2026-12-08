"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";
import { shell } from "@/components/ui";
import { deleteProfile, renameProfile, setActiveProfile, useDb } from "@/lib/store";

export default function ProfilePage() {
  const db = useDb();
  const router = useRouter();
  if (!db) return null;

  return (
    <main className={shell}>
      <header>
        <Link href="/" className="text-sm text-muted">
          ← 홈
        </Link>
        <h1 className="font-hand text-[38px] font-bold leading-none">프로필</h1>
        <p className="text-sm text-muted">한 기기에서 여러 명이 번갈아 써도 됩니다.</p>
      </header>

      <ul className="flex flex-col gap-2">
        {db.profiles.map((p) => {
          const active = p.id === db.activeProfileId;
          const count = db.sessions.filter((s) => s.profileId === p.id).length;
          return (
            <li
              key={p.id}
              className={`sketch flex items-center gap-2 border-2 bg-cell p-3 ${
                active ? "border-roast marker-shadow" : "border-ink"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveProfile(p.id);
                  router.push("/");
                }}
                className="min-w-0 flex-1 text-left"
              >
                <div className="truncate font-semibold">
                  {p.name} {active && <span className="text-xs text-roast">사용 중</span>}
                </div>
                <div className="text-xs text-muted">기록 {count}개</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = prompt("새 이름", p.name);
                  if (name?.trim()) renameProfile(p.id, name);
                }}
                className="px-2 py-1 text-sm text-muted"
              >
                이름변경
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`'${p.name}' 프로필과 기록 ${count}개를 모두 삭제할까요?`)) {
                    deleteProfile(p.id);
                  }
                }}
                className="px-2 py-1 text-sm text-bad"
              >
                삭제
              </button>
            </li>
          );
        })}
      </ul>

      <section className="flex flex-col gap-2">
        <h2 className="font-hand text-[26px] font-bold leading-none">새 프로필</h2>
        <ProfileForm onDone={() => router.push("/")} />
      </section>
    </main>
  );
}
