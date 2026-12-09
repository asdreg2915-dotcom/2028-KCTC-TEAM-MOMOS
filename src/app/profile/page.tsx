"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import ProfileForm from "@/components/ProfileForm";
import SyncCard from "@/components/SyncCard";
import TopBar from "@/components/TopBar";
import { card, cardBase, chip, shellPlain, textBtn } from "@/components/ui";
import { accuracy } from "@/lib/stats";
import { deleteProfile, renameProfile, setActiveProfile, useDb } from "@/lib/store";

export default function ProfilePage() {
  const db = useDb();
  const router = useRouter();
  if (!db) return <main className={shellPlain} aria-busy />;

  return (
    <main className={shellPlain}>
      <TopBar back="/" title="팀 모모스" />
      <p className="-mt-2 text-body text-sub">한 기기에서 여러 명이 번갈아 써도 돼요. 이름을 누르면 그 사람으로 바뀌어요.</p>

      {db.activeProfileId && (
        <Link href="/shelf" className={`${cardBase} min-h-16 flex-row items-center justify-between gap-3 bg-ivory active:opacity-80`}>
          <span className="flex flex-col">
            <span className="text-lead font-bold">내 선반</span>
            <span className="text-cap text-sub">캐릭터 · 스푼 등급 · 모은 컵</span>
          </span>
          <Icon name="next" className="size-5" />
        </Link>
      )}

      <ul className="flex flex-col gap-2">
        {db.profiles.map((p) => {
          const active = p.id === db.activeProfileId;
          const list = db.sessions.filter((s) => s.profileId === p.id);
          const acc = accuracy(list);
          return (
            <li key={p.id} className={`${cardBase} flex-row items-center gap-3 ${active ? "ring-2 ring-accent" : ""}`}>
              <button
                type="button"
                onClick={() => {
                  setActiveProfile(p.id);
                  router.push("/");
                }}
                className="flex min-h-12 flex-1 items-center gap-3 text-left"
              >
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-full text-lead font-bold ${active ? "bg-accent text-on-accent" : "bg-raised"}`}>
                  {p.name.slice(0, 1)}
                </span>
                <span className="flex-1">
                  <span className="flex items-center gap-2 text-lead font-bold">
                    {p.name}
                    {active && <span className={`${chip} text-accent`}>사용 중</span>}
                  </span>
                  <span className="text-cap text-sub">
                    세션 {list.length} · 정답률 {acc.rate === null ? "—" : `${acc.rate}%`}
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
