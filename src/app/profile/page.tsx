"use client";

import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import ProfileForm from "@/components/ProfileForm";
import { card, circled, shell } from "@/components/ui";
import { deleteProfile, renameProfile, setActiveProfile, useDb } from "@/lib/store";

export default function ProfilePage() {
  const db = useDb();
  const router = useRouter();
  if (!db) return null;

  return (
    <main className={shell}>
      <Header back="/" label="프로필" />
      <header>
        <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">프로필</h1>
        <p className="mt-2 text-sm text-muted">한 기기에서 여러 명이 번갈아 써도 됩니다.</p>
      </header>

      <ul className={`${card} flex flex-col px-4 py-1`}>
        {db.profiles.map((p, i) => {
          const active = p.id === db.activeProfileId;
          const count = db.sessions.filter((s) => s.profileId === p.id).length;
          return (
            <li key={p.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
              <span className="text-muted">{circled(i + 1)}</span>
              <button
                type="button"
                onClick={() => {
                  setActiveProfile(p.id);
                  router.push("/");
                }}
                className="min-w-0 flex-1 text-left"
              >
                <div className="truncate font-bold">
                  {p.name}{" "}
                  {active && <span className="font-mono text-xs font-normal text-accent">[ 사용 중 ]</span>}
                </div>
                <div className="font-mono text-xs text-muted">기록 {count}개</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = prompt("새 이름", p.name);
                  if (name?.trim()) renameProfile(p.id, name);
                }}
                className="font-mono text-xs text-muted"
              >
                [ 이름 ]
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`'${p.name}' 프로필과 기록 ${count}개를 모두 삭제할까요?`)) {
                    deleteProfile(p.id);
                  }
                }}
                className="font-mono text-xs text-bad"
              >
                [×]
              </button>
            </li>
          );
        })}
      </ul>

      <section className="flex flex-col gap-2">
        <span className="label">[ 새 프로필 ]</span>
        <ProfileForm onDone={() => router.push("/")} />
      </section>
    </main>
  );
}
