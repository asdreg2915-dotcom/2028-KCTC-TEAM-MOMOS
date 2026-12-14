// 영도 로스터리 안 캡처: 가게 앞 '들어가기' → 안 → 몇 걸음 → 입구로 돌아와 '나가기'. 서버는 walk-shots.cjs 와 같이 먼저 띄운다.
// node scripts/walk-inside.cjs [접두 번호]
const { chromium, devices } = require("playwright");
const path = require("node:path");

const U = process.env.WALK_URL || "http://localhost:3123";
const PRE = path.join(__dirname, "..", ".preview");
const TAG = process.argv[2] || "inside";
const DB = { version: 1, profiles: [{ id: "p1", name: "산책", createdAt: 1 }], activeProfileId: "p1", sessions: [], plans: [], rsvps: [] };

(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await (await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 2 })).newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(U + "/rules");
  await p.waitForTimeout(2600);
  await p.evaluate((db) => localStorage.setItem("kctc-momos:v1", JSON.stringify(db)), DB);
  await p.goto(U + "/walk");
  await p.waitForTimeout(1800);
  const drag = async (dx, dy, ms) => {
    const box = await p.locator("section[aria-label*='산책 지도']").boundingBox();
    const [cx, cy] = [box.x + box.width / 2, box.y + box.height * 0.6];
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    await p.mouse.move(cx + dx, cy + dy, { steps: 4 });
    await p.waitForTimeout(ms);
    await p.mouse.up();
  };
  const shot = (name) => p.screenshot({ path: `${PRE}/${TAG}-${name}.png` });
  await shot("1-가게앞");
  await p.getByRole("button", { name: "로스터리 들어가기" }).click({ force: true });
  await p.waitForTimeout(300);
  await shot("1b-전환");
  await p.waitForTimeout(600);
  await shot("2-입구");
  console.log("들어가자마자 나가기 버튼:", await p.getByRole("button", { name: "밖으로 나가기" }).isVisible());
  await drag(-30, -70, 3200);
  await p.waitForTimeout(300);
  await shot("3-로스팅");
  // 커피 바: 다시 들어가 입구에서 곧장 위로(키보드)
  await p.getByRole("button", { name: "밖으로 나가기" }).click({ force: true }).catch(() => {});
  await p.reload();
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "로스터리 들어가기" }).click({ force: true });
  await p.waitForTimeout(600);
  await p.locator("section[aria-label*='산책 지도']").focus().catch(() => {});
  await p.keyboard.down("ArrowUp");
  await p.waitForTimeout(7000);
  await p.keyboard.up("ArrowUp");
  await p.waitForTimeout(300);
  await shot("4-커피바");
  await p.getByRole("button", { name: "주문하기" }).click({ force: true });
  await p.waitForTimeout(1500);
  await shot("5-주문");
  await p.getByRole("button", { name: /^▶?\s*아메리카노/ }).click();
  await p.waitForTimeout(1800);
  await shot("6-만드는중");
  await p.waitForTimeout(2700);
  await shot("7-다됐어요");
  await p.waitForTimeout(1400);
  await shot("8-받음");
  await p.reload();
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "로스터리 들어가기" }).click({ force: true });
  await p.waitForTimeout(600);
  await p.getByRole("button", { name: "밖으로 나가기" }).click({ force: true });
  await p.waitForTimeout(800);
  console.log("나가면 다시 가게 앞:", await p.getByRole("button", { name: "로스터리 들어가기" }).isVisible());
  await b.close();
  if (errs.length) {
    console.error("브라우저 오류", errs);
    process.exit(1);
  }
  console.log(`캡처 → ${PRE}/${TAG}-*.png`);
})();
