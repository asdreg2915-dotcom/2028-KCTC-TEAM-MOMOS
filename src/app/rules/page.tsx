import type { ReactNode } from "react";
import IconTile from "@/components/IconTile";
import { circled, panel, shell, topLabel } from "@/components/ui";
import { entries, fmtSec, KCTC_2027 } from "@/lib/rules";

export const metadata = { title: "규정집 · MOMOS 트라이앵귤레이션" };

/**
 * 규정집: 2026 WCTC 규정 한국어 번역본(비플)의 경기 관련 조항 + 2027 KCTC 기록 + 팀 연습 규칙.
 * 참가 자격·이의 제기 같은 운영 조항은 빼고 경기에 필요한 것만 추렸다.
 */
const SECTIONS = [
  { id: "format", name: "경기" },
  { id: "rounds", name: "라운드" },
  { id: "ranking", name: "순위" },
  { id: "stage", name: "무대 위 규칙" },
  { id: "spec", name: "커피·장비 규격" },
  { id: "pot", name: "컵의 경우의 수" },
  { id: "cut", name: "2027 컷라인" },
  { id: "team", name: "모모스 연습 규칙" },
];

/** 월간커피 [그림 2] 컵의 경우의 수: 맨 윗줄이 다른 컵, 아래 두 줄이 같은 컵 */
const POTS = [
  { pots: 2, note: "A×12, B×12", odd: "ABABABAB", pair: "BABABABA" },
  { pots: 3, note: "A×8, B×8, C×8", odd: "CBACABCC", pair: "AABBCCAB" },
  { pots: 4, note: "A×6, B×6, C×6, D×6", odd: "DBCDABAC", pair: "AABBCCDD" },
];

