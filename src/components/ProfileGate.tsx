"use client";

import Mascot from "@/components/shelf/Mascot";
import { loadLook, useShelfDb } from "@/lib/shelf/store";
import { setActiveProfile, useDb } from "@/lib/store";
import { useSyncState } from "@/lib/sync/client";
import ProfileForm from "./ProfileForm";
import TeamRestore from "./TeamRestore";
import { cardBase, chip } from "./ui";

/**
 * 스플래시 다음: 누가 커핑하나요? 한 기기를 팀이 번갈아 쓰니 시작할 때 사람을 고른다.
 * 프로필이 없으면 만들기만 보인다. 고르거나 만들면 닫히고 그 사람의 기록 화면이 보인다.
 */
export default function ProfileGate({ onDone }: { onDone: () => void }) {
  const db = useDb();
  useShelfDb(); // 팀 저장에서 캐릭터가 늦게 들어와도 바로 다시 그린다
  const sync = useSyncState();
  if (!db) return null;
  const none = db.profiles.length === 0;
  // 빈 기기는 서버에서 기록이 들어올 때까지 만들기를 잠깐 숨긴다 (같은 사람을 두 번 만들지 않게)
  const waiting = none && !!sync && !sync.off && !sync.last && !sync.error && !sync.needCode;

  return (
    <div className="gate-in fixed inset-0 z-40 overflow-y-auto bg-bg" role="dialog" aria-modal aria-labelledby="gate-title">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center gap-6 px-4 py-12">
        <header className="flex flex-col gap-2">
          <h1 id="gate-title" className="text-title font-bold">
            {waiting ? "팀 기록을 불러오는 중…" : none ? "프로필을 만들어 시작해요" : "누가 커핑하나요?"}
          </h1>
          <p className="text-body text-sub">
            {waiting ? "다른 기기에서 만든 프로필과 캐릭터를 가져오고 있어요." : none ? "답안지, 채점, 복기 노트가 이름별로 쌓여요." : "내 캐릭터를 눌러 시작해요. 한 기기를 팀이 번갈아 써도 돼요."}
          </p>
        </header>

        {!none && (
          <ul className="grid grid-cols-2 gap-2">
            {db.profiles.map((p) => {
              const active = p.id === db.activeProfileId;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProfile(p.id);
                      onDone();
                    }}
                    className={`${cardBase} w-full items-center gap-2 active:opacity-80 ${active ? "ring-2 ring-accent" : ""}`}
                  >
                    <span className="flex size-24 items-center justify-center rounded-full bg-ivory">
                      <Mascot look={loadLook(p.id)} className="size-24"/>
                    </span>
                    <span className="text-lead font-bold">{p.name}</span>
                    {active && <span className={`${chip} text-accent`}>지난번 사용</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {!waiting && (
          <section className={`${cardBase} gap-3`}>
            <h2 className="label">{none ? "이름" : "새 프로필"}</h2>
            <ProfileForm onDone={onDone} />
          </section>
        )}

        <section className={`${cardBase} gap-3`} aria-label="팀 기록">
          <TeamRestore />
        </section>
      </div>
    </div>
  );
}
