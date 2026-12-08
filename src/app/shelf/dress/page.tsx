"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Mascot from "@/components/shelf/Mascot";
import { SpoonBadge } from "@/components/shelf/Spoon";
import TopBar from "@/components/TopBar";
import { cardBase, choice, primaryBtn, shellPlain } from "@/components/ui";
import { loadLook, saveLook, scopeOf, useShelfDb, type Look } from "@/lib/shelf/store";
import { activeProfile, useDb } from "@/lib/store";

/** 캐릭터 꾸미기: 고르는 즉시 미리보기, 저장하면 이 프로필에 남는다 */
const OPTIONS: { key: keyof Look; label: string; items: [Look[keyof Look], string][] }[] = [
  { key: "body", label: "원두 색", items: [["latte", "라테"], ["mocha", "모카"], ["cream", "크림"]] },
  { key: "beret", label: "작은 베레모", items: [[null, "없음"], ["oat", "오트"], ["berry", "베리"]] },
  { key: "ribbon", label: "리본", items: [[null, "없음"], ["coral", "코랄"], ["mint", "민트"]] },
  { key: "glasses", label: "안경", items: [[null, "없음"], ["round", "동그란"], ["square", "네모난"]] },
  { key: "apron", label: "앞치마", items: [[null, "없음"], ["denim", "데님"], ["linen", "리넨"]] },
];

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
  const [look, setLook] = useState<Look>(() => loadLook(id));
  const saved = JSON.stringify(look) === JSON.stringify(loadLook(id));

  return (
    <main className={shellPlain}>
      <TopBar back="/shelf" title="꾸미기" />
      <section className={`${cardBase} sticky top-0 z-10 flex-row items-center justify-center gap-6 bg-ivory`} aria-label="미리보기">
        <Mascot look={look} className="size-44" label="꾸민 캐릭터 미리보기" />
        <SpoonBadge state={grade} />
      </section>

      {OPTIONS.map((o) => (
        <section key={o.key} role="group" aria-labelledby={`opt-${o.key}`} className={`${cardBase} gap-3`}>
          <h2 id={`opt-${o.key}`} className="label">
            {o.label}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {o.items.map(([value, name]) => {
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
