// 산책 2D 한 장소 점검 캡처(iPhone 13, 2x): 기본 · 확대 · 조금 걸은 뒤 · 전체 지도.
// 먼저 `npm run build && PORT=3123 npx next start` 로 서버를 띄운 뒤: node scripts/walk-place.cjs <장소 이름 일부> [접두]
const { chromium, devices } = require("playwright");
const path = require("node:path");

const U = process.env.WALK_URL || "http://localhost:3123";
const PRE = path.join(__dirname, "..", ".preview");
const NAME = process.argv[2] || "온천장";
const TAG = process.argv[3] || "place";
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
  await p.getByRole("button", { name: new RegExp(NAME) }).first().click();
  await p.waitForTimeout(2000);
  const stage = p.locator("section[aria-label*='산책 지도']");
  const shot = (n) => p.screenshot({ path: `${PRE}/${TAG}-${n}.png` });
  const drag = async (dx, dy, ms) => {
    const box = await stage.boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height * 0.7;
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    await p.mouse.move(cx + dx, cy + dy, { steps: 4 });
    await p.waitForTimeout(ms);
    await p.mouse.up();
    await p.waitForTimeout(400);
  };
  await shot("1-기본");
  await p.getByRole("button", { name: "확대" }).click();
  await p.waitForTimeout(600);
  await shot("2-확대");
  await p.getByRole("button", { name: /기본 보기|확대/ }).click();
  await p.waitForTimeout(500);
  await drag(60, 0, 1800);
  await shot("3-걸은뒤");
  await drag(0, -60, 1800);
  await shot("4-위로");
  await p.getByRole("button", { name: "전체 지도" }).click();
  await p.waitForTimeout(500);
  await shot("5-전체지도");
  await b.close();
  if (errs.length) {
    console.error("브라우저 오류", errs);
    process.exit(1);
  }
  console.log(`캡처 → ${PRE}/${TAG}-*.png`);
})();
