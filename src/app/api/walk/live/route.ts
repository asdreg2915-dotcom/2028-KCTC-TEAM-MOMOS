import { denied } from "@/lib/sync/team";
import { Crowded, validWalker } from "@/lib/walk/live.ts";
import { WALK_PLACES } from "@/lib/walk/places";

/**
 * 산책 동시 접속: 내 자리를 보내면 같은 장소에 있는 사람들을 돌려줌. 저장하지 않고 메모리에만 둠(6초 소식이 없으면 사라짐).
 * 서버 인스턴스가 갈리면 서로 안 보일 수 있음(산책이라 그대로 둠)
 */
const crowd = new Crowded();
const noStore = { headers: { "Cache-Control": "no-store" } };

export async function POST(request: Request) {
  const no = denied(request);
  if (no) return no;
  const body = ((await request.json().catch(() => null)) ?? {}) as { place?: unknown; me?: unknown; bye?: unknown };
  if (typeof body.bye === "string") {
    crowd.leave(body.bye);
    return Response.json({ others: [] }, noStore);
  }
  const place = WALK_PLACES.find((p) => p.id === body.place)?.id;
  const me = validWalker(body.me);
  if (!place || !me) return Response.json({ error: "자리 정보가 이상해요" }, { status: 400, ...noStore });
  return Response.json({ others: crowd.put(place, me, Date.now()) }, noStore);
}
