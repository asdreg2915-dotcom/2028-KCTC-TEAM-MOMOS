import type { Extra, SessionFact } from "./types.ts";

/**
 * 목표 11~50번째: 훈련량 · 실력 · 시간 · 습관 · 엉뚱한 것. 판정은 Extra(기록 요약)만 본다.
 * 컵 그림은 art(몸통 · 손잡이 · 무늬 · 색 조합)로 CupMaker 가 그린다 — 40개 모두 조합이 다르다.
 */
export type Shape = "mug" | "barrel" | "flare" | "bowl" | "tall" | "cone" | "goblet" | "demi";
export type Handle = "ring" | "d" | "square" | "ear" | "double" | "none";
export type Pattern =
  | "dots" | "stripes" | "vstripes" | "band" | "zigzag" | "wave" | "hearts" | "stars" | "checks" | "drips"
  | "leaves" | "moon" | "bolt" | "clover" | "speckle" | "grid" | "diamond" | "bubbles" | "flowers" | "rain" | "plain";
export interface CupArt {
  shape: Shape;
  handle: Handle;
  pattern: Pattern;
  /** 그림 색 토큰 이름 (globals.css 의 --이름) */
  body: string;
  ink: string;
  saucer?: boolean;
  /** 몸통에 새기는 짧은 글자 (예: 4:44) */
  mark?: string;
}

export type Category = "참석" | "훈련" | "실력" | "시간" | "습관" | "엉뚱";

/** 기록 요약 → 목표에 쓰는 숫자들 (한 번만 계산) */
export interface MoreStats {
  sheets: number; eight: number; untimed: number; maxPerDay: number;
  correct: number; perfects: number; perfectEight: number; comeback: number; bestRun: number; lucky7: number; zero: number;
  speedEight: number; speedSix: number; buzzer: number; fullTime: number; speedPerfect: number; t444: number;
  dayStreak: number; weekend: number; monday: number; early: number; night: number;
  notes: number; longestNote: number; beans: number;
  triangles: number; xs: number; os: number; sameSpot: number; zigzag: number; christmas: number; fri13: number;
  filled: number; dark: number; placed: number; teamPlans: number; rsvpYes: number;
}

const graded = (s: SessionFact) => s.answers.filter((a) => a !== null).length;
const correctOf = (s: SessionFact) => s.answers.filter((a, i) => a !== null && a === s.picks[i]).length;
const full = (s: SessionFact) => s.setCount >= 6 && graded(s) === s.setCount;
const perfect = (s: SessionFact) => full(s) && correctOf(s) === s.setCount;
const timed = (s: SessionFact) => !s.untimed && s.timeMs !== null;
const dayNum = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 86_400_000;
const weekday = (d: string) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10))).getUTCDay();

