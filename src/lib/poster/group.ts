/**
 * 단체 사진 = '오늘 함께 연습했어요' 인증: 머리글(브랜드 · 날짜 · 함께한 사람 수) + 사람 배치 4가지.
 * 등수는 넣지 않는다(이름 · 기록만, 순서도 이름순). 나란히 서기 · 다같이 점프 · 둘러앉기 · 단체 셀카
 */
import { brand, caption, mmss, type Pen, type Person, plate, type PosterData, shadow, stand, text, type Theme } from "./kit";
import { back, type Scene } from "./scenes";

export type GroupPose = "line" | "jump" | "circle" | "selfie";
export const GROUP_POSES: { id: GroupPose; name: string }[] = [
  { id: "line", name: "나란히 서기" },
  { id: "jump", name: "다같이 점프" },
  { id: "circle", name: "둘러앉기" },
  { id: "selfie", name: "단체 셀카" },
];

const head = (d: PosterData) => `${d.date} · ${d.setCount}세트`;

/** 캐릭터 아래 이름표: 이름 · 기록 (등수 없음) */
function tag(p: Pen, person: Person, cx: number, y: number, t: Theme, w: number, s = 1) {
  plate(p, cx, y - 40 * s, w - 12, 112 * s, t);
  text(p, person.name, cx, y + 4 * s, { size: 34 * s, color: t.ink, align: "center", max: w - 12 });
  text(p, `${person.correct}/${person.graded} · ${mmss(person.timeMs)}`, cx, y + 48 * s, { size: 30 * s, color: t.ink, align: "center", num: true, alpha: 0.75 });
}

export function group(p: Pen, d: PosterData, t: Theme, pose: GroupPose, scene: Scene) {
  const story = p.h > 1500;
  const people = [...d.people].sort((a, b) => a.name.localeCompare(b.name, "ko")).slice(0, 8);
  // 사람들이 딛는 바닥선: 이름표 자리를 남기고 아래쪽에
  const ground = p.h - (story ? 470 : 330) - (d.caption.trim() ? 110 : 0);
  back(p, scene, t, ground);

  let y = story ? 150 : 80;
  brand(p, t, y);
  y += story ? 160 : 120;
  text(p, `${people.length}명이 함께 연습했어요`, p.w / 2, y, { size: 56, color: t.ink, align: "center" });
  text(p, `${head(d)}${d.teamRate !== null ? ` · 팀 정답률 ${d.teamRate}%` : ""}`, p.w / 2, y + 56, {
    size: 32,
    color: t.ink,
    align: "center",
    weight: 600,
    alpha: 0.8,
  });
  const room = ground - (y + 110); // 머리글 아래 ~ 바닥선 사이 높이

  if (pose === "line") {
    const cols = people.length <= 4 ? people.length : Math.ceil(people.length / 2);
    const rows = Math.ceil(people.length / cols);
    const cell = Math.min(story ? 340 : 280, (p.w - 100) / cols, rows > 1 ? room / 2 - 40 : room);
    people.forEach((m, i) => {
      const r = Math.floor(i / cols);
      const inRow = Math.min(cols, people.length - r * cols);
      const cx = p.w / 2 + ((i % cols) - (inRow - 1) / 2) * cell;
      // 두 줄이면 뒷줄은 조금 위 · 작게, 이름표는 앞줄 아래 한 번에
      const feet = ground - (rows - 1 - r) * (cell * 0.55);
      const size = cell * (r < rows - 1 ? 0.85 : 1);
      shadow(p, cx, feet, size * 0.6, "pen");
      stand(p, m.id, cx, feet, size);
    });
    names(p, people, t, ground);
  }

  if (pose === "jump") {
    // 다같이 점프: 한 사람씩 엇갈려 높이 떠 있고, 바닥에는 작아진 그림자
    const n = people.length;
    const cell = Math.min(story ? 320 : 260, (p.w - 80) / Math.min(n, 4) + (n > 4 ? 40 : 0));
    const cols = n <= 4 ? n : Math.ceil(n / 2);
    people.forEach((m, i) => {
      const r = Math.floor(i / cols);
      const inRow = Math.min(cols, n - r * cols);
      const cx = p.w / 2 + ((i % cols) - (inRow - 1) / 2) * (p.w - 80) / cols;
      const feet = ground - (cols > 1 && r === 0 && n > 4 ? cell * 0.5 : 0);
      const up = (i % 2 ? 0.35 : 0.6) * cell;
      shadow(p, cx, feet, cell * 0.35, "pen");
      stand(p, m.id, cx, feet - up, cell * (n > 4 && r === 0 ? 0.85 : 1), i % 2 ? 8 : -8);
    });
    names(p, people, t, ground);
  }

  if (pose === "circle") {
    // 돗자리에 동그랗게 앉은 모습: 타원 위에 뒤(작게)부터 앞(크게) 순서로
    const n = people.length;
    const rx = p.w * 0.33;
    const ry = Math.min(150, room * 0.25);
    const cy = ground - ry * 1.2; // 앞줄 발이 바닥선 조금 위
    const spots = people.map((m, i) => {
      const a = Math.PI / 2 + (i / n) * Math.PI * 2;
      return { m, i, x: p.w / 2 + Math.cos(a) * rx, y: cy - Math.sin(a) * ry * -1 };
    });
    spots.sort((a, b) => a.y - b.y);
    const base = Math.min(300, room * 0.55);
    for (const s of spots) {
      const near = (s.y - (cy - ry)) / (2 * ry || 1); // 0 = 뒤, 1 = 앞
      const size = base * (0.7 + 0.3 * near);
      shadow(p, s.x, s.y, size * 0.55, "pen");
      stand(p, s.m.id, s.x, s.y, size, (s.x - p.w / 2) / 60);
    }
    names(p, people, t, ground);
  }

  if (pose === "selfie") {
    // 셀카: 크게 겹쳐 서서 화면을 꽉 채움, 가운데 사람이 제일 앞
    const n = people.length;
    const size = Math.min(story ? 520 : 420, room * 0.9, (p.w / Math.min(n, 4)) * 1.4);
    const order = people.map((m, i) => ({ m, i })).sort((a, b) => b.i - a.i);
    for (const { m, i } of order) {
      const side = i === 0 ? 0 : (i % 2 ? -1 : 1) * Math.ceil(i / 2);
      const cx = p.w / 2 + side * size * 0.42;
      const lift = Math.abs(side) * size * 0.12;
      stand(p, m.id, cx, ground - lift, size * (1 - Math.abs(side) * 0.08), side * 6);
    }
    names(p, people, t, ground);
  }

  caption(p, d.caption, t, p.h - (story ? 150 : 90));
}

/** 바닥선 아래 이름표 줄: 이름순 '이름 · 8/8 · 7:35' 를 두 줄까지 */
function names(p: Pen, people: Person[], t: Theme, y: number) {
  const per = people.length <= 4 ? people.length : Math.ceil(people.length / 2);
  const w = (p.w - 80) / per;
  people.forEach((m, i) => {
    const r = Math.floor(i / per);
    const inRow = Math.min(per, people.length - r * per);
    const cx = p.w / 2 + ((i % per) - (inRow - 1) / 2) * w;
    tag(p, m, cx, y + 70 + r * 130, t, w, people.length > 4 ? 0.85 : 1);
  });
}
