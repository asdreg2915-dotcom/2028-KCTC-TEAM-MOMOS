// 영도 2D 랜드마크 지도 점검(iPhone 13, 2x): 로스터리 앞 시작 → 축소 → 해안길(탭) → 부산대교 진입 → 핀치(두 손가락) → 로스터리 입장 · 퇴장.
// 먼저 `npm run build && PORT=3123 npx next start` 로 서버를 띄운 뒤: node scripts/walk-flat.cjs [접두]
const { chromium, devices } = require("playwright");
const path = require("node:path");

const U = process.env.WALK_URL || "http://localhost:3123";
const PRE = path.join(__dirname, "..", ".preview");
const TAG = process.argv[2] || "flat";
const DB = { version: 1, profiles: [{ id: "p1", name: "산책", createdAt: 1 }], activeProfileId: "p1", sessions: [], plans: [], rsvps: [] };

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 2 });
  const p = await c.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(U + "/rules");
  await p.waitForTimeout(2600);
  await p.evaluate((db) => localStorage.setItem("kctc-momos:v1", JSON.stringify(db)), DB);
  await p.goto(U + "/walk");
  await p.waitForTimeout(3500);
  const stage = p.locator("section[aria-label*='산책 지도']");
  const shot = (n) => p.screenshot({ path: `${PRE}/${TAG}-${n}.png` });
  const town = await p.evaluate(() => fetch("/walk/yeongdo-2d.json").then((r) => r.json()));
  /** 카메라 · 캐릭터 발 자리 · 화면 위 발 자리 · 걸은 거리 */
  const state = () =>
    stage.evaluate((s) => {
      const cam = s.firstElementChild;
      const m = /scale\(([\d.]+)\) translate3d\((-?[\d.]+)px, (-?[\d.]+)px/.exec(cam.style.transform);
      // 지도 층은 배율 칸(s0) 크기로 그리고 나머지만 transform(축소 깨짐 막기): 캐릭터는 scale(s0) 안쪽 층에
      const inner = cam.children[1];
      const s0 = +/scale\(([\d.]+)\)/.exec(inner.style.transform)[1];
      const h = /translate3d\((-?[\d.]+)px, (-?[\d.]+)px, 0px\) scale\(([\d.]+)\)/.exec(inner.firstElementChild.style.transform);
      const r = s.getBoundingClientRect();
      const [z, cx, cy, hx, hy] = [+m[1] * s0, -m[2] / s0, -m[3] / s0, +h[1] + 40, +h[2] + 76];
      const meters = /이동 ([\d.]+)(k?m)/.exec(s.textContent);
      return { z, cx, cy, left: r.left, top: r.top, hx, hy, sx: Math.round(r.left + (hx - cx) * z), sy: Math.round(r.top + (hy - cy) * z), heroPx: Math.round(80 * +h[3] * z), m: meters ? +meters[1] * (meters[2] === "km" ? 1000 : 1) : 0 };
    });
  const tapWorld = async (x, y) => {
    const s = await state();
    await p.mouse.click(s.left + (x - s.cx) * s.z, s.top + (y - s.cy) * s.z);
  };
  const log = (k, v) => console.log(k, typeof v === "string" ? v : JSON.stringify(v));
  await p.waitForTimeout(700);
  await shot("0-구역이름");
  await p.waitForTimeout(1800);
  const s0 = await state();
  log("시작", s0);
  await shot("1-기본");
  // 축소 버튼 → 멀리 보기(발 자리는 그대로여야 함)
  for (let i = 0; i < 7; i++) {
    await p.getByRole("button", { name: "축소" }).click();
    await p.waitForTimeout(250);
  }
  await p.waitForTimeout(900);
  const s1 = await state();
  log("축소 후", s1);
  log("축소 중 발 자리 이동(px)·거리 변화", { foot: Math.hypot(s1.sx - s0.sx, s1.sy - s0.sy), m: s1.m - s0.m, worldMoved: Math.hypot(s1.hx - s0.hx, s1.hy - s0.hy) });
  await shot("2-축소");
  for (let i = 0; i < 7; i++) {
    await p.getByRole("button", { name: "확대" }).click();
    await p.waitForTimeout(250);
  }
  await p.waitForTimeout(900);
  // 해안길: 걷는 길 점을 따라 화면 안 곳만 탭
  const route = town.stroll.route;
  let leg = 1;
  for (let n = 0; n < 40 && leg < route.length; n++) {
    const s = await state();
    if (Math.hypot(s.hx - route[leg][0], s.hy - route[leg][1]) < 50) {
      leg++;
      continue;
    }
    const [tx, ty] = route[leg];
    const d = Math.hypot(tx - s.hx, ty - s.hy);
    const k = Math.min(1, 200 / d);
    await tapWorld(s.hx + (tx - s.hx) * k, s.hy + (ty - s.hy) * k);
    await p.waitForTimeout(1300);
    if (n === 3) await shot("3-해안길");
  }
  const s2 = await state();
  log("해안길 끝(부산대교 착지 근처)", s2);
  // 부산대교 위로: 다리 선을 따라 물 위 점으로
  const gap = (r) => Math.min(...r.p.filter((_, i) => !(i % 2)).map((x, i) => Math.hypot(x - s2.hx, r.p[i * 2 + 1] - s2.hy)));
  const br = town.roads.filter((r) => r.b).sort((a, z) => gap(a) - gap(z))[0];
  // 다리 선 위를 120단위마다 점으로 → 착지 쪽에서 먼 쪽으로 차례로 탭(사람처럼 다리 위만)
  const verts = [];
  for (let i = 0; i < br.p.length; i += 2) verts.push([br.p[i], br.p[i + 1]]);
  if (Math.hypot(verts[0][0] - s2.hx, verts[0][1] - s2.hy) > Math.hypot(verts.at(-1)[0] - s2.hx, verts.at(-1)[1] - s2.hy)) verts.reverse();
  const samples = [];
  for (let i = 1; i < verts.length; i++) {
    const n = Math.ceil(Math.hypot(verts[i][0] - verts[i - 1][0], verts[i][1] - verts[i - 1][1]) / 120);
    for (let k = 0; k < n; k++) samples.push([verts[i - 1][0] + ((verts[i][0] - verts[i - 1][0]) * k) / n, verts[i - 1][1] + ((verts[i][1] - verts[i - 1][1]) * k) / n]);
  }
  let si = samples.reduce((b, q, i) => (Math.hypot(q[0] - s2.hx, q[1] - s2.hy) < Math.hypot(samples[b][0] - s2.hx, samples[b][1] - s2.hy) ? i : b), 0);
  for (let n = 0; n < 5 && si < samples.length - 2; n++) {
    si = Math.min(samples.length - 1, si + 2);
    const s = await state();
    const [cx, cy] = [s.left + (samples[si][0] - s.cx) * s.z, s.top + (samples[si][1] - s.cy) * s.z];
    if (n < 3) console.log("다리 탭", Math.round(cx), Math.round(cy), await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + "." + String(e.className).slice(0, 40) : "-"; }, [cx, cy]));
    await tapWorld(...samples[si]);
    await p.waitForTimeout(1300);
  }
  const s3 = await state();
  log("다리 위", { ...s3, 착지에서: Math.round(Math.hypot(s3.hx - s2.hx, s3.hy - s2.hy) / 6) + "m" });
  await shot("4-다리");
  // 두 손가락 핀치(벌림 → 오므림): 걷기 입력이 같이 발동하지 않아야(캐릭터 그림 좌표가 그대로)
  const cdp = await c.newCDPSession(p);
  const pinch = async (from, to) => {
    const s = await state();
    const [x, y] = [s.left + 190, s.top + 260];
    const tp = (d) => [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: tp(from) });
    for (let i = 1; i <= 8; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: tp(from + ((to - from) * i) / 8) });
      await p.waitForTimeout(30);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await p.waitForTimeout(900);
  };
  await p.waitForTimeout(2500);
  const a = await state();
  await pinch(120, 40);
  const bz = await state();
  log("핀치 오므림", { z: [a.z, bz.z], worldMoved: Math.hypot(bz.hx - a.hx, bz.hy - a.hy), foot: Math.hypot(bz.sx - a.sx, bz.sy - a.sy), m: bz.m - a.m, heroPx: [a.heroPx, bz.heroPx] });
  await shot("5-핀치축소");
  await pinch(40, 120);
  const cz = await state();
  log("핀치 벌림", { z: cz.z, worldMoved: Math.hypot(cz.hx - bz.hx, cz.hy - bz.hy), m: cz.m - bz.m });
  // 로스터리 앞으로 돌아가 입장 · 퇴장
  const mo = town.bldgs.find((x) => x.id === "momos");
  // 멀리 본 채로 로스터리 앞을 한 번 탭 → 길찾기로 걸어 돌아감(바다를 질러가지 않음) → 다시 확대
  const [tx, ty] = [(mo.p[0] + mo.p[2]) / 2, mo.p[5] + 30];
  for (let i = 0; i < 7; i++) await p.getByRole("button", { name: "축소" }).click();
  await p.waitForTimeout(800);
  await tapWorld(tx, ty);
  for (let n = 0; n < 40; n++) {
    await p.waitForTimeout(1000);
    const s = await state();
    if (Math.hypot(tx - s.hx, ty - s.hy) < 60) break;
  }
  for (let i = 0; i < 7; i++) await p.getByRole("button", { name: "확대" }).click();
  await p.waitForTimeout(900);
  log("돌아온 거리(m)", (await state()).m);
  const enter = p.getByRole("button", { name: "로스터리 들어가기" });
  log("가게 앞 들어가기 버튼", await enter.isVisible());
  await enter.click({ force: true });
  await p.waitForTimeout(1200);
  const exit = p.getByRole("button", { name: "밖으로 나가기" });
  log("안: 나가기 버튼", await exit.isVisible());
  await exit.click({ force: true });
  await p.waitForTimeout(1500);
  const s4 = await state();
  log("나온 뒤 = 로스터리 앞", Math.hypot(s4.hx - s0.hx, s4.hy - s0.hy) < 5);
  await b.close();
  if (errs.length) {
    console.error("브라우저 오류", errs);
    process.exit(1);
  }
  console.log(`캡처 → ${PRE}/${TAG}-*.png`);
})();