export function moreStats(x: Extra | undefined): MoreStats {
  const ss = [...(x?.sessions ?? [])].sort((a, b) => a.submittedAt - b.submittedAt);
  const perDay = new Map<string, number>();
  for (const s of ss) perDay.set(s.date, (perDay.get(s.date) ?? 0) + 1);
  const days = [...perDay.keys()].map(dayNum).sort((a, b) => a - b);
  let dayStreak = 0;
  days.reduce((run, d, i) => {
    const r = i > 0 && d - days[i - 1] === 1 ? run + 1 : 1;
    dayStreak = Math.max(dayStreak, r);
    return r;
  }, 0);
  // 시간 순으로 이어 맞힌 세트 수 (채점 안 된 세트는 건너뜀)
  let run = 0;
  let bestRun = 0;
  for (const s of ss)
    s.answers.forEach((a, i) => {
      if (a === null) return;
      run = a === s.picks[i] ? run + 1 : 0;
      bestRun = Math.max(bestRun, run);
    });
  const fulls = ss.filter(full);
  let comeback = 0;
  fulls.forEach((s, i) => i > 0 && (comeback = Math.max(comeback, correctOf(s) - correctOf(fulls[i - 1]))));
  const count = (f: (s: SessionFact) => boolean) => ss.filter(f).length;
  const sum = (f: (s: SessionFact) => number) => ss.reduce((n, s) => n + f(s), 0);

  return {
    sheets: ss.length,
    eight: count((s) => s.setCount === 8),
    untimed: count((s) => s.untimed),
    maxPerDay: Math.max(0, ...perDay.values()),
    correct: sum(correctOf),
    perfects: count(perfect),
    perfectEight: count((s) => s.setCount === 8 && perfect(s)),
    comeback,
    bestRun,
    lucky7: count((s) => s.setCount === 8 && full(s) && correctOf(s) === 7),
    zero: count((s) => full(s) && correctOf(s) === 0),
    speedEight: count((s) => s.setCount === 8 && timed(s) && s.timeMs! <= 240_000),
    speedSix: count((s) => s.setCount === 6 && timed(s) && s.timeMs! <= 180_000),
    buzzer: count((s) => timed(s) && s.timeMs! < s.limitMs && s.timeMs! >= s.limitMs - 10_000),
    fullTime: count((s) => timed(s) && s.timeMs! >= s.limitMs),
    speedPerfect: count((s) => s.setCount === 8 && perfect(s) && timed(s) && s.timeMs! <= 300_000),
    t444: count((s) => s.timeMs !== null && Math.floor(s.timeMs / 1000) === 284),
    dayStreak,
    weekend: count((s) => [0, 6].includes(weekday(s.date))),
    monday: count((s) => weekday(s.date) === 1),
    early: count((s) => s.hour !== null && s.hour < 7),
    night: count((s) => s.hour !== null && s.hour >= 23),
    notes: count((s) => s.noteLen > 0),
    longestNote: Math.max(0, ...ss.map((s) => s.noteLen)),
    beans: new Set(ss.flatMap((s) => s.beans.map((b) => b.trim().toLowerCase())).filter(Boolean)).size,
    triangles: sum((s) => s.marks.t),
    xs: sum((s) => s.marks.x),
    os: sum((s) => s.marks.o),
    sameSpot: count((s) => s.setCount >= 6 && s.picks.every((p) => p !== null && p === s.picks[0])),
    zigzag: count((s) => s.setCount >= 6 && s.picks.every((p, i) => p === i % 3)),
    christmas: count((s) => s.date.slice(5) === "12-25"),
    fri13: count((s) => s.date.slice(8) === "13" && weekday(s.date) === 5),
    filled: x?.look?.filled ?? 0,
    dark: x?.look?.body === "dark" ? 1 : 0,
    placed: x?.placed ?? 0,
    teamPlans: x?.teamPlans ?? 0,
    rsvpYes: x?.rsvpYes ?? 0,
  };
}

export interface MoreGoal {
  id: string;
  cat: Category;
  title: string;
  rule: string;
  cup: string;
  about: string;
  art: CupArt;
  /** [지금, 목표, 단위] */
  check: (s: MoreStats) => [number, number, string];
}

const g = (id: string, cat: Category, title: string, rule: string, cup: string, about: string, art: CupArt, check: MoreGoal["check"]): MoreGoal => ({ id, cat, title, rule, cup, about, art, check });
const A = (shape: Shape, handle: Handle, pattern: Pattern, body: string, ink: string, extra: Partial<CupArt> = {}): CupArt => ({ shape, handle, pattern, body, ink, ...extra });

