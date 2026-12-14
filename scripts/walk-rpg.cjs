// 산책 2D(귀여운 MMORPG 풍) 모든 장소 점검 캡처(iPhone 13, 2x): 기본 · 최대 축소(깨짐 확인) · 자전거(홀수 번째는 킥보드) 타고 가는 중.
// 먼저 `npm run build && PORT=3123 npx next start` 로 서버를 띄운 뒤: node scripts/walk-rpg.cjs [장소 이름 일부…]
const { chromium, devices } = require("playwright");
const path = require("node:path");

const U = process.env.WALK_URL || "http://localhost:3123";
const PRE = path.join(__dirname, "..", ".preview");
const NAMES = process.argv.slice(2).length ? process.argv.slice(2) : ["영도점", "온천장점", "마린시티", "도모헌", "북항", "온천천"];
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
  const stage = p.locator("section[aria-label*='산책 지도']");
  const feet = () => p.evaluate(() => {
    const r = document.querySelector("section[aria-label*='산책 지도'] .w-20")?.getBoundingClientRect();
    return r ? [Math.round(r.x + r.width / 2), Math.round(r.bottom)] : null;
  });
  // 캐릭터(발 위 몸통 가운데)를 톡 → 머리 위 이동수단 고리
  const tapHero = async () => {
    const r = await p.evaluate(() => {
      const b = document.querySelector("section[aria-label*='산책 지도'] .w-20")?.getBoundingClientRect();
      return b && [b.x + b.width / 2, b.y + b.height * 0.55];
    });
    await p.mouse.click(r[0], r[1]);
    await p.waitForTimeout(600);
  };
  for (const [i, name] of NAMES.entries()) {
    await p.getByRole("button", { name: /장소 고르기/ }).click();
    await p.getByRole("button", { name: new RegExp(name) }).first().click();
    await p.waitForTimeout(2500);
    const tag = `rpg${i + 1}`;
    // 처음 들어설 때 마을 이름이 떠 있음(1-기본) → 사라진 뒤 아이템 칸을 열어 둔 모습(0-아이템)
    await p.screenshot({ path: `${PRE}/${tag}-1-기본.png` });
    await p.waitForTimeout(2000);
    await tapHero();
    await p.screenshot({ path: `${PRE}/${tag}-0-고리.png` });
    await p.getByRole("button", { name: "걷기", exact: true }).click({ force: true });
    for (let k = 0; k < 9; k++) await p.getByRole("button", { name: "축소" }).click();
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${PRE}/${tag}-2-축소.png` });
    for (let k = 0; k < 9; k++) await p.getByRole("button", { name: "확대" }).click();
    await p.waitForTimeout(1500);
    await tapHero();
    await p.getByRole("button", { name: i % 2 ? "킥보드" : "자전거", exact: true }).click({ force: true });
    const box = await stage.boundingBox();
    const f0 = await feet();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height * 0.6;
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    await p.mouse.move(cx + 70, cy + 10, { steps: 4 });
    await p.waitForTimeout(1400);
    await p.screenshot({ path: `${PRE}/${tag}-3-${i % 2 ? "킥보드" : "자전거"}.png` });
    await p.mouse.up();
    const m = await p.locator("text=/이동 /").first().textContent();
    console.log(name, "발", f0, "이동", m);
  }
  await b.close();
  if (errs.length) {
    console.error("브라우저 오류", errs);
    process.exit(1);
  }
  console.log(`캡처 → ${PRE}/rpg*-*.png`);
})();
