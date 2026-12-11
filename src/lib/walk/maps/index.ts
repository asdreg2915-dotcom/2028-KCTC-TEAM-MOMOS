import type { World } from "../world.ts";
import { BUKHANG } from "./bukhang.ts";
import { DOMOHEON } from "./domoheon.ts";
import { MARINE } from "./marine.ts";
import { ONCHEONCHEON } from "./oncheoncheon.ts";
import { ONCHEONJANG } from "./oncheonjang.ts";
import { YEONGDO } from "./yeongdo.ts";

/** 장소 id(places.ts) → 그림 지도 */
export const WORLDS: Record<string, World> = {
  yeongdo: YEONGDO,
  oncheonjang: ONCHEONJANG,
  marine: MARINE,
  domoheon: DOMOHEON,
  bukhang: BUKHANG,
  oncheoncheon: ONCHEONCHEON,
};
