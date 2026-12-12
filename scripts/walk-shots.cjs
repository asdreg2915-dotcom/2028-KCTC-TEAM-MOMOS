// 산책 지도 캡처: 장소마다 2D · 3D 폰 화면(iPhone 13, 2x)을 .preview/ 에 남기고, 걸어지는지 본다.
// 먼저 `npm run build && PORT=3123 npx next start` 로 서버를 띄운 뒤: node scripts/walk-shots.cjs [접두 번호] [장소 이름…]
// 브라우저 오류가 있으면 끝에 출력하고 종료 코드 1.
const { chromium, devices } = require("playwright");
const path = require("node:path");

const U = process.env.WALK_URL || "http://localhost:3123";
const PRE = path.join(__dirname, "..", ".preview");
const TAG = process.argv[2] || "walk";
const ALL = ["영도점 근처", "온천장점 근처", "마린시티 근처", "도모헌 안", "북항", "온천천"];
const PLACES = process.argv.length > 3 ? process.argv.slice(3) : ALL;
const DB = { version: 1, profiles: [{ id: "p1", name: "산책", createdAt: 1 }], activeProfileId: "p1", sessions: [], plans: [], rsvps: [] };

(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 2 });
  const p = await c.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(U + "/rules");
  await p.waitForTimeout(2600);
  await p.evaluate((db) => localStorage.setItem("kctc-momos:v1", JSON.stringify(db)), DB);
  await p.goto(U + "/walk");
  await p.waitForTimeout(1500);
  const meter = () => p.getByText(/^이동 /).textContent();
  const drag = async (dx, dy, ms) => {
    const box = await p.locator("section[aria-label*='산책 지도']").boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height * 0.7;
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    await p.mouse.move(cx + dx, cy + dy, { steps: 4 });
    await p.waitForTimeout(ms);
    await p.mouse.up();
  };
  for (const name of PLACES) {
    const i = ALL.indexOf(name) + 1;
    // 장소 고르기는 왼쪽 위 알약을 눌러 펼친 목록에서
    if (!(await p.getByRole("button", { name, exact: true }).isVisible())) await p.getByRole("button", { name: /장소 고르기/ }).click();
    await p.getByRole("button", { name, exact: true }).click();
    for (const mode of ["2D", "3D"]) {
      await p.getByRole("button", { name: /보기 고르기/ }).click();
      await p.getByRole("button", { name: mode, exact: true }).click();
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `${PRE}/${TAG}-${i}-${name}-${mode}.png` });
      const before = await meter();
      await drag(0, -60, 1500);
      await p.waitForTimeout(300);
      console.log(`${name} ${mode}: 걸은 거리 ${before} → ${await meter()}`);
    }
    await p.getByRole("button", { name: /보기 고르기/ }).click();
    await p.getByRole("button", { name: "2D", exact: true }).click();
  }
  await b.close();
  if (errs.length) {
    console.error("브라우저 오류", errs);
    process.exit(1);
  }
  console.log(`캡처 → ${PRE}/${TAG}-*.png`);
})();
