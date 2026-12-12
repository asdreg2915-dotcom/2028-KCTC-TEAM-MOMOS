import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { bbox, type BldgKind, bldgTall3d, type Town, type TownBldg } from "@/lib/walk/town";
import { pickRoof, pickWall } from "./palette";

/**
 * 3D 건물(종류별): 벽 = 층 · 칸 단위 무늬(창 줄 · 유리 · 골함석)를 벽 색에 곱함, 지붕 = 위 뚜껑 색 +
 * 꾸밈(주택 경사 지붕 · 교회 첨탑 · 공장 굴뚝 · 아파트 계단실 · 고층 안테나 · 학교 깃발). 펜 선 테두리.
 * 좌표: 1 = 1m, x = 동, z = 남, y = 위. 색은 CSS 그림 토큰(css 함수)에서 읽음.
 */
type Css = (name: string) => THREE.Color;
type Style = "win" | "glass" | "metal" | "plain";
const STYLE: Record<BldgKind, Style> = {
  house: "win", villa: "win", apt: "win", shop: "win", civic: "win", box: "win", momos: "win",
  tower: "glass", factory: "metal", shed: "metal", roof: "plain", temple: "plain", church: "plain",
};
/** 한 칸 폭(m) */
const BAY = 3.5;

function shape(p: number[], upm: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < p.length; i += 2) (i ? s.lineTo : s.moveTo).call(s, p[i] / upm, -p[i + 1] / upm);
  return s;
}

function paint(g: THREE.BufferGeometry, c: THREE.Color) {
  const n = g.getAttribute("position").count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return g;
}

/** 덧붙이는 덩어리(원기둥 · 원뿔 · 상자)를 위치 · 색만 남겨 칠함 */
function solid(g: THREE.BufferGeometry, x: number, y: number, z: number, c: THREE.Color) {
  g.translate(x, y, z);
  const out = g.index ? g.toNonIndexed() : g;
  out.deleteAttribute("uv");
  out.deleteAttribute("normal");
  return paint(out, c);
}

