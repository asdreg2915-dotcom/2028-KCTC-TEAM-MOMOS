"use client";

import { syncIdentity } from "../sync/client";

/**
 * 알림 받기 (기기마다). 팀 저장을 켠 기기만 쓸 수 있다 — 서버가 같은 팀 코드로 받는 주소를 보관한다.
 * 아이폰은 Safari '홈 화면에 추가'로 연 앱에서만 알림을 받을 수 있다 (iOS 16.4+).
 */
export type PushStatus = "unsupported" | "ios-install" | "off" | "denied" | "on";

export function pushSupport(): "ok" | "unsupported" | "ios-install" {
  if (typeof window === "undefined") return "unsupported";
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (ios && !standalone) return "ios-install";
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window ? "ok" : "unsupported";
}

const register = () => navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });

export async function pushStatus(): Promise<PushStatus> {
  const s = pushSupport();
  if (s !== "ok") return s;
  if (Notification.permission === "denied") return "denied";
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription()) ? "on" : "off";
}

function key(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function call(body: object) {
  const { team, device } = syncIdentity();
  if (!team) throw new Error("팀 저장을 먼저 켜 주세요");
  const res = await fetch("/api/push", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-team-code": team },
    body: JSON.stringify({ device, ...body }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error ?? `알림 요청 실패 (${res.status})`);
  return out;
}

/** 권한 묻기 → 서비스 워커 → 받는 주소 만들기 → 서버에 보관 */
export async function enablePush(): Promise<PushStatus> {
  if ((await Notification.requestPermission()) !== "granted") return "denied";
  const info = await fetch("/api/push", { cache: "no-store" }).then((r) => r.json());
  if (!info.enabled) throw new Error("서버 알림이 아직 설정되지 않았어요");
  const reg = await register();
  await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(info.publicKey) }));
  await call({ op: "subscribe", subscription: sub.toJSON() });
  return "on";
}

export async function disablePush(): Promise<PushStatus> {
  const reg = await navigator.serviceWorker.getRegistration("/");
  await (await reg?.pushManager.getSubscription())?.unsubscribe();
  await call({ op: "unsubscribe" }).catch(() => {});
  return "off";
}

/** 팀 일정을 만들면 다른 팀원 기기에 '참석할 수 있나요?' 알림. 실패해도 일정 저장에는 영향 없음 */
export async function announcePlan(p: { id: string; date: string; time: string; title: string }, author: string) {
  if (!syncIdentity().team) return;
  const [, m, d] = p.date.split("-").map(Number);
  await call({
    op: "notify",
    title: `새 팀 일정 · ${p.title}`,
    body: `${m}월 ${d}일${p.time ? ` ${p.time}` : ""} · ${author}님이 추가했어요. 참석할 수 있나요?`,
    url: `/calendar?d=${p.date}`,
    tag: `plan-${p.id}`,
  }).catch(() => {});
}
