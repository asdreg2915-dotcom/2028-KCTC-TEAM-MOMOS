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
  /** 문제 원두: 다른 컵 1잔 */
  oddBean: string;
  /** 문제 원두: 같은 컵 2잔 */
  baseBean: string;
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
  /** 복기 노트 */
  note: string;
  createdAt: number;
  submittedAt: number | null;
}

export interface Profile {
  id: string;
  name: string;
  createdAt: number;
}

export interface Db {
  version: 1;
  profiles: Profile[];
  activeProfileId: string | null;
  sessions: Session[];
}