/** 벽 무늬 그림(64×64 한 칸 = 한 층 × 한 칸), 흰 바탕이라 벽 색과 곱해짐 */
function texture(style: Style, css: Css) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  const hex = (n: string) => `#${css(n).getHexString()}`;
  g.fillStyle = hex("porcelain");
  g.fillRect(0, 0, 64, 64);
  if (style === "win") {
    g.fillStyle = hex("sky-deep");
    g.fillRect(16, 16, 32, 28);
    g.fillStyle = hex("stone");
    g.fillRect(0, 60, 64, 4);
  } else if (style === "glass") {
    g.fillStyle = hex("sky");
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = hex("pen");
    g.fillRect(0, 0, 3, 64);
    g.fillRect(0, 61, 64, 3);
  } else if (style === "metal") {
    g.fillStyle = hex("stone");
    for (let x = 0; x < 64; x += 8) g.fillRect(x, 0, 2, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** 뚜껑(위 · 아래)과 벽을 나눔. 벽은 uv 를 칸 · 층 단위로 바꿈 */
function split(g: THREE.ExtrudeGeometry, h: number, floors: number) {
  const pos = g.getAttribute("position");
  const uv = g.getAttribute("uv");
  const idx = g.index;
  const caps: number[] = [];
  const side: number[] = [];
  const suv: number[] = [];
  for (const grp of g.groups)
    for (let i = grp.start; i < grp.start + grp.count; i++) {
      const v = idx ? idx.getX(i) : i;
      const xyz = [pos.getX(v), pos.getY(v), pos.getZ(v)];
      if (grp.materialIndex === 0) caps.push(...xyz);
      else {
        side.push(...xyz);
        suv.push(uv.getX(v) / BAY, (pos.getY(v) / h) * floors);
      }
    }
  const a = new THREE.BufferGeometry();
  a.setAttribute("position", new THREE.Float32BufferAttribute(caps, 3));
  const b = new THREE.BufferGeometry();
  b.setAttribute("position", new THREE.Float32BufferAttribute(side, 3));
  b.setAttribute("uv", new THREE.Float32BufferAttribute(suv, 2));
  return [a, b];
}

/** 지붕 꾸밈 */
function extras(b: TownBldg, upm: number, h: number, css: Css, roof: THREE.Color) {
  const [x0, y0, x1, y1] = bbox(b.p);
  const cx = (x0 + x1) / 2 / upm;
  const cz = (y0 + y1) / 2 / upm;
  const r = Math.min(x1 - x0, y1 - y0) / upm / 2;
  const out: THREE.BufferGeometry[] = [];
  if (r < 1.5) return out;
  if (b.k === "house" || b.k === "temple") {
    // 꼭짓점들 → 가운데 꼭대기로 모이는 경사 지붕
    const top = Math.min(2.6, r * 0.6);
    const arr: number[] = [];
    const n = b.p.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      arr.push(b.p[i * 2] / upm, h, b.p[i * 2 + 1] / upm, b.p[j * 2] / upm, h, b.p[j * 2 + 1] / upm, cx, h + top, cz);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
    out.push(paint(g, roof));
  } else if (b.k === "church") {
    out.push(solid(new THREE.BoxGeometry(1.8, 2.4, 1.8), cx, h + 1.2, cz, css("porcelain")));
    out.push(solid(new THREE.ConeGeometry(1.5, 2.6, 4), cx, h + 3.7, cz, css("navy")));
    out.push(solid(new THREE.BoxGeometry(0.25, 1.4, 0.25), cx, h + 5.6, cz, css("pen")));
    out.push(solid(new THREE.BoxGeometry(0.9, 0.25, 0.25), cx, h + 5.8, cz, css("pen")));
  } else if (b.k === "factory") {
    out.push(solid(new THREE.CylinderGeometry(0.6, 0.8, 4, 8), x1 / upm - 2, h + 2, y0 / upm + 2, css("porcelain")));
    out.push(solid(new THREE.CylinderGeometry(0.65, 0.65, 0.8, 8), x1 / upm - 2, h + 3.4, y0 / upm + 2, css("alt")));
  } else if (b.k === "apt" || b.k === "villa") {
    out.push(solid(new THREE.BoxGeometry(Math.min(3, r), 1.4, Math.min(2.4, r)), cx, h + 0.7, cz, css(b.k === "apt" ? "stone" : "sky")));
  } else if (b.k === "tower") {
    out.push(solid(new THREE.CylinderGeometry(0.12, 0.16, 3, 6), cx, h + 1.5, cz, css("metal")));
  } else if (b.k === "civic") {
    out.push(solid(new THREE.CylinderGeometry(0.08, 0.08, 3, 6), cx, h + 1.5, cz, css("metal")));
    out.push(solid(new THREE.BoxGeometry(1.4, 0.9, 0.08), cx + 0.7, h + 2.6, cz, css("alt")));
  }
  return out;
}

export function buildBuildings(t: Town, css: Css) {
  const caps: THREE.BufferGeometry[] = [];
  const sides: Record<Style, THREE.BufferGeometry[]> = { win: [], glass: [], metal: [], plain: [] };
  const edges: THREE.BufferGeometry[] = [];
  for (const b of t.bldgs) {
    const h = b.k === "roof" ? 3 : bldgTall3d(b);
    const g = new THREE.ExtrudeGeometry(shape(b.p, t.upm), { depth: h, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    edges.push(new THREE.EdgesGeometry(g, 30));
    const roof = css(pickRoof(b));
    const [cap, side] = split(g, h, Math.max(1, Math.min(Math.round(b.lv), Math.round(h / 2.4))));
    g.dispose();
    caps.push(paint(cap, roof), ...extras(b, t.upm, h, css, roof));
    sides[STYLE[b.k]].push(paint(side, css(pickWall(b))));
  }
  const objects: THREE.Object3D[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const add = (parts: THREE.BufferGeometry[], mat: THREE.Material) => {
    if (!parts.length) return;
    const m = mergeGeometries(parts);
    m.computeVertexNormals();
    parts.forEach((p) => p.dispose());
    objects.push(new THREE.Mesh(m, mat));
    geos.push(m);
    mats.push(mat);
  };
  add(caps, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
  for (const s of Object.keys(sides) as Style[]) {
    const map = s === "plain" ? null : texture(s, css);
    add(sides[s], new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, map }));
  }
  if (edges.length) {
    const e = mergeGeometries(edges);
    edges.forEach((p) => p.dispose());
    const lm = new THREE.LineBasicMaterial({ color: css("pen") });
    objects.push(new THREE.LineSegments(e, lm));
    geos.push(e);
    mats.push(lm);
  }
  return {
    objects,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => {
        (m as THREE.MeshLambertMaterial).map?.dispose();
        m.dispose();
      });
    },
  };
}