export default function RulesPage() {
  return (
    <main className={shell}>
      <div className="flex items-center justify-between">
        <IconTile icon="back" href="/" label="홈으로" />
        <span className={topLabel}>rulebook</span>
        <span className="size-12" />
      </div>

      <section className={`${panel} gap-4 bg-cream`}>
        <h1 className="text-head font-bold">rulebook</h1>
        <p className="font-mono text-cap">
          KCTC 2028 준비용. 공식 규정에서 경기에 필요한 조항만 추리고, 2027 대회 기록과 우리 팀 연습 방식을 붙였어요.
        </p>
        <nav className="flex flex-col">
          {SECTIONS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} className="flex min-h-11 items-center gap-3 border-b border-ink/15 text-body">
              <span>{circled(i + 1)}</span>
              <span className="flex-1">{s.name}</span>
              <span className="font-mono text-cap text-muted">→</span>
            </a>
          ))}
        </nav>
      </section>

      <Section n={1} id="format" title="Format" sub="세 잔 중 다른 한 잔 찾기">
        <dl className="flex flex-col">
          <Spec k="구성">트라이앵귤레이션 8세트. 한 세트 = 3잔, 그중 2잔은 같고 1잔이 다르다.</Spec>
          <Spec k="겨루는 것">미각·후각으로 다른 한 잔을 구별하는 능력. 품질·가공·산지를 맞히는 게 아니다.</Spec>
          <Spec k="같은 문제">8세트에 쓰는 커피는 모든 선수에게 같다. 세트를 놓는 순서는 선수마다 다르다.</Spec>
        </dl>
      </Section>

      <Section n={2} id="rounds" title="Rounds" sub="KCTC는 6세트 → 8세트">
        <dl className="flex flex-col">
          <Spec k="예선 · 본선">6세트 · 6분</Spec>
          <Spec k="준결선 · 결선">8세트 · 8분 (월드 대회와 같은 규격)</Spec>
          <Spec k="점수">라운드마다 새로 시작. 다음 라운드로 넘어가지 않는다.</Spec>
          <Spec k="순서">라운드마다 무작위 추첨.</Spec>
        </dl>
      </Section>

      <Section n={3} id="ranking" title="Ranking" sub="개수 → 시간 → 공동">
        <dl className="flex flex-col">
          <Spec k="1순위">맞힌 세트 수가 많은 선수.</Spec>
          <Spec k="2순위">개수가 같으면 더 짧은 시간에 끝낸 선수.</Spec>
          <Spec k="같으면">개수와 시간이 모두 같으면 같은 순위.</Spec>
          <Spec k="시간">공식 타임키퍼·헤드 저지가 잰 시간만 인정. 손 들고 &quot;타임&quot;을 또렷하게 외치는 것은 선수 책임.</Spec>
        </dl>
      </Section>

      <Section n={4} id="stage" title="On Stage" sub="실수하면 실격까지">
        <dl className="flex flex-col">
          <Spec k="시작 전">테이블에서 1m 이상 뒤에. 사회자 시작 신호 전에는 다가가지 않는다.</Spec>
          <Spec k="맛보기">한 세트에서 최소 2잔은 맛봐야 한다.</Spec>
          <Spec k="고르기">다른 컵을 선 너머 구분된 칸으로 밀어 원래 자리에서 완전히 벗어나게.</Spec>
          <Spec k="번복 불가">컵을 들어 올리면 최종 선택. 선을 넘은 컵은 다시 옮길 수 없다.</Spec>
          <Spec k="시간 알림">8분: 4·3·2·1분·30초 / 6분: 3·2·1분·30초. 언제든 남은 시간을 물어볼 수 있다.</Spec>
          <Spec k="끝내기">테이블에서 물러나 손을 들고 &quot;타임&quot;. 최대 8분(예선·본선 6분).</Spec>
          <Spec k="도구">스푼은 직접 준비. 스핏컵은 손에 들고, 테이블에는 물 용기만.</Spec>
          <Spec k="코칭">무대 위에서 지시·코칭을 받으면 실격.</Spec>
          <Spec k="도착">경기 30분 전 무대 구역에. 시작할 때 없으면 실격될 수 있다.</Spec>
        </dl>
      </Section>

      <Section n={5} id="spec" title="Coffee Spec" sub="대회 커피는 이렇게 준비된다">
        <dl className="flex flex-col">
          <Spec k="로스팅">대회일 14일 이내. 미디엄~라이트, 모두 같은 배전도·같은 분쇄.</Spec>
          <Spec k="추출">1.8L 드립 브루어 · 물 1L당 커피 60g · 92–96℃ · 4–6분</Spec>
          <Spec k="서빙 온도">완성 커피 80–85℃로 보관</Spec>
          <Spec k="컵">125–250ml 컵에 75–150ml</Spec>
          <Spec k="스테이션">가로 2.0m · 세로 0.8m · 높이 1.0m</Spec>
        </dl>
      </Section>

      <Section n={6} id="pot" title="Pot Combinations" sub="8세트 24잔을 원두(POT) 수로 나누면">
        <div className="flex flex-col gap-5">
          {POTS.map((p) => (
            <figure key={p.pots} className="flex flex-col gap-2">
              <figcaption className="flex justify-between font-mono text-cap">
                <span>POT {p.pots}개</span>
                <span className="text-muted">{p.note}</span>
              </figcaption>
              <PotGrid odd={p.odd} pair={p.pair} />
            </figure>
          ))}
        </div>
        <p className="text-body">
          윗줄이 다른 컵, 아래 두 줄이 같은 컵. 원두 수가 정해지면 원두마다 잔 수가 똑같이 나뉜 그림이에요. 채점 후 문제 원두를 POT A·B·C로 적어 두면 우리 테이블도 이렇게 맞아떨어졌는지 복기할 수 있어요.
        </p>
        <p className="font-mono text-cap text-muted">월간커피 「[그림 2] 컵의 경우의 수」 참고. 공식 규정 조항은 아니고, 실제 컵 위치는 세트 안에서 무작위.</p>
      </Section>

      <Section n={7} id="cut" title="KCTC 2027" sub="만점은 기본, 시간이 순위를 가른다">
        <CutTable />
        <p className="text-body">
          예선 만점자만 {count("prelim", 6)}명. 본선에서 준결선 막차는 5/6 · 3:10, 결선 4명은 모두 8/8 · 3:00 안이었어요. 답안지를 채점하면 이 표에 넣어 본 순위를 보여줘요.
        </p>
      </Section>

      <Section n={8} id="team" title="Team Momos" sub="우리 테이블에서는">
        <dl className="flex flex-col">
          <Spec k="배열">8열×3행(8세트) 또는 6열×3행(6세트)으로 깔고 여럿이 같은 테이블을 푼다. 대회와 달리 모두 같은 배치.</Spec>
          <Spec k="답안지">컵을 밀지 않고 폰 답안지에 표시. 누를 때마다 O → X → △ → 빈칸. O가 내 답, 세트마다 하나.</Spec>
          <Spec k="시간">시작을 누르면 6세트 6분, 8세트 8분 타이머. 알림은 대회와 같다. 다 고르면 &quot;타임&quot; = 제출.</Spec>
          <Spec k="채점">제출 후 다 같이 정답 컵을 짚으며 각자 그 컵을 눌러 채점.</Spec>
          <Spec k="복기">문제 원두(세션 전체 목록), 복기 노트를 적고 팀에 링크로 공유.</Spec>
        </dl>
      </Section>

      <p className="px-1 font-mono text-cap text-frame-muted">
        출처: 2026 월드 컵 테이스터스 챔피언십 규정 및 규칙 한국어 번역본(비플, 2026.8.28 배포) · 2027 KCTC 스코어 기록(예선·본선·준결선·결선) · 월간커피. 규정이 바뀌면 해당 연도 KCTC 선수 공지가 우선이에요.
      </p>
    </main>
  );
}

