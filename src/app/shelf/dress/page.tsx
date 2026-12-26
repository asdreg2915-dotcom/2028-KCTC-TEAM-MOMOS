"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import LostList from "@/components/shelf/LostList";
import Mascot from "@/components/shelf/Mascot";
import { SpoonBadge } from "@/components/shelf/Spoon";
import TopBar from "@/components/TopBar";
import { cardBase, choice, primaryBtn, shellPlain } from "@/components/ui";
import { LOOK_OPTIONS } from "@/lib/shelf/look.ts";
import { bareOf, loadOwnLook, saveLook, scopeOf, useShelfDb, type Look } from "@/lib/shelf/store";
import { activeProfile, useDb } from "@/lib/store";

/** 캐릭터 꾸미기: 고르는 즉시 미리보기, 저장하면 이 프로필에 남는다 */

export default function DressPage() {
  const db = useDb();
  const sdb = useShelfDb();
  const me = db ? activeProfile(db) : null;
  if (!db || !sdb || !me)
    return (
      <main className={shellPlain}>
        <TopBar back="/shelf" title="꾸미기" />
      </main>
    );
  return <Dresser key={me.id} id={me.id} grade={scopeOf(sdb, me.id).grade} />;
}

function Dresser({ id, grade }: { id: string; grade: ReturnType<typeof scopeOf>["grade"] }) {
  const router = useRouter();
  const [look, setLook] = useState<Look>(() => loadOwnLook(id));
  const saved = JSON.stringify(look) === JSON.stringify(loadOwnLook(id));
  // 대결에서 착장을 빼앗기면 산책 영도점에서 소품을 다 찾을 때까지 순정 · 꾸미기 잠금
  const bare = bareOf(id);
  if (bare)
    return (
      <main className={shellPlain}>
        <TopBar back="/shelf" title="꾸미기" />
        <section className={`${cardBase} items-center gap-3 bg-ivory text-center`}>
          <Mascot look={{ ...look, hat: null, hair: null, glasses: null, neck: null, outfit: null, hold: null }} className="idle idle-wait size-44" label="순정 상태 캐릭터" />
          <p className="text-lead font-bold">⚔ 대결에서 착장을 빼앗겼어요</p>
          {bare.items ? <LostList id={id} /> : <p className="text-body text-sub">앞으로 {bare.plays}판을 더 끝내면 다시 꾸밀 수 있어요. 그동안은 순정 상태예요.</p>}
        </section>
      </main>
    );

  return (
    <main className={shellPlain}>
      <TopBar back="/shelf" title="꾸미기" />
      <section className={`${cardBase} sticky top-0 z-10 flex-row items-center justify-center gap-6 bg-ivory`} aria-label="미리보기">
        <Mascot look={look} className="size-44" label="꾸민 캐릭터 미리보기" />
        <SpoonBadge state={grade} />
      </section>

      {LOOK_OPTIONS.map((o) => (
        <section key={o.key} role="group" aria-labelledby={`opt-${o.key}`} className={`${cardBase} gap-3`}>
          <h2 id={`opt-${o.key}`} className="label">
            {o.label}
          </h2>
          <div className={`grid gap-2 ${o.items.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {(o.items as [Look[keyof Look], string][]).map(([value, name]) => {
              const on = look[o.key] === value;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setLook({ ...look, [o.key]: value })}
                  className={choice(on)}
                >
                  {on && "✓ "}
                  {name}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <button
        type="button"
        className={primaryBtn}
        disabled={saved}
        onClick={() => {
          saveLook(id, look);
          router.push("/shelf");
        }}
      >
        {saved ? "✓ 저장된 모습" : "저장"}
      </button>
    </main>
  );
}
