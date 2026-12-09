import { teamCodeOk } from "@/lib/sync/team";
import { getVapid, notifyAll, pushReady, subscribe, unsubscribe } from "@/lib/push/server";

/**
 * 알림 API. 팀 저장과 같은 팀 코드(x-team-code)로만 쓴다.
 *  GET  → 알림을 쓸 수 있는지 + 공개 열쇠(공개돼도 되는 값)
 *  POST op=subscribe | unsubscribe | notify(팀 일정을 추가했을 때, 보낸 기기는 빼고 모두에게)
 */
const NO_STORE = { "Cache-Control": "no-store" };
const DEVICE = /^[a-z0-9]{8,40}$/;

export async function GET() {
  if (!pushReady()) return Response.json({ enabled: false }, { headers: NO_STORE });
  try {
    return Response.json({ enabled: true, publicKey: (await getVapid()).publicKey }, { headers: NO_STORE });
  } catch (e) {
    console.error("vapid", e);
    return Response.json({ enabled: false }, { headers: NO_STORE });
  }
}

const text = (x: unknown, max: number) => (typeof x === "string" ? x.slice(0, max) : "");

export async function POST(request: Request) {
  if (!pushReady()) return Response.json({ error: "알림이 아직 설정되지 않았어요" }, { status: 503, headers: NO_STORE });
  if (!teamCodeOk(request.headers.get("x-team-code"))) return Response.json({ error: "팀 코드가 맞지 않아요" }, { status: 401, headers: NO_STORE });
  let b: Record<string, unknown>;
  try {
    b = await request.json();
  } catch {
    return Response.json({ error: "잘못된 요청" }, { status: 400, headers: NO_STORE });
  }
  const device = typeof b.device === "string" && DEVICE.test(b.device) ? b.device : null;
  if (!device) return Response.json({ error: "기기 정보가 없어요" }, { status: 400, headers: NO_STORE });

  if (b.op === "subscribe") {
    const s = b.subscription as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
    if (typeof s?.endpoint !== "string" || !s.endpoint.startsWith("https://") || typeof s.keys?.p256dh !== "string" || typeof s.keys?.auth !== "string")
      return Response.json({ error: "알림 주소가 올바르지 않아요" }, { status: 400, headers: NO_STORE });
    await subscribe(device, { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } });
    return Response.json({ ok: true }, { headers: NO_STORE });
  }
  if (b.op === "unsubscribe") {
    await unsubscribe(device);
    return Response.json({ ok: true }, { headers: NO_STORE });
  }
  if (b.op === "notify") {
    const url = text(b.url, 200);
    const payload = { title: text(b.title, 80), body: text(b.body, 200), url: /^\/(?!\/)/.test(url) ? url : "/calendar", tag: text(b.tag, 60) || undefined };
    if (!payload.title) return Response.json({ error: "내용이 없어요" }, { status: 400, headers: NO_STORE });
    const sent = await notifyAll(device, payload, new URL(request.url).origin);
    return Response.json({ ok: true, sent }, { headers: NO_STORE });
  }
  return Response.json({ error: "알 수 없는 요청" }, { status: 400, headers: NO_STORE });
}
