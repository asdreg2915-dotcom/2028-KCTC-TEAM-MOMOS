import Mascot from "@/components/shelf/Mascot";
import type { Look } from "@/lib/shelf/look.ts";
import type { Pace } from "@/lib/walk/places";

/** 거리뷰 위를 걷는 내 캐릭터: 멈춤 = 천천히 들썩, 걷기 = 뒤뚱뒤뚱, 달리기 = 빠르게 통통 + 앞으로 기울임 */
export default function Walker({ look, pace, name }: { look: Look; pace: Pace; name: string }) {
  const motion = pace === "run" ? "walk-run" : pace === "walk" ? "walk-step" : "idle-wait";
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-12 flex flex-col items-center" aria-hidden>
      <div className={`idle ${motion} relative z-10`}>
        <Mascot look={look} className="size-36" label={`${name}의 캐릭터`} />
      </div>
      <div className={`idle-shadow ${motion} -mt-4 h-4 w-24 rounded-full bg-text/25`} />
    </div>
  );
}