function Section({ n, id, title, sub, children }: { n: number; id: string; title: string; sub: string; children: ReactNode }) {
  return (
    <section id={id} className={`${panel} scroll-mt-3 gap-4 bg-paper`}>
      <header>
        <div className="flex items-baseline justify-between">
          <h2 className="text-title font-bold">{title}</h2>
          <span className="text-lead">{circled(n)}</span>
        </div>
        <div className="my-2 h-px w-6 bg-ink" />
        <p className="text-body">{sub}</p>
      </header>
      {children}
    </section>
  );
}

function Spec({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-line py-3 first:pt-0 last:border-0">
      <dt className="font-mono text-cap text-muted">{k}</dt>
      <dd className="text-body">{children}</dd>
    </div>
  );
}

function PotGrid({ odd, pair }: { odd: string; pair: string }) {
  const rows = [odd, pair, pair];
  return (
    <div className="grid grid-cols-8 gap-0.5 rounded-field bg-line p-0.5" aria-hidden>
      {rows.flatMap((row, r) =>
        [...row].map((c, i) => (
          <span
            key={`${r}-${i}`}
            className={`flex h-8 items-center justify-center font-mono text-cap ${r === 0 ? "bg-accent text-ink" : "bg-fog-in text-muted"}`}
          >
            {c}
          </span>
        )),
      )}
    </div>
  );
}

const count = (key: string, correct: number) =>
  entries(KCTC_2027.find((r) => r.key === key)!).filter((e) => e.correct === correct).length;

function CutTable() {
  return (
    <ol className="flex flex-col">
      {KCTC_2027.map((r) => {
        const list = entries(r);
        const top = list[0];
        const cut = r.advance ? list[r.advance - 1] : null;
        return (
          <li key={r.key} className="flex items-start justify-between gap-3 border-b border-line py-3 tabular-nums first:pt-0">
            <span className="text-body font-bold">
              {r.name}
              <span className="block font-mono text-cap font-normal text-muted">
                {r.sets}세트 · {list.length}명
              </span>
            </span>
            <span className="text-right font-mono text-cap">
              1위 {top.correct}/{r.sets} · {fmtSec(top.sec)}
              <span className="block text-muted">
                {cut ? `${r.next} 컷 ${cut.correct}/${r.sets} · ${fmtSec(cut.sec)} (${r.advance}위)` : "우승 기록"}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
