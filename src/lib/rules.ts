import type { SetCount } from "./types";

/** KCTC 제한 시간: 6세트 6분(예선·본선), 8세트 8분(준결선·결선) */
export const limitMs = (n: SetCount) => n * 60_000;

/** 타임키퍼 알림 (남은 초). 8분: 4·3·2·1분·30초 / 6분: 3·2·1분·30초 */
export const timeCalls = (n: SetCount) => (n === 8 ? [240, 180, 120, 60, 30] : [180, 120, 60, 30]);

export function callText(sec: number) {
  return sec >= 60 ? `${sec / 60}분 남았습니다` : `${sec}초 남았습니다`;
}

export function clock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** "3:12" · "312" · "3.12" → ms. 못 읽으면 null */
export function parseClock(text: string): number | null {
  const t = text.trim();
  const m = t.match(/^(\d{1,2})[:.](\d{2})$/) ?? t.match(/^(\d)(\d{2})$/);
  if (!m) return null;
  const sec = Number(m[1]) * 60 + Number(m[2]);
  return Number(m[2]) < 60 && sec > 0 ? sec * 1000 : null;
}

/**
 * 2027 KCTC 공식 스코어 기록 (이름 없이 맞힌 개수별 시간만).
 * 출처: 대회 스코어키핑 시트 PDF (예선 Day1~2, 본선 Day3, 준결선·결선 Day4)
 */
type Board = Record<number, string>;

export interface Round {
  key: "prelim" | "main" | "semi" | "final";
  name: string;
  sets: SetCount;
  /** 다음 라운드 진출 인원 (결선은 0) */
  advance: number;
  next: string;
  board: Board;
}

