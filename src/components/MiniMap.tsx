import type { Session } from "@/lib/types";

/**
 * 답안지 미니맵: 러닝 피드에서 지도가 있던 자리. 세트마다 한 열, 3잔.
 * 고른 컵만 칠한다: 맞힘 ok · 틀림 bad · 채점 전 accent. 놓친 정답 위치는 ok 테두리.
 * 색만으로 읽지 않도록 카드에는 점수와 세트 띠가 함께 있다.
 */
export default function MiniMap({ session }: { session: Session }) {
  return (
    <div className="flex gap-1 rounded-btn bg-raised p-3" aria-hidden>
      {session.sets.map((set, i) => (
        <div key={i} className="flex flex-1 flex-col gap-1">
          {[0, 1, 2].map((cup) => {
            const picked = set.pick === cup;
            const graded = set.answer !== null;
            const cls = picked
              ? !graded
                ? "bg-accent"
                : set.answer === cup
                  ? "bg-ok"
                  : "bg-bad"
              : graded && set.answer === cup
                ? "border-2 border-ok"
                : "bg-line";
            return <span key={cup} className={`h-3 rounded-full ${cls}`} />;
          })}
        </div>
      ))}
    </div>
  );
}
