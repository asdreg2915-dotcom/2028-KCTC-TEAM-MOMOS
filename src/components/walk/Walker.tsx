import Mascot from "@/components/shelf/Mascot";
import type { Look } from "@/lib/shelf/look.ts";
import type { Pace } from "@/lib/walk/places";

/**
 * 거리 안으로 걸어 들어가는 내 캐릭터(뒷모습, 3인칭 시점).
 * 멈춤 = 천천히 들썩, 걷기 = 뒤뚱뒤뚱, 달리기 = 빠르게 통통. lean = 몸을 돌릴 때 그쪽으로 기울기(도)
 */
export default function Walker({ look, pace, lean }: { look: Look; pace: Pace; lean: number }) {
  const motion = pace === "run" ? "walk-run" : pace === "walk" ? "walk-step" : "idle-wait";
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center" aria-hidden>
      <div className="relative z-10 transition-transform duration-500 ease-out" style={{ transform: `rotate(${lean}deg)` }}>
        <div className={`idle ${motion}`}>
          <Mascot look={look} back className="size-40" />
        </div>
      </div>
      <div className={`idle-shadow ${motion} -mt-5 h-5 w-28 rounded-full bg-text/30`} />
    </div>
  );
}