export const KCTC_2027: Round[] = [
  {
    key: "prelim",
    name: "예선",
    sets: 6,
    advance: 120,
    next: "본선",
    board: {
      6: "2:25 2:36 3:00 3:04 3:04 3:12 3:14 3:17 3:17 3:18 3:19 3:20 3:24 3:25 3:26 3:27 3:51 3:56 3:58 4:02 4:16 4:20 4:22 4:26 4:27 4:30 4:33 4:42 4:43 4:46 4:48 4:50 4:50 4:50 4:53 4:53 4:55 4:56 5:29 5:31 5:34 5:41 5:45 5:46 5:47 5:59",
      5: "2:16 2:50 2:54 3:06 3:22 3:29 3:34 3:40 3:43 3:52 4:06 4:11 4:26 4:27 4:28 4:29 4:30 4:35 4:37 4:37 4:42 4:46 4:46 4:47 4:48 4:49 4:49 4:52 4:53 5:04 5:15 5:17 5:18 5:20 5:21 5:26 5:32 5:34 5:34 5:35 5:36 5:37 5:37 5:41 5:45 5:46 5:46 5:49 6:00",
      4: "2:20 2:45 2:47 2:51 3:03 3:24 3:29 3:30 3:32 3:33 3:47 3:50 3:52 3:53 3:53 3:54 3:59 4:06 4:10 4:17 4:19 4:19 4:23 4:26 4:40 4:41 4:45 4:48 4:48 4:49 4:49 4:53 4:53 4:56 4:58 4:59 5:00 5:07 5:11 5:15 5:15 5:19 5:22 5:24 5:26 5:29 5:30 5:30 5:33 5:33 5:36 5:38 5:41 5:42 5:43 5:47 5:48 5:48 5:49 5:49 5:50 5:59",
      3: "2:38 3:00 3:05 3:19 3:23 3:23 3:27 3:28 3:46 3:56 3:56 4:20 4:21 4:27 4:31 4:36 4:37 4:39 4:49 4:49 4:55 4:55 4:56 4:56 4:57 4:58 5:01 5:07 5:09 5:11 5:18 5:19 5:23 5:28 5:30 5:31 5:34 5:34 5:35 5:41 5:47 5:49 5:50 5:51 5:52 5:56",
      2: "3:39 3:53 4:08 4:10 4:23 4:50 4:55 5:08 5:12 5:12 5:13 5:15 5:16 5:19 5:33 5:33 5:34 5:42 5:52 5:56",
      1: "4:29 4:42 4:56 5:18 5:33 5:42",
      0: "5:31 5:35 6:00 6:00 6:00 6:00 6:00 6:00",
    },
  },
  {
    key: "main",
    name: "본선",
    sets: 6,
    advance: 36,
    next: "준결선",
    board: {
      6: "1:48 2:04 2:18 2:26 2:38 2:43 2:54 3:03 3:09 3:15 3:19 3:23 3:26 3:34 3:34 3:36 3:41 4:12 4:19 4:21 4:29 4:38 4:50 4:51 5:15 5:17 5:33",
      5: "2:36 2:40 2:45 2:45 2:45 3:03 3:03 3:09 3:10 3:12 3:16 3:27 3:29 3:34 3:45 3:45 3:47 3:47 3:54 4:09 4:16 4:23 4:31 4:32 4:36 4:38 4:54 4:59 5:22 5:25 5:26 5:26 5:33 5:37 5:38 5:44 5:46 5:54 5:55 5:55",
      4: "2:13 2:27 2:35 3:05 3:17 3:18 3:19 3:23 3:40 3:41 3:50 3:57 4:02 4:14 4:16 4:20 4:20 4:26 4:27 4:28 4:30 4:31 4:32 4:32 4:44 4:54 4:59 5:02 5:09 5:11 5:13 5:42 5:50 5:55",
      3: "1:55 3:37 4:03 4:20 4:22 4:24 4:28 4:44 4:45 5:05 5:19 5:39 5:50",
      2: "3:07 4:06 4:07 4:32 5:08",
      1: "3:49",
    },
  },
  {
    key: "semi",
    name: "준결선",
    sets: 8,
    advance: 4,
    next: "결선",
    board: {
      8: "2:15 2:51 2:57 3:00 3:08 3:37 3:42 4:36 5:27",
      7: "1:48 2:35 2:36 2:42 2:59 3:14 3:24 3:29 6:01",
      6: "2:43 2:48 2:53 2:55 3:00 3:14 3:33 3:37 3:42 4:29 4:30",
      5: "3:09 3:13 3:23 4:18 4:32",
      2: "3:13 4:36",
    },
  },
  {
    key: "final",
    name: "결선",
    sets: 8,
    advance: 0,
    next: "",
    board: { 8: "2:54", 6: "3:21", 5: "2:26 3:56" },
  },
];

const toSec = (t: string) => {
  const [m, s] = t.split(":").map(Number);
  return m * 60 + s;
};

/** 맞힌 개수 많은 순, 같으면 시간 짧은 순으로 줄 세운 기록 */
export function entries(round: Round) {
  return Object.entries(round.board)
    .flatMap(([c, times]) => times.split(" ").map((t) => ({ correct: Number(c), sec: toSec(t) })))
    .sort((a, b) => b.correct - a.correct || a.sec - b.sec);
}

export interface Placement {
  round: Round;
  /** 그 라운드에 있었다면 몇 위 (공동 순위) */
  rank: number;
  field: number;
  advances: boolean;
  /** 진출 마지막 자리 기록 */
  cut: { correct: number; sec: number } | null;
}

/**
 * 같은 세트 수 라운드에 넣어 본 순위. 시간이 없으면 같은 개수 중 가장 느린 자리로 본다.
 */
export function place(sets: SetCount, correct: number, timeMs: number | null): Placement[] {
  const sec = timeMs === null ? Infinity : Math.floor(timeMs / 1000);
  return KCTC_2027.filter((r) => r.sets === sets).map((round) => {
    const list = entries(round);
    const ahead = list.filter((e) => e.correct > correct || (e.correct === correct && e.sec < sec)).length;
    const rank = ahead + 1;
    const cut = round.advance ? list[round.advance - 1] : null;
    return { round, rank, field: list.length + 1, advances: round.advance > 0 && rank <= round.advance, cut };
  });
}

export const fmtSec = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