export const MORE_GOALS: MoreGoal[] = [
  // 훈련
  g("first-sheet", "훈련", "첫 답안지", "세션 하나를 끝까지 풀고 제출하기", "연습장 머그", "곧은 머그 · 고리 손잡이 · 모눈 무늬", A("mug", "ring", "grid", "porcelain", "sky-deep"), (s) => [s.sheets, 1, "장"]),
  g("sheets-25", "훈련", "스물다섯 장", "세션을 모두 25번 제출하기", "물방울 배럴 컵", "볼록한 통 · D 손잡이 · 물방울", A("barrel", "d", "dots", "butter", "espresso"), (s) => [s.sheets, 25, "장"]),
  g("sheets-50", "훈련", "쉰 장", "세션을 모두 50번 제출하기", "체크 받침 찻잔", "넓은 찻잔과 받침 · 체크", A("flare", "ring", "checks", "rose", "plum", { saucer: true }), (s) => [s.sheets, 50, "장"]),
  g("eight-10", "훈련", "결선 연습 열 번", "8세트 세션을 10번 제출하기", "남색 줄무늬 톨 컵", "길쭉한 원통 · 네모 손잡이 · 가로 줄", A("tall", "square", "stripes", "porcelain", "indigo"), (s) => [s.eight, 10, "장"]),
  g("untimed-5", "훈련", "옮겨 적는 사람", "'타이머 없이 기록'으로 5번 적기", "빗방울 코니컬 컵", "깔때기 모양 · 작은 귀 손잡이 · 빗줄기", A("cone", "ear", "rain", "sky", "sky-deep"), (s) => [s.untimed, 5, "번"]),
  g("day-triple", "훈련", "커핑 마라톤", "하루에 세션 3번 제출하기", "양손 수프 볼", "넓은 볼 · 손잡이 두 개 · 물결", A("bowl", "double", "wave", "teal", "porcelain"), (s) => [s.maxPerDay, 3, "장"]),
  // 실력
  g("correct-200", "실력", "이백 문제 정답", "세트를 모두 200개 맞히기", "금테 고블릿", "다리 달린 잔 · 다이아 무늬", A("goblet", "none", "diamond", "plum", "spoon-gold"), (s) => [s.correct, 200, "세트"]),
  g("perfect-3", "실력", "만점 세 번", "6·8세트 답안지를 전부 맞히기를 3번", "별 데미타스", "작고 둥근 잔 · 고리 손잡이 · 별", A("demi", "ring", "stars", "navy", "lemon", { saucer: true }), (s) => [s.perfects, 3, "번"]),
  g("perfect-eight", "실력", "8세트 만점", "8세트 답안지 하나를 전부 맞히기", "황금 번개 머그", "곧은 머그 · D 손잡이 · 번개", A("mug", "d", "bolt", "charcoal", "spoon-gold"), (s) => [s.perfectEight, 1, ""]),
  g("comeback", "실력", "역전", "바로 전 세션보다 세트를 3개 이상 더 맞히기", "오렌지 지그재그 컵", "볼록한 통 · 네모 손잡이 · 지그재그", A("barrel", "square", "zigzag", "tangerine", "porcelain"), (s) => [s.comeback, 3, "세트 더"]),
  g("run-12", "실력", "열두 연속", "세션을 이어 가며 세트 12개를 한 번도 안 틀리고 맞히기", "클로버 튤립 잔", "벌어진 입 · 귀 손잡이 · 네잎클로버", A("flare", "ear", "clover", "sage", "forest"), (s) => [s.bestRun, 12, "연속"]),
  g("lucky-seven", "엉뚱", "럭키 세븐", "8세트에서 딱 7개만 맞히기", "7 새긴 레몬 컵", "곧은 원통 · 고리 손잡이 · 숫자 7", A("tall", "ring", "plain", "lemon", "cherry", { mark: "7" }), (s) => [s.lucky7, 1, ""]),
  g("zero-hero", "엉뚱", "바닥부터", "6·8세트를 다 채점했는데 하나도 못 맞히기 (위로의 컵)", "회색 돌 컵", "깔때기 모양 · 손잡이 없음 · 거친 점무늬", A("cone", "none", "speckle", "metal-hi", "charcoal"), (s) => [s.zero, 1, ""]),
  // 시간
  g("speed-eight", "시간", "번개", "8세트를 4분 안에 제출하기", "번개 에스프레소 잔", "작은 잔 · 귀 손잡이 · 번개", A("demi", "ear", "bolt", "lemon", "charcoal"), (s) => [s.speedEight, 1, ""]),
  g("speed-six", "시간", "날쌘 6세트", "6세트를 3분 안에 제출하기", "바람 줄무늬 콘 컵", "깔때기 모양 · D 손잡이 · 세로 줄", A("cone", "d", "vstripes", "porcelain", "teal"), (s) => [s.speedSix, 1, ""]),
  g("buzzer", "시간", "버저비터", "시간이 끝나기 10초 전 안에 제출하기", "버저 레드 머그", "곧은 머그 · 네모 손잡이 · 가운데 띠", A("mug", "square", "band", "cherry", "porcelain"), (s) => [s.buzzer, 1, ""]),
  g("full-time", "시간", "끝까지 고민", "제한 시간을 끝까지 다 쓰고 제출하기", "모래시계 고블릿", "다리 달린 잔 · 빗방울 같은 모래", A("goblet", "none", "rain", "sand", "clay"), (s) => [s.fullTime, 1, ""]),
  g("speed-perfect", "시간", "완벽한 속도", "8세트를 5분 안에 전부 맞히기", "은하수 톨 컵", "길쭉한 원통 · 고리 손잡이 · 별", A("tall", "ring", "stars", "charcoal", "spoon-diamond"), (s) => [s.speedPerfect, 1, ""]),
  g("time-444", "엉뚱", "4분 44초", "기록 시간이 딱 4분 44초", "4:44 새긴 라일락 컵", "볼록한 통 · 귀 손잡이 · 숫자", A("barrel", "ear", "plain", "lilac", "plum", { mark: "4:44" }), (s) => [s.t444, 1, ""]),
  // 습관
  g("streak-3", "습관", "사흘 연속", "3일 연속으로 세션 하기", "새싹 머그", "곧은 머그 · 귀 손잡이 · 잎사귀", A("mug", "ear", "leaves", "porcelain", "leaf"), (s) => [s.dayStreak, 3, "일"]),
  g("streak-7", "습관", "일주일 연속", "7일 연속으로 세션 하기", "숲 배럴 컵", "볼록한 통 · 고리 손잡이 · 잎사귀", A("barrel", "ring", "leaves", "forest", "sage"), (s) => [s.dayStreak, 7, "일"]),
  g("weekend-5", "습관", "주말 커퍼", "토요일·일요일에 세션 5번 하기", "꽃무늬 주말 볼", "넓은 볼 · 귀 손잡이 · 꽃", A("bowl", "ear", "flowers", "rose", "cherry"), (s) => [s.weekend, 5, "장"]),
  g("monday", "습관", "월요병 극복", "월요일에 세션 하나 제출하기", "줄무늬 월요일 머그", "곧은 머그 · 고리 손잡이 · 세로 줄", A("mug", "ring", "vstripes", "navy", "porcelain"), (s) => [s.monday, 1, ""]),
  g("early-bird", "습관", "새벽 커핑", "아침 7시 전에 세션 시작하기", "해돋이 튤립 잔", "벌어진 입 · D 손잡이 · 물결", A("flare", "d", "wave", "tangerine", "lemon"), (s) => [s.early, 1, ""]),
  g("night-owl", "습관", "올빼미", "밤 11시 넘어서 세션 시작하기", "달밤 머그", "볼록한 통 · D 손잡이 · 초승달", A("barrel", "d", "moon", "navy", "lemon"), (s) => [s.night, 1, ""]),
  g("note-10", "습관", "꼼꼼한 복기", "복기 노트를 10번 적기", "공책 줄 톨 컵", "길쭉한 원통 · D 손잡이 · 모눈", A("tall", "d", "grid", "sand", "espresso"), (s) => [s.notes, 10, "번"]),
  g("note-long", "습관", "복기 장인", "복기 노트 하나를 200자 넘게 적기", "잉크 흘린 데미타스", "작고 둥근 잔 · 네모 손잡이 · 흘러내린 유약", A("demi", "square", "drips", "porcelain", "indigo"), (s) => [s.longestNote, 200, "자"]),
  g("beans-5", "습관", "원두 다섯 종", "문제 원두를 서로 다른 5종 적기", "원두 점박이 컵", "깔때기 모양 · 고리 손잡이 · 점박이", A("cone", "ring", "speckle", "sand", "espresso"), (s) => [s.beans, 5, "종"]),
  g("beans-15", "습관", "원두 도감", "문제 원두를 서로 다른 15종 적기", "다이아 무늬 찻잔", "넓은 찻잔과 받침 · 다이아", A("flare", "square", "diamond", "sage", "porcelain", { saucer: true }), (s) => [s.beans, 15, "종"]),
  // 엉뚱
  g("triangle-30", "엉뚱", "세모 애호가", "답안지에 △를 모두 30번 표시하기", "세모 지그재그 볼", "넓은 볼 · 손잡이 없음 · 지그재그", A("bowl", "none", "zigzag", "lemon", "plum"), (s) => [s.triangles, 30, "번"]),
  g("o-300", "엉뚱", "동그라미 장인", "답안지에 O를 모두 300번 표시하기", "동그라미 체크 머그", "곧은 머그 · 손잡이 두 개 · 체크", A("mug", "double", "checks", "porcelain", "charcoal"), (s) => [s.os, 300, "번"]),
  g("same-spot", "엉뚱", "한 우물", "6·8세트 답안지에서 모든 세트를 같은 줄 컵으로 고르기", "한 점 고블릿", "다리 달린 잔 · 가운데 띠", A("goblet", "none", "band", "teal", "lemon"), (s) => [s.sameSpot, 1, ""]),
  g("zigzag", "엉뚱", "지그재그", "6·8세트 답안지에서 고른 줄이 위·가운데·아래 차례로 반복", "물결 데미타스", "작고 둥근 잔 · D 손잡이 · 물결", A("demi", "d", "wave", "lilac", "navy"), (s) => [s.zigzag, 1, ""]),
  g("christmas", "엉뚱", "크리스마스 커핑", "12월 25일에 세션 제출하기", "눈송이 레드 머그", "볼록한 통 · 고리 손잡이 · 별 같은 눈", A("barrel", "ring", "stars", "cherry", "porcelain"), (s) => [s.christmas, 1, ""]),
  g("fri13", "엉뚱", "13일의 금요일", "13일의 금요일에 세션 제출하기", "13 새긴 검은 컵", "깔때기 모양 · 네모 손잡이 · 숫자", A("cone", "square", "plain", "charcoal", "metal-hi", { mark: "13" }), (s) => [s.fri13, 1, ""]),
  g("full-dress", "엉뚱", "풀착장", "캐릭터 꾸미기 소품 6칸을 모두 채우기", "하트 리본 찻잔", "넓은 찻잔과 받침 · 하트", A("flare", "double", "hearts", "porcelain", "ribbon-coral", { saucer: true }), (s) => [s.filled, 6, "칸"]),
  g("dark-roast", "엉뚱", "다크 로스트", "캐릭터를 강배전 원두로 꾸미기", "강배전 거품 볼", "넓은 볼 · D 손잡이 · 거품 방울", A("bowl", "d", "bubbles", "roast-dark", "roast-light"), (s) => [s.dark, 1, ""]),
  g("shelf-full", "엉뚱", "진열장 완성", "내 선반 6칸에 컵을 모두 올리기", "꽃 톨 컵", "길쭉한 원통 · 귀 손잡이 · 꽃", A("tall", "ear", "flowers", "lilac", "porcelain"), (s) => [s.placed, 6, "칸"]),
  g("team-plan", "엉뚱", "총무", "캘린더에 팀 일정을 3번 만들기", "클로버 데미타스", "작고 둥근 잔 · 손잡이 두 개 · 클로버", A("demi", "double", "clover", "porcelain", "leaf"), (s) => [s.teamPlans, 3, "번"]),
  g("rsvp-10", "엉뚱", "출석 도장", "팀 일정에 '참석'으로 10번 답하기", "도장 하트 머그", "곧은 머그 · 네모 손잡이 · 하트", A("mug", "square", "hearts", "rose", "cherry"), (s) => [s.rsvpYes, 10, "번"]),
];
