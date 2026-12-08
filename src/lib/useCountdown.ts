"use client";

import { useEffect, useRef, useState } from "react";
import { callText, limitMs, timeCalls } from "./rules";
import { submitSession } from "./store";
import type { Session } from "./types";

/**
 * 카운트다운: 시작 시각은 저장돼 있어서 새로고침해도 이어진다.
 * 대회 타임키퍼처럼 남은 시간을 알리고(화면 + 진동 + 음성), 0이 되면 제한 시간으로 자동 제출.
 */
export function useCountdown(session: Session | undefined, sound: boolean) {
  const running = !!session && session.status === "answering" && session.submittedAt === null && !session.untimed && session.startedAt !== null;
  const limit = session ? limitMs(session.setCount) : 0;
  const [now, setNow] = useState(0);
  const [call, setCall] = useState("");
  const fired = useRef<Set<number> | null>(null);

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 200);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [running]);

  // 풀이 중에는 화면이 꺼지지 않게
  useEffect(() => {
    if (!running || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    navigator.wakeLock.request("screen").then((l) => (lock = l), () => {});
    return () => {
      lock?.release().catch(() => {});
    };
  }, [running]);

  const remaining = running && now ? Math.max(0, limit - (now - session!.startedAt!)) : limit;

  useEffect(() => {
    if (!running || !now || !session) return;
    const left = Math.ceil(remaining / 1000);
    const calls = timeCalls(session.setCount);
    // 처음 그릴 때 이미 지난 알림은 다시 울리지 않는다 (새로고침)
    if (!fired.current) fired.current = new Set(calls.filter((c) => left < c));
    if (remaining <= 0) {
      announce("타임 종료", sound);
      submitSession(session.id, limit);
      return;
    }
    const due = calls.find((c) => left <= c && !fired.current!.has(c));
    if (due === undefined) return;
    fired.current.add(due);
    const text = callText(due);
    announce(text, sound);
    const show = setTimeout(() => setCall(text), 0);
    return () => clearTimeout(show);
  }, [running, now, remaining, session, limit, sound]);

  // 알림 글자는 4초 뒤 사라진다 (매 틱마다 다시 걸리지 않게 따로 둔다)
  useEffect(() => {
    if (!call) return;
    const hide = setTimeout(() => setCall(""), 4000);
    return () => clearTimeout(hide);
  }, [call]);

  /** 시작 버튼을 누를 때 음성을 깨워 둔다 (iOS는 사용자 동작 안에서만 소리가 난다) */
  const unlock = () => {
    if (sound && "speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
  };

  return { remaining, call, unlock };
}

function announce(text: string, sound: boolean) {
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(300);
  if (!sound || !("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ko-KR";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
