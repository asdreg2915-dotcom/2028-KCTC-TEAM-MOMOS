import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Town, TownArea, TownRoad } from "@/lib/walk/town";
import { bendScene, subdivide } from "./bend3d";
import { buildBuildings } from "./bldg3d";
import { buildSigns } from "./signs3d";

/**
 * 실물 지도 3D 장면(2D 와 같은 데이터): 1 = 1m, x = 동쪽, z = 남쪽, y = 위.
 * 건물은 종류별 모양(bldg3d.ts: 벽 무늬 · 지붕 꾸밈)으로 합치고, 펜 선 테두리를 얹어 손그림 느낌.
 * 나무는 인스턴스(줄기 + 동글한 잎). 색은 CSS 그림 토큰을 읽어 쓴다(코드에 색 값 없음).
 */
const css = (name: string) => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim() || "gray");

const AREA: Record<TownArea["k"], string> = { lawn: "lawn", forest: "lawn-deep", sand: "sand", water: "sea", pave: "pave", land: "ground", deck: "rattan" };
const ROAD: Record<TownRoad["k"], string> = { major: "asphalt", road: "asphalt", foot: "pave", rail: "metal", river: "sea" };
const LIFT: Record<string, number> = { lawn: 0.02, forest: 0.03, sand: 0.04, water: 0.05, pave: 0.06, land: 0.07, river: 0.08, rail: 0.09, foot: 0.1, road: 0.11, major: 0.12 };

/** 납작한 [x, y, …] 단위 좌표 → 3D 평면 도형(m). shape 의 y = −남쪽(눕히면 +z 가 남쪽) */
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

/** 바닥에 까는 평면(눕혀서 높이 h) */
function flat(p: number[], upm: number, h: number, c: THREE.Color) {
  const g = new THREE.ShapeGeometry(shape(p, upm));
  g.rotateX(-Math.PI / 2);
  g.translate(0, h, 0);
  g.deleteAttribute("uv");
  return paint(g, c);
}

/** 길 한 줄 → 폭 w 의 띠(구간마다 사각형 + 꺾이는 곳 동그라미) */
function ribbon(r: TownRoad, upm: number, c: THREE.Color) {
  const parts: THREE.BufferGeometry[] = [];
  const hw = r.w / upm / 2;
  const h = LIFT[r.k];
  for (let i = 0; i + 3 < r.p.length; i += 2) {
    const ax = r.p[i] / upm;
    const az = r.p[i + 1] / upm;
    const bx = r.p[i + 2] / upm;
    const bz = r.p[i + 3] / upm;
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.01) continue;
    const g = new THREE.PlaneGeometry(len, hw * 2);
    g.rotateX(-Math.PI / 2);
    g.rotateY(-Math.atan2(bz - az, bx - ax));
    g.translate((ax + bx) / 2, h, (az + bz) / 2);
    parts.push(g);
    const dot = new THREE.CircleGeometry(hw, 10);
    dot.rotateX(-Math.PI / 2);
    dot.translate(bx, h, bz);
    parts.push(dot);
  }
  const out = parts.map((g) => {
    g.deleteAttribute("uv");
    return paint(g.toNonIndexed(), c);
  });
  return out;
}

export type Built = { scene: THREE.Scene; signs: ReturnType<typeof buildSigns>; dispose: () => void };

export function buildScene(t: Town): Built {
  const scene = new THREE.Scene();
  const sky = css("sky");
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 70, 190);
  scene.add(new THREE.HemisphereLight(css("porcelain"), css("ground"), 1.6));
  const sun = new THREE.DirectionalLight(css("porcelain"), 1.4);
  sun.position.set(-60, 120, 80);
  scene.add(sun);

  const W = t.w / t.upm;
  const H = t.h / t.upm;
  const groundParts: THREE.BufferGeometry[] = [];
  const base = new THREE.PlaneGeometry(W + 400, H + 400);
  base.rotateX(-Math.PI / 2);
  base.translate(W / 2, 0, H / 2);
  base.deleteAttribute("uv");
  groundParts.push(paint(base.toNonIndexed(), css("ground")));
  for (const a of t.areas) groundParts.push(flat(a.p, t.upm, LIFT[a.k], css(AREA[a.k])).toNonIndexed());
  for (const r of t.roads) groundParts.push(...ribbon(r, t.upm, css(ROAD[r.k])));
  const merged = mergeGeometries(groundParts);
  const ground = new THREE.Mesh(subdivide(merged, 10), new THREE.MeshLambertMaterial({ vertexColors: true }));
  merged.dispose();
  groundParts.forEach((g) => g.dispose());
  scene.add(ground);

  const mats: THREE.Material[] = [ground.material as THREE.Material];
  const geos: THREE.BufferGeometry[] = [ground.geometry];
  const bldgs = buildBuildings(t, css);
  scene.add(...bldgs.objects);

  const n = t.trees.length / 2;
  if (n) {
    const trunk = new THREE.CylinderGeometry(0.25, 0.35, 2.4, 6);
    trunk.translate(0, 1.2, 0);
    const leaf = new THREE.IcosahedronGeometry(1.9, 0);
    leaf.translate(0, 3.6, 0);
    const tm = new THREE.MeshLambertMaterial({ color: css("espresso") });
    const lm = new THREE.MeshLambertMaterial({ flatShading: true });
    const trunks = new THREE.InstancedMesh(trunk, tm, n);
    const leaves = new THREE.InstancedMesh(leaf, lm, n);
    const m = new THREE.Matrix4();
    const tint = [css("leaf"), css("leaf"), css("rose"), css("forest")];
    for (let i = 0; i < n; i++) {
      const x = t.trees[i * 2];
      const y = t.trees[i * 2 + 1];
      const s = 0.8 + ((x * 7 + y * 3) % 5) / 10;
      m.makeScale(s, s, s).setPosition(x / t.upm, 0, y / t.upm);
      trunks.setMatrixAt(i, m);
      leaves.setMatrixAt(i, m);
      leaves.setColorAt(i, tint[(x * 3 + y) % 4]);
    }
    scene.add(trunks, leaves);
    mats.push(tm, lm);
    geos.push(trunk, leaf);
  }

  const signs = buildSigns(t, css);
  bendScene(scene);
  if (signs.signs.length) scene.add(...signs.signs);
  return {
    scene,
    signs,
    dispose: () => {
      signs.dispose();
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      bldgs.dispose();
    },
  };
}
