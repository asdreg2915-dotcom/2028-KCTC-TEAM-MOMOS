/** 세트 안에서 컵 위치 (테이블에 깔린 3행 중 하나) */
export type CupIndex = 0 | 1 | 2;

export type SetCount = 6 | 8;

/** 답안지 칸에 펜으로 적는 표시. O = 다른 컵(내 답), X = 같은 컵, △ = 애매 */
export type Mark = "o" | "x" | "tri" | null;

export interface SetRecord {
  /** 컵 3잔 각각의 표시 */
  marks: [Mark, Mark, Mark];
  /** 내 답 = O 표시한 컵 (marks에서 계산해 함께 저장) */
  pick: CupIndex | null;
  /** 채점 때 짚은 정답 컵 */
  answer: CupIndex | null;
}

export type SessionStatus = "answering" | "submitted";

export interface Session {
  id: string;
  profileId: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  setCount: SetCount;
  status: SessionStatus;
  sets: SetRecord[];
  /** 이번 세션 전체에 쓰인 문제 원두 (예: 8세트 통틀어 4종) */
  beans: string[];
  /** 복기 노트 */
  note: string;
  createdAt: number;
  submittedAt: number | null;
  /** 타이머 시작 시각. 시작 안 하고 풀면 null */
  startedAt: number | null;
  /** 공식 기록 시간 = "타임"(제출)까지 걸린 시간, 제한 시간에서 멈춘다 */
  timeMs: number | null;
}

export interface Profile {
  id: string;
  name: string;
  createdAt: number;
}

/** 캘린더 일정 (훈련 예정, 모의대회 등) */
export interface Plan {
  id: string;
  profileId: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, 비우면 종일 */
  time: string;
  title: string;
  createdAt: number;
}

export interface Db {
  version: 1;
  profiles: Profile[];
  activeProfileId: string | null;
  sessions: Session[];
  plans: Plan[];
}
