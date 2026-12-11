// 산책 그림 지도 캡처: 장소마다 폰 화면(iPhone 13, 2x)과 지도 전체 그림을 .preview/ 에 남긴다.
// 먼저 `npm run build && PORT=3123 npx next start` 로 서버를 띄운 뒤: node scripts/walk-shots.cjs [접두 번호]
// 브라우저 오류가 있으면 끝에 출력하고 종료 코드 1.
const { chromium, devices } = require("playwright");
const path = require("node:path");

const U = process.env.WALK_URL || "http://localhost:3123";
const PRE = path.join(__dirname, "..", ".preview");
const TAG = process.argv[2] || "walk";
const PLACES = ["영도점 근처", "온천장점 근처", "마린시티 근처", "도모헌 안", "북항", "온천천"];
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
  const q = await b.newPage({ viewport: { width: 1400, height: 1800 }, deviceScaleFactor: 0.6 });
  for (const [i, name] of PLACES.entries()) {
    await p.getByRole("button", { name, exact: true }).click();
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${PRE}/${TAG}-폰-${i + 1}-${name}.png` });
    const html = await p.evaluate(() => {
      const cam = document.querySelector('section[aria-label^="산책 지도"] > div');
      const css = [...document.styleSheets].map((s) => { try { return [...s.cssRules].map((r) => r.cssText).join("\n"); } catch { return ""; } }).join("\n");
      return `<style>${css}</style><div style="position:relative;width:${cam.style.width};height:${cam.style.height}">${cam.innerHTML}</div>`;
    });
    await q.setContent(`<!doctype html><html><body style="margin:0">${html}</body></html>`);
    await q.waitForTimeout(300);
    await q.evaluate(() => { const h = document.querySelector("body > div > div"); if (h) h.style.transform = "translate(-9999px,0)"; });
    await q.screenshot({ path: `${PRE}/${TAG}-전체-${i + 1}-${name}.png`, fullPage: true });
  }
  // 걸어지는지: 화면을 누른 채 위로 2초 끌기(조이스틱) → 걸은 m 가 늘어야 함
  const before = await p.getByText(/^\d+m$/).textContent();
  const box = await p.locator('section[aria-label^="산책 지도"]').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height * 0.7;
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx, cy - 60, { steps: 4 });
  await p.waitForTimeout(2000); await p.mouse.up();
  const after = await p.getByText(/^\d+m$/).textContent();
  console.log(`걸은 거리 ${before} → ${after}`);
  await b.close();
  if (errs.length) { console.error("브라우저 오류", errs); process.exit(1); }
  console.log(`캡처 → ${PRE}/${TAG}-*.png`);
})();
