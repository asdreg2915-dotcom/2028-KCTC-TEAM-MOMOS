// 산책 2D 캡처(폰): 벤치 혼잣말 · 다른 동네들 · 작은 폰. 서버를 먼저 띄우고: WALK_URL=http://localhost:3111 node scripts/walk-live.cjs
const { chromium, devices } = require("playwright");
const U = process.env.WALK_URL || "http://localhost:3123";
const OUT = process.env.OUT || ".preview/";
const DB = { version: 1, activeProfileId: "k", profiles: [{ id: "k", name: "도형", createdAt: 1 }], sessions: [], plans: [], rsvps: [], rooms: [], duels: [] };
(async () => {
  const b = await chromium.launch();
  const open = async (o) => {
    const c = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 2, ...o });
    await c.addInitScript((db) => (localStorage["kctc-momos:v1"] ??= JSON.stringify(db)), DB);
    const p = await c.newPage();
    p.on("pageerror", (e) => console.log("ERR", e.message));
    await p.goto(`${U}/walk`);
    await p.waitForTimeout(6500);
    return p;
  };
  const p = await open({});
  const tap = (n) => p.getByRole("button", { name: n }).first().dispatchEvent("click");
  for (let i = 0; i < 2; i++) await tap("축소"), await p.waitForTimeout(400);
  await p.waitForTimeout(1500);
  const cam = await p.evaluate(() => { const r = document.querySelector('section[aria-label^="산책 지도"] > div').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width }; });
  const k = cam.w / 3000;
  await p.mouse.click(cam.l + 1060 * k, cam.t + 1015 * k);
  await p.waitForTimeout(5000);
  for (let i = 0; i < 2; i++) await tap("확대"), await p.waitForTimeout(300);
  await p.locator(".bubble-in").waitFor({ timeout: 20000 });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${OUT}live-bench.png` });
  for (const name of ["온천장점 근처", "마린시티", "도모헌", "북항", "온천천"]) {
    await tap(/장소 고르기/);
    await p.waitForTimeout(300);
    const btn = p.getByRole("group", { name: "장소" }).getByRole("button", { name: new RegExp(name.split(" ")[0]) }).first();
    await btn.dispatchEvent("click");
    await p.waitForTimeout(5500);
    await p.screenshot({ path: `${OUT}live-${name.split(" ")[0]}.png` });
  }
  const s = await open({ viewport: { width: 320, height: 568 } });
  await s.screenshot({ path: `${OUT}live-320.png` });
  await b.close();
})();
