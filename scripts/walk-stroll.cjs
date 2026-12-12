// 영도 30초 산책 점검(iPhone 13, 2x): 시작 → 물가로 탭 → 물가 따라 탭 → 벤치 탭(앉기). 설명 없이 첫 탭으로 움직이는지도 확인.
// 먼저 `npm run build && PORT=3123 npx next start` 로 서버를 띄운 뒤: node scripts/walk-stroll.cjs [접두]
const { chromium, devices } = require("playwright");
const path = require("node:path");

const U = process.env.WALK_URL || "http://localhost:3123";
const PRE = path.join(__dirname, "..", ".preview");
const TAG = process.argv[2] || "stroll";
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
  await p.waitForTimeout(1500);
  await p.getByRole("button", { name: /장소 고르기/ }).click();
  await p.getByRole("button", { name: /영도/ }).first().click();
  await p.waitForTimeout(3000);
  const stage = p.locator("section[aria-label*='산책 지도']");
  const shot = (n) => p.screenshot({ path: `${PRE}/${TAG}-${n}.png` });
  /** 그림 좌표 → 화면 좌표(카메라 transform 을 읽어서), 캐릭터 자리 */
  const state = () =>
    stage.evaluate((s) => {
      const cam = s.firstElementChild;
      const m = /scale\(([\d.]+)\) translate3d\((-?[\d.]+)px, (-?[\d.]+)px/.exec(cam.style.transform);
      const h = /translate3d\((-?[\d.]+)px, (-?[\d.]+)px/.exec(cam.children[1].style.transform);
      const r = s.getBoundingClientRect();
      return { z: +m[1], cx: -m[2], cy: -m[3], left: r.left, top: r.top, hx: +h[1] + 40, hy: +h[2] + 76 };
    });
  const tapWorld = async (x, y) => {
    const s = await state();
    await p.mouse.click(s.left + (x - s.cx) * s.z, s.top + (y - s.cy) * s.z);
  };
  const s0 = await state();
  await shot("1-시작");
  // 물가 쪽(북쪽 물양장) 길을 한 번 탭
  await tapWorld(2112, 1712);
  await p.waitForTimeout(600);
  const s1 = await state();
  console.log("첫 탭으로 움직임:", Math.hypot(s1.hx - s0.hx, s1.hy - s0.hy) > 5, `(${s0.hx},${s0.hy}) → (${s1.hx},${s1.hy})`);
  await p.waitForTimeout(2600);
  await shot("2-물가");
  // 그다음은 사람처럼 화면에 보이는 곳만 탭: 코스 다음 점 쪽으로 화면 안(최대 260단위 앞)
  const ROUTE = [[2112, 1708], [1180, 2064], [904, 2214], [728, 2336]];
  let leg = 1;
  for (let n = 0; n < 12; n++) {
    const s = await state();
    if (Math.hypot(s.hx - ROUTE[leg][0], s.hy - ROUTE[leg][1]) < 40) leg++;
    if (leg >= ROUTE.length - 1 && Math.hypot(s.hx - 728, s.hy - 2336) < 300) break;
    const [tx, ty] = ROUTE[leg];
    const d = Math.hypot(tx - s.hx, ty - s.hy);
    const k = Math.min(1, 260 / d);
    await tapWorld(s.hx + (tx - s.hx) * k, s.hy + (ty - s.hy) * k);
    await p.waitForTimeout(700);
    if (n === 2) await shot("3-물따라-걷는중");
    await p.waitForTimeout(800);
  }
  await tapWorld(728, 2316);
  for (let i = 0; i < 30 && !(await p.getByRole("button", { name: "일어나기" }).isVisible()); i++) await p.waitForTimeout(500);
  console.log("벤치에 앉음:", await p.getByRole("button", { name: "일어나기" }).isVisible(), JSON.stringify(await state()));
  await p.waitForTimeout(3000);
  await shot("4-벤치");
  await b.close();
  if (errs.length) {
    console.error("브라우저 오류", errs);
    process.exit(1);
  }
  console.log(`캡처 → ${PRE}/${TAG}-*.png`);
})();
