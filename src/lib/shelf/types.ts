/**
 * 내 선반: 스푼 등급(참석률 1순위 · 정답률 2순위)과 목표 달성 컵.
 * 판정은 서버(app/api/shelf/evaluate)가 이 타입의 사실(Facts)만 보고 한다.
 */

/** 0 브론즈 · 1 실버 · 2 골드 · 3 다이아 · 4 플래티넘 */
export type Grade = 0 | 1 | 2 | 3 | 4;

/** 참여 기회 (팀 연습 일정 한 번). 끝난 것(endsAt ≤ 집계 시각)만 센다 */
export interface Opportunity {
  id: string;
  startsAt: number;
  endsAt: number;
  /** 취소 · 면제는 참석률에서 뺀다 */
  status: "scheduled" | "cancelled" | "exempt";
  attended: boolean;
}

/** 문제 하나에 낸 답. 같은 문제는 처음 낸 유효 답 1건만 센다 */
export interface Answer {
  questionId: string;
  answeredAt: number;
  /** 채점이 끝났는지 */
  graded: boolean;
  correct: boolean;
  /** 같은 답안지(세션) 묶음과 그 세트 수 — '세션 만점' 목표에만 쓴다 */
  session?: string;
  sessionSize?: number;
}

export interface Facts {
  /** demo = 화면에 '데모 데이터'로 표시하는 예시, records = 이 기기의 실제 기록 */
  source: "demo" | "records";
  /** 참석 데이터가 연결돼 있는지. 아니면 등급을 계산하지 않는다 */
  attendanceLinked: boolean;
  opportunities: Opportunity[];
  answers: Answer[];
  /** 엉뚱한 목표까지 보려고 보내는 기록 요약 (실제 기록일 때만, 없으면 그 목표들은 0) */
  extra?: Extra;
}

/** 답안지 하나 요약 (제출한 것만) */
export interface SessionFact {
  id: string;
  /** 기기 기준 날짜 YYYY-MM-DD */
  date: string;
  /** 기기 기준 시작 시각(시, 0~23). 모르면 null */
  hour: number | null;
  setCount: number;
  timeMs: number | null;
  /** 제한 시간 (6세트 6분 · 8세트 8분) */
  limitMs: number;
  untimed: boolean;
  submittedAt: number;
  beans: string[];
  noteLen: number;
  /** 칸 표시 개수 O · X · △ */
  marks: { o: number; x: number; t: number };
  picks: (number | null)[];
  answers: (number | null)[];
}

export interface Extra {
  sessions: SessionFact[];
  /** 꾸미기: 채운 소품 칸 수(0~6) · 원두 색 */
  look: { filled: number; body: string } | null;
  /** 선반에 올려 둔 컵 수 */
  placed: number;
  /** 내가 만든 팀 일정 수 · 내가 '참석'이라고 답한 수 */
  teamPlans: number;
  rsvpYes: number;
}

/** 실버 · 골드 · 다이아 · 플래티넘 기준 (%) — 브론즈는 기본 */
export interface Threshold {
  attendance: number;
  accuracy: number;
}

export interface Settings {
  /** 집계 기간 (일) */
  periodDays: number;
  /** [실버, 골드, 다이아, 플래티넘] */
  thresholds: [Threshold, Threshold, Threshold, Threshold];
  /** 이보다 적으면 '집계 중' (등급을 매기지도, 내리지도 않는다) */
  minOpportunities: number;
  minAnswers: number;
}

export interface GradeState {
  grade: Grade;
  /** ranked = 정식 집계, collecting = 표본 부족으로 집계 중, unlinked = 참석 데이터 없음 */
  status: "ranked" | "collecting" | "unlinked";
  /** 이 집계의 기준 시각 (정기 집계 시점) */
  evaluatedAt: number;
  nextAt: number;
  /** 소수점 버림한 % */
  attendance: number | null;
  accuracy: number | null;
  opportunities: number;
  answers: number;
  change: "up" | "down" | "keep" | "first";
  /** 화면에 그대로 보여 줄 이유, 예: '참석률 82% · 다이아 유지 기준 85%' */
  reason: string;
}

/** 컵(목표) id. 목록은 lib/shelf/goals.ts 의 GOALS (50종) */
export type CupId = string;

export interface GoalProgress {
  id: CupId;
  done: boolean;
  /** 0~1 */
  ratio: number;
  /** 예: '3 / 5회' */
  text: string;
  /** 참석 데이터가 필요한데 없으면 true */
  needsAttendance: boolean;
}

export interface EvaluateRequest {
  facts: Facts;
  settings: Settings;
  prev: GradeState | null;
  owned: CupId[];
}

export interface EvaluateResponse {
  grade: GradeState | null;
  /** 이번에 새로 받은 컵 (이미 가진 컵은 절대 다시 주지 않는다) */
  awarded: CupId[];
  /** 가진 컵 중 기록이 지워져 조건이 다시 안 맞게 된 것 (꾸미기 · 선반 컵은 빼지 않는다) */
  revoked: CupId[];
  goals: GoalProgress[];
}
