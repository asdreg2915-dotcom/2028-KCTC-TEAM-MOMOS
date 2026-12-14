/** 산책 이동수단: 걷기 · 달리기 · 자전거 · 킥보드 (빠르기 = 지도 단위/초, 1m = 6단위) */
export type Ride = "walk" | "run" | "bike" | "board";
export const RIDES: { key: Ride; label: string }[] = [
  { key: "walk", label: "걷기" },
  { key: "run", label: "달리기" },
  { key: "bike", label: "자전거" },
  { key: "board", label: "킥보드" },
];
export const RIDE_SPEED: Record<Ride, number> = { walk: 260, run: 400, bike: 600, board: 500 };
/** 탈것이면 그림 종류, 아니면 null */
export const vehicleOf = (r: Ride) => (r === "bike" || r === "board" ? r : null);
