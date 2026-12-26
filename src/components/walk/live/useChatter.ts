"use client";

import { type RefObject, useEffect, useState } from "react";
import { DUO, nextDuo, nextSolo, readMs, SOLO } from "@/lib/walk/babble";
import type { Talk, Walker } from "@/lib/walk/live";
import { useWalkers } from "./useWalkers";

export type Cup = "none" | "cup" | "empty";
let lastSolo = -1;
let lastDuo = -1;

/**
 * 산책의 말 전부: 같은 동네 팀원(others) + 벤치에 앉으면 저절로 나오는 혼잣말(say) + 내가 건 수다(talk).
 * 수다는 대본을 하나 골라 저절로 흘러감(고를 것 없음, 할 때마다 다른 대본). picked = 한 번 누른 팀원(한 번 더 누르면 수다)
 */
export function useChatter(place: string, pub: RefObject<Walker | null>, sit: boolean, cup: Cup) {
  const { others, spots } = useWalkers(place, pub);
  const [say, setSay] = useState<number | null>(null);
  const [rawTalk, setTalk] = useState<Talk | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const meId = pub.current?.id;
  // 상대가 나가면 수다도 끝
  const talk = rawTalk && others.some((o) => o.id === rawTalk.to) ? rawTalk : null;
  const busy = !!talk || others.some((o) => o.talk?.to === meId);
  const alone = sit && !busy;
  useEffect(() => {
    if (!alone) return;
    let id: ReturnType<typeof setTimeout>;
    const speak = () => {
      lastSolo = nextSolo(cup, lastSolo);
      setSay(lastSolo);
      id = setTimeout(rest, readMs(SOLO[lastSolo].t) + 1500);
    };
    const rest = () => {
      setSay(null);
      id = setTimeout(speak, 2500 + Math.random() * 3500);
    };
    id = setTimeout(speak, 1800);
    return () => {
      clearTimeout(id);
      setSay(null);
    };
  }, [alone, cup]);
  useEffect(() => {
    if (!picked) return;
    const id = setTimeout(() => setPicked(null), 5000);
    return () => clearTimeout(id);
  }, [picked]);
  return {
    others,
    spots,
    say: alone ? say : null,
    talk,
    picked,
    setPicked,
    start(to: string) {
      lastDuo = nextDuo(lastDuo);
      setPicked(null);
      setTalk({ to, script: lastDuo, n: 0 });
    },
    next: () => setTalk((t) => (t && t.n + 1 < DUO[t.script].length ? { ...t, n: t.n + 1 } : null)),
    end: () => setTalk(null),
  };
}
