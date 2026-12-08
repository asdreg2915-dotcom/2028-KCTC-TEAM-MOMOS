import type { Session } from "./types";
import { clock } from "./rules";
import { score } from "./score";
import { normalizeSession } from "./store";

export interface SharedPayload {
  author: string;
  session: Session;
}

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(data: string) {
  const b64 = data.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeShare(payload: SharedPayload) {
  return toBase64Url(JSON.stringify(payload));
}

export function decodeShare(data: string): SharedPayload | null {
  try {
    const parsed = JSON.parse(fromBase64Url(data)) as SharedPayload;
    if (!parsed?.session?.sets) return null;
    return { ...parsed, session: normalizeSession(parsed.session) };
  } catch {
    return null;
  }
}

/** 메신저에 붙여넣을 요약 텍스트 */
export function shareText({ author, session }: SharedPayload) {
  const s = score(session);
  const lines = [
    `[${session.title || "트라이앵귤레이션"}] ${session.date} · ${author}`,
    `점수 ${s.correct}/${s.total}${session.timeMs !== null ? ` · ${clock(session.timeMs)}` : ""}`,
    session.sets
      .map((set) => (set.answer === null ? "－" : set.pick === set.answer ? "O" : "X"))
      .join(" "),
  ];
  if (session.beans.length) {
    lines.push("", `문제 원두 ${session.beans.length}종`, ...session.beans.map((b) => `- ${b}`));
  }
  if (session.note.trim()) lines.push("", "복기 노트", session.note.trim());
  return lines.join("\n");
}
