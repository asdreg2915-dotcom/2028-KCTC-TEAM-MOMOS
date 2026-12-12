import * as THREE from "three";
import { bbox, bldgTall3d, type Town } from "@/lib/walk/town";
import { bend } from "./bend3d";

type Css = (name: string) => THREE.Color;
const hex = (c: THREE.Color) => `#${c.getHexString()}`;

/**
 * 3D 가게 간판: 실제 가게 이름(TownBldg.s)을 지붕 위 작은 팻말로. 가까운 것만(near m) 보여 시야를 가리지 않음.
 * 글자는 캔버스로 그려 Sprite 에 붙임(늘 카메라를 봄). 모모스는 코랄 바탕.
 */
export function buildSigns(t: Town, css: Css) {
  const font = getComputedStyle(document.body).fontFamily;
  const ink = css("pen");
  const plate = css("porcelain");
  const coral = css("alt");
  const signs: THREE.Sprite[] = [];
  for (const b of t.bldgs) {
    if (!b.s) continue;
    const momos = b.k === "momos";
    const c = document.createElement("canvas");
    const g = c.getContext("2d");
    if (!g) break;
    const px = 44;
    g.font = `800 ${px}px ${font}`;
    const w = Math.ceil(g.measureText(b.s).width) + px;
    c.width = w;
    c.height = px * 1.7;
    g.font = `800 ${px}px ${font}`;
    g.fillStyle = hex(momos ? coral : plate);
    g.strokeStyle = hex(ink);
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(3, 3, w - 6, c.height - 6, 18);
    g.fill();
    g.stroke();
    g.fillStyle = hex(momos ? plate : ink);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(b.s, w / 2, c.height / 2 + 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, depthWrite: false });
    bend(mat);
    const sp = new THREE.Sprite(mat);
    const hgt = momos ? 1.4 : 1.05;
    sp.scale.set((hgt * c.width) / c.height, hgt, 1);
    const [x0, y0, x1, y1] = bbox(b.p);
    sp.position.set((x0 + x1) / 2 / t.upm, bldgTall3d(b) + 1.4, ((y0 + y1) / 2) / t.upm);
    sp.renderOrder = 2;
    signs.push(sp);
  }
  return {
    signs,
    /** 캐릭터(m) 둘레 near m 안 간판만 보이게 */
    show: (x: number, z: number, near: number) => {
      for (const s of signs) s.visible = Math.hypot(s.position.x - x, s.position.z - z) < near;
    },
    dispose: () =>
      signs.forEach((s) => {
        s.material.map?.dispose();
        s.material.dispose();
      }),
  };
}
