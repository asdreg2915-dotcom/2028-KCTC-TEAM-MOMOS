import { del, get, list, put } from "@vercel/blob";
import { generateVAPIDKeys, sendNotification, WebPushError } from "web-push";

/**
 * 웹 푸시 (서버 전용). 팀 저장과 같은 비공개 Blob 에 둔다:
 *  - momos-sync/push/vapid.json  알림 서명 열쇠. 처음 한 번 만들어 저장 (환경변수 필요 없음)
 *  - momos-sync/push/subs/<기기>.json  기기마다 받는 주소
 */
const DIR = "momos-sync/push/";
type Vapid = { publicKey: string; privateKey: string };
type Sub = { device: string; subscription: { endpoint: string; keys: { p256dh: string; auth: string } }; at: number };

export const pushReady = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

async function readJson<T>(pathname: string): Promise<T | null> {
  const file = await get(pathname, { access: "private" }).catch(() => null);
  return file?.stream ? (JSON.parse(await new Response(file.stream).text()) as T) : null;
}

const save = (pathname: string, data: unknown, overwrite = true) =>
  put(pathname, JSON.stringify(data), { access: "private", allowOverwrite: overwrite, addRandomSuffix: false, contentType: "application/json" });

let vapid: Vapid | null = null;
export async function getVapid(): Promise<Vapid> {
  if (vapid) return vapid;
  vapid = await readJson<Vapid>(`${DIR}vapid.json`);
  if (vapid) return vapid;
  const fresh = generateVAPIDKeys();
  try {
    // 덮어쓰지 않는다: 동시에 두 번 만들면 먼저 저장된 열쇠를 쓴다
    await save(`${DIR}vapid.json`, fresh, false);
    vapid = fresh;
  } catch {
    vapid = await readJson<Vapid>(`${DIR}vapid.json`);
  }
  if (!vapid) throw new Error("vapid");
  return vapid;
}

export const subscribe = (device: string, subscription: Sub["subscription"]) => save(`${DIR}subs/${device}.json`, { device, subscription, at: Date.now() });

export async function unsubscribe(device: string) {
  const { blobs } = await list({ prefix: `${DIR}subs/${device}.json` });
  if (blobs.length) await del(blobs.map((b) => b.url));
}

export interface Payload {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

/** 보낸 기기는 빼고 모두에게 (only 를 주면 그 기기에만 = 시험 알림). 더 이상 없는 주소(404 · 410)는 지운다. 보낸 수를 돌려준다 */
export async function notifyAll(from: string, payload: Payload, origin: string, only = false): Promise<number> {
  const keys = await getVapid();
  const { blobs } = await list({ prefix: only ? `${DIR}subs/${from}.json` : `${DIR}subs/` });
  const subs = (await Promise.all(blobs.map((b) => readJson<Sub>(b.pathname)))).filter((s): s is Sub => !!s && (only ? s.device === from : s.device !== from));
  let sent = 0;
  await Promise.all(
    subs.map(async (s) => {
      try {
        await sendNotification(s.subscription, JSON.stringify(payload), {
          vapidDetails: { subject: origin, publicKey: keys.publicKey, privateKey: keys.privateKey },
          TTL: 24 * 3600,
          urgency: "high",
        });
        sent += 1;
      } catch (e) {
        if (e instanceof WebPushError && (e.statusCode === 404 || e.statusCode === 410)) await unsubscribe(s.device).catch(() => {});
        else console.error("push failed", e);
      }
    }),
  );
  return sent;
}
