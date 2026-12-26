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

/** 문제 원두 한 줄. base · pct 가 없으면 맨 위 베이스를 따라간다 */
export interface BeanRow {
  name: string;
  base?: string;
  pct?: number | null;
}

/** 문제 원두 적는 칸 (lib/beanSheet) */
export interface BeanSheet {
  kind: "single" | "blend";
  base: string;
  /** 베이스 원두 비율 % */
  pct: number | null;
  rows: BeanRow[];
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
  /** 원두 적는 칸 그대로 (싱글/블렌드 · 베이스 · 비율 · 빈 줄). beans 는 여기서 만든 글자 목록. 예전 기록은 없음 */
  beanSheet?: BeanSheet;
  /** 복기 노트 */
  note: string;
  createdAt: number;
  submittedAt: number | null;
  /** 타이머 시작 시각. 시작 전이면 null */
  startedAt: number | null;
  /** 타이머 없이 기록하기로 했으면 true (지난 연습 옮겨 적기 등) */
  untimed: boolean;
  /** 기록 시간: 시작 → 제출("타임"), 제한 시간에서 멈춤. 손으로 고칠 수 있다 */
  timeMs: number | null;
  /** 함께 푼 방(세션 만들기)의 id. 같은 방 = 같은 세션으로 순위를 묶는다. 예전 기록은 없음 */
  roomId?: string;
  /** 마지막으로 '저장'을 누른 때의 내용 서명 (sessionSig). 다르면 저장 버튼이 켜진다 */
  savedSig?: string;
  /** 채점을 다 끝내고 '저장'한 때. 이후로는 정답(채점)도 못 바꾼다 */
  gradedAt?: number;
}

/** 세션 방: 한 명이 만들면 다른 기기 홈에 '참여하기'가 뜬다. 시작·제출은 각자 */
export interface Room {
  id: string;
  hostId: string;
  setCount: SetCount;
  /** YYYY-MM-DD */
  date: string;
  createdAt: number;
  /** 만든 사람이 닫은 시각 (닫으면 더 못 들어옴) */
  closedAt: number | null;
  /** 문제 원두: 방에서 누가 적든 들어온 모두의 답안지에 같이 들어간다 */
  beans?: string[];
  beanSheet?: BeanSheet;
  /** 대기실 맵(방장이 고름): 모모스커피 네 지점 분위기 */
  map?: LobbyMapId;
}

export type LobbyMapId = "oncheonjang" | "yeongdo" | "marine" | "domoheon";

/** 대기실에서 다른 사람에게 던진 원두 콩알(모든 기기에 날아가는 모습이 보임, 오래된 것은 지움) */
export interface Toss {
  id: string;
  roomId: string;
  fromId: string;
  toId: string;
  at: number;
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
  /** 팀 일정: 모든 프로필에 보이고 각자 참석 여부를 답한다 (없으면 나만 보는 일정) */
  team?: boolean;
}

/** 팀 일정 참석 답. 프로필마다 하나 (id = 일정 id:프로필 id) */
export interface Rsvp {
  id: string;
  planId: string;
  profileId: string;
  answer: "yes" | "no" | "maybe";
  at: number;
}

/** 대결 (대기실에서 한 사람에게 신청). 결과는 같은 방 두 답안지로 계산한다 (lib/duels) */
export interface Duel {
  id: string;
  roomId: string;
  fromId: string;
  toId: string;
  /** steal = 아이템 뺏기, wish = 소원 내기 */
  kind: "steal" | "wish";
  /** 아이템 뺏기에 건 것: 캐릭터 착장 · 컵 */
  stake?: "look" | "cup";
  status: "pending" | "accepted" | "declined" | "cancelled";
  createdAt: number;
  respondedAt?: number;
  /** 이긴 사람이 가져간 것 (컵이면 id, 착장이면 look: true). none = 가져올 게 없었음 */
  claim?: {
    at: number;
    cup?: string;
    look?: boolean;
    none?: boolean;
    /** 착장: 빼앗긴 사람과 소품("hat:beanie"). 산책 영도점에서 다 찾을 때까지 순정 (lib/lost). 없으면 예전 규칙(2판) */
    from?: string;
    items?: string[];
  };
  /** 빼앗긴 사람이 되찾은 소품 */
  found?: string[];
  /** 소원: 이긴 사람이 적은 내용 */
  wish?: { text: string; at: number };
  /** 이긴 사람이 '나중에 하기' 누른 때 */
  deferredAt?: number;
  /** 소원을 들어줘서 '소진 완료' 누른 때 */
  usedAt?: number;
  /** 무승부 · 끝난 대결을 목록에서 치운 때 */
  closedAt?: number;
}

export interface Db {
  version: 1;
  profiles: Profile[];
  activeProfileId: string | null;
  sessions: Session[];
  plans: Plan[];
  rsvps: Rsvp[];
  rooms: Room[];
  duels: Duel[];
  tosses?: Toss[];
}
