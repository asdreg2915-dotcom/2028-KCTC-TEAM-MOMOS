"use client";

import { useRouter } from "next/navigation";
import IconTile from "@/components/IconTile";
import ProfileForm from "@/components/ProfileForm";
import { circled, panel, shell, textBtn, topLabel } from "@/components/ui";
import { deleteProfile, renameProfile, setActiveProfile, useDb } from "@/lib/store";

export default function ProfilePage() {
  const db = useDb();
  const router = useRouter();
  if (!db) return null;

  return (
    <main className={shell}>
      <div className="flex items-center justify-between">
        <IconTile icon="back" href="/" label="뒤로" />
        <span className={topLabel}>profiles</span>
        <span className="size-12" />
      </div>

      <section className={`${panel} gap-4 bg-paper`}>
        <header>
          <h1 className="text-title font-bold">Team Momos</h1>
          <div className="my-2 h-px w-6 bg-ink" />
          <p className="text-body">한 기기에서 여러 명이 번갈아 써도 돼요.</p>
        </header>
        <ol className="flex flex-col gap-3">
          {db.profiles.map((p, i) => {
            const active = p.id === db.activeProfileId;
            const count = db.sessions.filter((s) => s.profileId === p.id).length;
            return (
              <li key={p.id} className="flex items-start gap-3">
                <span className="text-body leading-6">{circled(i + 1)}</span>
                <div className="flex-1 border-b border-line pb-2">
                  <div className="-my-2 flex items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProfile(p.id);
                        router.push("/");
                      }}
                      className="min-h-11 flex-1 text-left text-body font-bold"
                    >
                      {p.name} {active && <span className="marker pen text-lead font-normal">사용 중</span>}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const name = prompt("새 이름", p.name);
                        if (name?.trim()) renameProfile(p.id, name);
                      }}
                      className={`${textBtn} px-2 text-muted`}
                    >
                      [ 이름 ]
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`'${p.name}' 프로필과 기록 ${count}개를 모두 삭제할까요?`)) deleteProfile(p.id);
                      }}
                      aria-label={`${p.name} 삭제`}
                      className={`${textBtn} -mr-3 text-bad`}
                    >
                      [×]
                    </button>
                  </div>
                  <div className="font-mono text-cap text-muted">RECORDS {String(count).padStart(2, "0")}</div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={`${panel} gap-3 bg-cream`}>
        <span className="label">[ 새 프로필 ]</span>
        <ProfileForm onDone={() => router.push("/")} />
      </section>
    </main>
  );
}
