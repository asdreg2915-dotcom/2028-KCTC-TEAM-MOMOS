import type { World } from "../world.ts";
import { DOMOHEON, ONCHEONCHEON, ONCHEONJANG } from "./park.ts";
import { BUKHANG, MARINE, YEONGDO } from "./sea.ts";

/** 장소 id(places.ts) → 그림 지도 */
export const WORLDS: Record<string, World> = {
  yeongdo: YEONGDO,
  oncheonjang: ONCHEONJANG,
  marine: MARINE,
  domoheon: DOMOHEON,
  bukhang: BUKHANG,
  oncheoncheon: ONCHEONCHEON,
};
