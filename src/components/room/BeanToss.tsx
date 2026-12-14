"use client";

import { type RefObject, useEffect, useRef } from "react";
import type { Toss } from "@/lib/types";

/**
 * 대기실 위를 나는 콩알: 이 방에 새로 들어온 던지기(이 기기에서 아직 안 본 것)마다 던진 사람 칸 → 받는 사람 칸으로 포물선을 그리며 날아감.
 * 맞으면 onHit(받는 사람) — 칸에서 캐릭터가 휘청. 처음 열 때 이미 있던 것은 다시 날리지 않음(새로고침에 되풀이 X)
 */
export default function BeanToss({ box, tosses, onHit }: { box: RefObject<HTMLElement | null>; tosses: Toss[]; onHit: (toId: string) => void }) {
  const seen = useRef<Set<string> | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const hit = useRef(onHit);
  useEffect(() => {
    hit.current = onHit;
  });
  useEffect(() => {
    if (!seen.current) {
      // 처음 그릴 때: 10초 안 것만 날리고 나머지는 본 것으로
      seen.current = new Set(tosses.filter((t) => Date.now() - t.at > 10_000).map((t) => t.id));
    }
    const root = box.current;
    const host = layer.current;
    if (!root || !host) return;
    for (const t of tosses) {
      if (seen.current.has(t.id)) continue;
      seen.current.add(t.id);
      const cell = (id: string) => root.querySelector<HTMLElement>(`[data-pid="${id}"]`)?.getBoundingClientRect();
      const [a, b, o] = [cell(t.fromId), cell(t.toId), host.getBoundingClientRect()];
      if (!b) continue;
      const from = a ? [a.left + a.width / 2 - o.left, a.top + a.height * 0.45 - o.top] : [b.left + b.width / 2 - o.left, -20];
      const to = [b.left + b.width / 2 - o.left, b.top + b.height * 0.35 - o.top];
      const el = document.createElement("span");
      el.className = "pointer-events-none absolute top-0 left-0 size-7";
      el.innerHTML = host.dataset.bean ?? "";
      host.appendChild(el);
      const peak = Math.min(from[1], to[1]) - 70;
      const at = (x: number, y: number, r: number, s = 1) => ({ transform: `translate(${x - 14}px, ${y - 14}px) rotate(${r}deg) scale(${s})` });
      const fly = el.animate(
        [at(from[0], from[1], 0, 0.6), at((from[0] + to[0]) / 2, peak, 360, 1.15), at(to[0], to[1], 720, 1)],
        { duration: 650, easing: "cubic-bezier(0.3, 0.6, 0.6, 1)" },
      );
      fly.onfinish = () => {
        hit.current(t.toId);
        // 맞고 튕겨서 바닥으로 톡
        const drop = el.animate([at(to[0], to[1], 720), at(to[0] + 18, to[1] - 24, 800), at(to[0] + 26, to[1] + 46, 900, 0.9)], { duration: 450, easing: "ease-in" });
        drop.onfinish = () => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 500, fill: "forwards" }).finished.then(() => el.remove());
      };
    }
  }, [tosses, box]);
  return <div ref={layer} className="pointer-events-none absolute inset-0 z-20 overflow-visible" data-bean={BEAN_SVG} aria-hidden />;
}

/** 날리는 콩알은 DOM 으로 바로 만들어서(프레임마다 React 를 안 거침) 같은 그림을 문자열로 */
const BEAN_SVG =
  '<svg viewBox="0 0 24 24" width="28" height="28"><ellipse cx="12" cy="12" rx="8" ry="10.5" transform="rotate(28 12 12)" fill="var(--roast-medium)" stroke="var(--pen)" stroke-width="1.4"/><path d="M8.6 4.8q5.6 6.4 6.8 14.4" fill="none" stroke="var(--roast-dark)" stroke-width="1.8" stroke-linecap="round"/></svg>';
