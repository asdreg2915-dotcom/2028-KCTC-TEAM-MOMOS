// 산책 지도 판: 건물을 놓은 뒤 빈 구획 · 가게 앞 보도 채우기(사용자 요청: 동네마다 밀도 차이 · 다음에 걸어가고 싶은 풍경)
import { hash } from "./town-geom.mjs";

/** 빈 구획 = 쉼터 또는 화단(areas 에 바로 넣음), 나무 자리(gardens = [x, y, ...])와 소품(props) 돌려줌 */
export function fillBlocks({ at, cols, rows, S, M, inner, wetAt, byCell, bldgs, areas, shopish }) {
  // 6) 빈 구획 = 쉼터(포장 + 나무 아래 벤치) 또는 작은 정원(잔디 + 나무 둘 + 벤치) 번갈아.
  //    건물 있는 구획은 뒤쪽 빈 땅에 나무 하나, 가게 앞 보도엔 가끔 가로수 + 벤치
  const gardens = [];
  const props = [];
  const rnd = (a, b) => {
    const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      if (at(i, j) !== "land") continue;
      const x0 = i * S + M, y0 = j * S + M, x1 = (i + 1) * S - M, y1 = (j + 1) * S - M;
      if ([[x0, y0], [x1, y0], [x0, y1], [x1, y1]].some(([x, y]) => wetAt(x, y))) continue;
      if (!byCell.has(j * cols + i)) {
        if (hash(i + 0.3, j) < 0.5) {
          areas.push({ k: "pave", p: [x0, y0, x1, y0, x1, y1, x0, y1] });
          const tx = Math.round(x0 + inner * (hash(j, i + 0.7) < 0.5 ? 0.3 : 0.7)), ty = Math.round(y0 + inner * 0.55);
          gardens.push(tx, ty);
          props.push({ k: "bench", x: tx + (tx < x0 + inner / 2 ? 50 : -50), y: ty + 16 }, { k: "lamp", x: Math.round(x0 + 14), y: Math.round(y1 - 6) });
        } else {
          areas.push({ k: "lawn", p: [x0, y0, x1, y0, x1, y1, x0, y1] });
          gardens.push(Math.round(x0 + inner * 0.28), Math.round(y0 + inner * 0.45), Math.round(x0 + inner * 0.72), Math.round(y0 + inner * 0.85));
          props.push({ k: "bench", x: Math.round(x0 + inner * 0.62), y: Math.round(y0 + inner * 0.5) });
        }
      } else if (rnd(i, j) < 0.45) gardens.push(Math.round(x0 + inner * (rnd(j, i) < 0.5 ? 0.15 : 0.85)), Math.round(y0 + 26));
    }
  // 가게 앞 보도의 가로수 + 그 아래 벤치(모모스 바로 옆 하나는 꼭 — 시작하면 조금 앞에 보이게)
  const front = (b) => [b.p[0], b.p[2], b.p[5]];
  for (const b of bldgs) {
    const [a, z, y1] = front(b);
    if (b.k === "momos") {
      // 가게 앞 보도 오른쪽 끝에 가로수 + 그 아래 벤치(시작하면 조금 앞에 보임, 정문 길은 비움)
      gardens.push(Math.round(z - 10), y1 + 14);
      props.push({ k: "bench", x: Math.round(z - 50), y: y1 + 16 });
    } else if (shopish(b) && hash(a, y1) < 0.22 && z - a > 70 && !bldgs.some((o) => o.k === "momos" && Math.abs(o.p[2] - a) < 160 && o.p[5] === y1)) {
      gardens.push(Math.round(z - 14), y1 + 12);
      if (hash(z, y1) < 0.5) props.push({ k: "bench", x: Math.round(z - 52), y: y1 + 14 });
    }
  }

  return { gardens, props };
}
