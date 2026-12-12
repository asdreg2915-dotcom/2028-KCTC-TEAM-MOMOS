/**
 * 산책 지도에 얹는 작은 것들(나무 · 소품 · 이름표)의 모양 종류. 그림은 components/walk/WorldArt · WorldProps · StreetProps.
 * 동네(건물 · 길 · 물)는 실물 데이터 lib/walk/town.ts.
 */
export type Tree = { t: "tree"; x: number; y: number; kind: "round" | "pine" | "cherry" | "bamboo" | "topiary" };
export type PropKind =
  | "bench" | "lamp" | "crane" | "boat" | "flowers" | "rock" | "footbath" | "sails" | "cruise"
  | "silo" | "bollard" | "ship" | "yacht" | "pergola" | "platform" | "table" | "sculpture" | "reeds"
  | "fountain" | "gym" | "heron" | "duck" | "cat" | "fence"
  | "car" | "bus" | "busstop" | "vending" | "stall" | "lighthouse" | "pavilion" | "trash";
export type Prop = { t: "prop"; x: number; y: number; kind: PropKind };
export type Obj = Tree | Prop;
export type Label = { x: number; y: number; text: string };
