"use client";

import Segmented from "@/components/Segmented";
import { choice, field } from "@/components/ui";
import { KINDS, type Look } from "@/lib/poster/draw";
import { type Format, THEMES } from "@/lib/poster/kit";
import { SCENES } from "@/lib/poster/scenes";

export interface Options extends Look {
  theme: string;
  format: Format;
  caption: string;
}

/** 공유 이미지 고르기: 사진 → 캐릭터 자리 → 배경 → 색 → 비율 → 한마디 */
export default function StudioOptions({ o, set, many }: { o: Options; set: (o: Partial<Options>) => void; many: boolean }) {
  const kind = KINDS.find((k) => k.id === o.kind)!;
  const pick = (label: string, items: { id: string; name: string }[], value: string, onPick: (id: string) => void, note?: string) => (
    <fieldset className="flex flex-col gap-2">
      <legend className="label mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <button key={it.id} type="button" aria-pressed={value === it.id} onClick={() => onPick(it.id)} className={choice(value === it.id)}>
            {it.name}
          </button>
        ))}
      </div>
      {note && <p className="text-cap text-sub">{note}</p>}
    </fieldset>
  );

  return (
    <>
      {pick(
        "사진",
        KINDS.filter((k) => !k.group || many),
        o.kind,
        (id) => {
          const k = KINDS.find((x) => x.id === id)!;
          set({ kind: k.id, pose: k.poses?.[0].id ?? "" });
        },
        many ? undefined : "같은 방에서 채점까지 끝낸 사람이 둘 이상이면 단체 사진도 고를 수 있어요.",
      )}
      {kind.poses && pick(o.kind === "group" ? "모이는 모습" : "캐릭터 자리", kind.poses, o.pose, (pose) => set({ pose }))}
      {pick("배경", SCENES, o.scene, (scene) => set({ scene: scene as Options["scene"] }), o.scene === "night" ? "밤하늘은 색이 정해져 있어요." : undefined)}
      <fieldset className="flex flex-col gap-2">
        <legend className="label mb-2">색</legend>
        <div className="flex flex-wrap gap-2">
          {THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={o.theme === t.id} aria-label={t.name} onClick={() => set({ theme: t.id })} className={`flex size-12 items-center justify-center rounded-full ${o.theme === t.id ? "ring-2 ring-accent" : ""}`}>
              <span className="size-9 rounded-full border border-line" style={{ background: `var(--${t.bg})` }} aria-hidden />
            </button>
          ))}
        </div>
        <p className="text-cap text-sub">{THEMES.find((t) => t.id === o.theme)?.name}</p>
      </fieldset>
      <Segmented label="비율" items={[{ key: "story" as Format, label: "스토리 9:16" }, { key: "feed" as Format, label: "피드 4:5" }]} value={o.format} onChange={(format) => set({ format })} />
      <label className="flex flex-col gap-2">
        <span className="label">한마디 (선택)</span>
        <input className={field} value={o.caption} maxLength={40} onChange={(e) => set({ caption: e.target.value })} placeholder="예: 오늘은 8세트 만점!" />
      </label>
    </>
  );
}
