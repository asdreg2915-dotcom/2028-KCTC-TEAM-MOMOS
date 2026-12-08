import { clock, timeCalls } from "@/lib/rules";
import type { SetCount } from "@/lib/types";
import Icon from "./Icon";
import { textBtn, TYPE } from "./ui";

/** 시작 전 화면: 제한 시간 · 알림 안내 · 둥근 시작 버튼 */
export function ReadyScreen({ n, limit, sound, onSound, onStart, onSkip }: { n: SetCount; limit: number; sound: boolean; onSound: (v: boolean) => void; onStart: () => void; onSkip: () => void }) {
  const type = TYPE[n];
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6 py-6 text-center" aria-label="시작">
      <p className={`text-cap font-bold ${type.text}`}>
        {type.name} 규격 · {n}세트 {n * 3}잔
      </p>
      <p className="num-x text-clock landscape:text-hero" aria-label={`제한 시간 ${n}분`}>
        {clock(limit)}
      </p>
      <p className="text-body text-sub">
        시간 알림 {timeCalls(n).map((c) => (c >= 60 ? `${c / 60}분` : `${c}초`)).join(" · ")} 전
        <br />
        제출이 곧 &quot;타임&quot;. 그 순간 시간이 멈추고 기록돼요.
      </p>
      <button type="button" onClick={onStart} className="flex size-36 items-center justify-center rounded-full bg-accent text-title font-bold text-on-accent active:scale-95">
        시작
      </button>
      <div className="flex items-center gap-2">
        <SoundToggle on={sound} onChange={onSound} />
        <button type="button" onClick={onSkip} className={`${textBtn} px-2 text-sub`}>
          타이머 없이 기록
        </button>
      </div>
    </section>
  );
}

/** 풀이 중 위에 붙는 남은 시간. 가로 화면에서는 작게 */
export function RunningClock({ n, limit, remaining, call, sound, onSound }: { n: SetCount; limit: number; remaining: number; call: string; sound: boolean; onSound: (v: boolean) => void }) {
  const shown = clock(remaining + 999);
  return (
    <section className="sticky top-[max(env(safe-area-inset-top),0px)] z-10 -mx-4 flex flex-col gap-2 bg-bg px-4 pb-3 pt-2" aria-label="타이머">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <span className={`text-cap font-bold ${TYPE[n].text}`}>남은 시간 · {n}세트</span>
        <span className="flex-1 text-center text-body font-bold text-accent" role="alert">
          {call}
        </span>
        <SoundToggle on={sound} onChange={onSound} />
      </div>
      <p className="num-x text-center text-clock landscape:text-stat" role="timer" aria-label={`남은 시간 ${shown}`}>
        {shown}
      </p>
      <div className="h-1 overflow-hidden rounded-full bg-raised" aria-hidden>
        <div className="h-full rounded-full bg-accent" style={{ width: `${(remaining / limit) * 100}%` }} />
      </div>
    </section>
  );
}

export function SoundToggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      aria-label={on ? "음성 알림 켜짐" : "음성 알림 꺼짐"}
      className={`${textBtn} rounded-full bg-raised ${on ? "text-text" : "text-sub"}`}
    >
      <Icon name={on ? "sound" : "mute"} className="size-5" />
    </button>
  );
}
