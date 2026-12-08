import type { Session } from "./types";
import { score } from "./score";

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
    parsed.session.sets = parsed.session.sets.map((set) =>
      set.marks
        ? set
        : { ...set, marks: [0, 1, 2].map((i) => (set.pick === i ? "o" : null)) as typeof set.marks },
    );
    return parsed;
  } catch {
    return null;
  }
}


/** 메신저에 붙여넣을 요약 텍스트 */
export function shareText({ author, session }: SharedPayload) {
  const s = score(session);
  const lines = [
    `[${session.title || "트라이앵귤레이션"}] ${session.date} · ${author}`,
    `점수 ${s.correct}/${s.total}`,
    "",
    ...session.sets.map((set, i) => {
      const mark = set.answer === null ? "－" : set.pick === set.answer ? "O" : "X";
      const beans =
        set.oddBean || set.baseBean
          ? ` · ${set.oddBean || "?"} / ${set.baseBean || "?"}`
          : "";
      return `${i + 1}세트 ${mark}${beans}`;
    }),
  ];
  if (session.note.trim()) lines.push("", "복기 노트", session.note.trim());
  return lines.join("\n");
}
