import * as THREE from "three";

/**
 * 동물의 숲식 '굴러가는 통나무' 세상: 카메라에서 멀수록 땅이 아래로 휘어 지평선이 둥글게 넘어감.
 * 멀리 있는 건물이 하늘을 가리지 않고, 가까운 동네만 또렷이 보여 아늑함. 모든 재질의 정점 단계에서
 * 카메라 기준 깊이(z)의 제곱만큼 y 를 내린다(건물 · 길 · 나무 · 간판 · 선이 같이 휨).
 */
export const BEND = 0.0055;

const LINE = "gl_Position = projectionMatrix * mvPosition;";
const BENT = `mvPosition.y -= ${BEND.toFixed(4)} * mvPosition.z * mvPosition.z;\n\t${LINE}`;

export function bend(m: THREE.Material) {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>", THREE.ShaderChunk.project_vertex).split(LINE).join(BENT);
  };
  m.customProgramCacheKey = () => "bend";
}

/** 장면 안 모든 재질을 휘게 */
export function bendScene(scene: THREE.Object3D) {
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (Array.isArray(m)) m.forEach(bend);
    else if (m) bend(m);
  });
}

/** 휜 세상에서 그 자리(m)가 화면 어디(px)에 보이는지 — 2D 캐릭터를 겹칠 자리 */
export function screenOf(cam: THREE.Camera, x: number, y: number, z: number, w: number, h: number) {
  const v = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse);
  v.y -= BEND * v.z * v.z;
  v.applyMatrix4(cam.projectionMatrix);
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
}

/**
 * 휘려면 정점이 촘촘해야 함: 가장 긴 변이 max(m) 보다 긴 삼각형을 그 변 가운데에서 둘로 나눔(정점 색은 그대로 따라감).
 * 바닥(바다 · 땅 · 길처럼 큰 면)에만 씀
 */
export function subdivide(g: THREE.BufferGeometry, max: number) {
  const pos = g.getAttribute("position").array as ArrayLike<number>;
  const col = g.getAttribute("color").array as ArrayLike<number>;
  const P: number[] = [];
  const C: number[] = [];
  const stack: number[][] = [];
  for (let i = 0; i < pos.length; i += 9) stack.push([...Array.from({ length: 9 }, (_, k) => pos[i + k]), ...Array.from({ length: 9 }, (_, k) => col[i + k])]);
  const d = (t: number[], a: number, b: number) => Math.hypot(t[a * 3] - t[b * 3], t[a * 3 + 1] - t[b * 3 + 1], t[a * 3 + 2] - t[b * 3 + 2]);
  while (stack.length) {
    const t = stack.pop() as number[];
    const e = [d(t, 0, 1), d(t, 1, 2), d(t, 2, 0)];
    const m = Math.max(...e);
    if (m <= max || P.length > 3_000_000) {
      P.push(...t.slice(0, 9));
      C.push(...t.slice(9));
      continue;
    }
    const a = e.indexOf(m);
    const b = (a + 1) % 3;
    const c = (a + 2) % 3;
    const mid = (o: number) => [0, 1, 2].map((k) => (t[o + a * 3 + k] + t[o + b * 3 + k]) / 2);
    const v = (o: number, i: number) => t.slice(o + i * 3, o + i * 3 + 3);
    const pm = mid(0);
    const cm = mid(9);
    stack.push([...v(0, a), ...pm, ...v(0, c), ...v(9, a), ...cm, ...v(9, c)]);
    stack.push([...pm, ...v(0, b), ...v(0, c), ...cm, ...v(9, b), ...v(9, c)]);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  out.computeVertexNormals();
  return out;
}
