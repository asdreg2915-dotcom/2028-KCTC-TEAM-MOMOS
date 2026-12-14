// 산책 2D 걷는 중 프레임 시간 재기(버벅임 점검): 장소마다 4초 동안 오른쪽 · 아래로 걸으며 requestAnimationFrame 간격을 모아
// 평균 · 95번째 · 최악 · 33ms 넘은 프레임 수를 찍음. CPU 4배 느리게(폰 흉내). node scripts/walk-perf.cjs [장소 이름…]
const { chromium, devices } = require("playwright");
const U = process.env.WALK_URL || "http://localhost:3123";
const NAMES = process.argv.slice(2).length ? process.argv.slice(2) : ["영도점", "온천장점"];
const DB = { version: 1, profiles: [{ id: "p1", name: "산책", createdAt: 1 }], activeProfileId: "p1", sessions: [], plans: [], rsvps: [] };
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 2 });
  const p = await c.newPage();
  const cdp = await c.newCDPSession(p);
  await p.goto(U + "/rules");
  await p.waitForTimeout(2600);
  await p.evaluate((db) => localStorage.setItem("kctc-momos:v1", JSON.stringify(db)), DB);
  await p.goto(U + "/walk");
  await p.waitForTimeout(1500);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Performance.enable");
  const met = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  for (const name of NAMES) {
    await p.getByRole("button", { name: /장소 고르기/ }).click();
    await p.getByRole("button", { name: new RegExp(name) }).first().click();
    await p.waitForTimeout(5000);
    await p.evaluate(() => {
      window.__f = [];
      window.__lt = [];
      window.__po?.disconnect();
      window.__po = new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(e.duration)));
      window.__po.observe({ type: "longtask" });
      let last = performance.now();
      const loop = (t) => { window.__f.push(t - last); last = t; if (window.__f.length < 2000) window.__rq = requestAnimationFrame(loop); };
      window.__rq = requestAnimationFrame(loop);
    });
    const m0 = await met();
    const d0 = await p.locator("text=/이동 /").first().textContent();
    const box = await p.locator("section[aria-label*='산책 지도']").boundingBox();
    const [cx, cy] = [box.x + box.width / 2, box.y + box.height * 0.6];
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    await p.mouse.move(cx + 60, cy + 40, { steps: 4 });
    await p.waitForTimeout(2000);
    await p.mouse.move(cx - 60, cy + 40, { steps: 4 });
    await p.waitForTimeout(2000);
    await p.mouse.up();
    const f = await p.evaluate(() => (cancelAnimationFrame(window.__rq), window.__f.slice(2)));
    const lt = await p.evaluate(() => window.__lt);
    const m1 = await met();
    const ms = (k) => Math.round((m1[k] - m0[k]) * 1000);
    console.log(name, d0, "→", await p.locator("text=/이동 /").first().textContent(), `스크립트 ${ms("ScriptDuration")}ms 레이아웃 ${ms("LayoutDuration")}ms 스타일 ${ms("RecalcStyleDuration")}ms 작업 ${ms("TaskDuration")}ms 레이아웃횟수 ${m1.LayoutCount - m0.LayoutCount}`);
    const s = [...f].sort((a, b) => a - b);
    const avg = f.reduce((a, b) => a + b, 0) / f.length;
    console.log(name, `프레임 ${f.length} 평균 ${avg.toFixed(1)}ms p95 ${s[Math.floor(s.length * 0.95)].toFixed(1)} 최악 ${s.at(-1).toFixed(0)} 33ms초과 ${f.filter((x) => x > 33).length} 긴작업 ${lt.length}개 합 ${Math.round(lt.reduce((a, b) => a + b, 0))}ms 최장 ${Math.round(Math.max(0, ...lt))}ms`);
  }
  await b.close();
})();
