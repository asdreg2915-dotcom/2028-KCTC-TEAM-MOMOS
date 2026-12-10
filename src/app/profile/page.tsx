"use client";

import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import LevelCard from "@/components/progress/LevelCard";
import PushCard from "@/components/PushCard";
import ProfileForm from "@/components/ProfileForm";
import Mascot from "@/components/shelf/Mascot";
import SyncCard from "@/components/SyncCard";
import TopBar from "@/components/TopBar";
import { card, cardBase, chip, shellPlain, textBtn } from "@/components/ui";
import { loadLook, useShelfDb } from "@/lib/shelf/store";
import { finishedCount, levelOf } from "@/lib/progress";
import { accuracy } from "@/lib/stats";
import { deleteProfile, renameProfile, setActiveProfile, useDb } from "@/lib/store";

export default function ProfilePage() {
  const db = useDb();
  useShelfDb(); // 캐릭터가 팀 저장에서 들어오면 다시 그린다
  const router = useRouter();
  if (!db) return <main className={shellPlain} aria-busy />;

  return (
    <main className={shellPlain}>
      <TopBar back="/shelf" title="프로필 바꾸기" />
      <p className="-mt-2 text-body text-sub">한 기기에서 여러 명이 번갈아 써도 돼요. 캐릭터를 누르면 그 사람으로 바뀌어요.</p>

      {(() => {
        const me = db.profiles.find((p) => p.id === db.activeProfileId);
        return me ? <LevelCard count={finishedCount(db.sessions, me.id)} name={me.name} /> : null;
      })()}

      <PushCard />

      <ul className="flex flex-col gap-2">
        {db.profiles.map((p) => {
          const active = p.id === db.activeProfileId;
          const list = db.sessions.filter((s) => s.profileId === p.id);
          const lv = levelOf(finishedCount(db.sessions, p.id));
          const acc = accuracy(list);
          return (
            <li key={p.id} className={`${cardBase} flex-row items-center gap-3 ${active ? "ring-2 ring-accent" : ""}`}>
              <button
                type="button"
                onClick={() => {
                  setActiveProfile(p.id);
                  router.push("/");
                }}
                className="flex min-h-12 min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className={`flex size-14 shrink-0 items-center justify-center rounded-full bg-ivory ${active ? "ring-2 ring-accent" : ""}`}>
                  <Mascot look={loadLook(p.id)} className="size-14" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-lead font-bold">
                    {p.name}
                    {active && <span className={`${chip} text-accent`}>사용 중</span>}
                  </span>
                  <span className="text-cap text-sub">
                    LV {lv.level} · <span className="whitespace-nowrap">정답률 {acc.rate === null ? "—" : `${acc.rate}%`}</span>
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = prompt("새 이름", p.name);
                  if (name?.trim()) renameProfile(p.id, name);
                }}
                aria-label={`${p.name} 이름 바꾸기`}
                className={`${textBtn} px-2 text-sub`}
              >
                이름
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`'${p.name}' 프로필과 기록 ${list.length}개를 모두 삭제할까요?`)) deleteProfile(p.id);
                }}
                aria-label={`${p.name} 삭제`}
                className={`${textBtn} -mr-2 gap-1 px-2 text-bad`}
              >
                <Icon name="x" className="size-4" />
                삭제
              </button>
            </li>
          );
        })}
      </ul>

      <section className={card}>
        <h2 className="label">새 프로필</h2>
        <ProfileForm onDone={() => router.push("/")} />
      </section>

      <SyncCard />
    </main>
  );
}
