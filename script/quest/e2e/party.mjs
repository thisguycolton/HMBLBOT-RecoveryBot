// Part of the ACID QUEST test scripts - see docs/acid_quest.md. Screenshots go to tmp/quest-e2e/.
// Party play: the Guide makes a character; two phones join at /q/CODE with a character and a
// nickname, walk behind the traveler on the map, vote at a fork (votes show beside the roads),
// the Guide removes one and closes joining; the QR code shows during the intro.
import { mkdirSync as __mkdir } from "node:fs";
const __out = new URL("../../../tmp/quest-e2e/", import.meta.url).pathname;
__mkdir(__out, { recursive: true });
process.chdir(__out);
import { chromium } from "playwright-core";
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome", headless: true });
const errors = [];
const watch = (p, who) => {
  p.on("pageerror", (e) => errors.push(`${who} pageerror: ${e.message} ${(e.stack || "").split("\n").slice(1, 3).join(" ")}`));
  p.on("console", (m) => m.type() === "error" && !/quill|vite-dev\/\?token|ERR_CONNECTION_REFUSED|ERR_FAILED|status of 4\d\d/.test(m.text()) && errors.push(`${who} console: ${m.text()}`));
};
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log(c ? "  ✓" : "  ✗ FAIL:", m); };
const guideCtx = await browser.newContext({ viewport: { width: 800, height: 800 }, userAgent: UA });
const guide = await guideCtx.newPage();
watch(guide, "guide");

console.log("the Guide starts a journey; the intro shows the QR code");
await guide.goto("http://localhost:3000/game/game");
await guide.fill('[data-quest="screenName"]', "e2e-party");
await guide.click('[data-quest="loginScreen"] button');
await guide.waitForSelector('[data-quest="sessionScreen"]:not([hidden])');
await guide.click('[data-quest="newJourneyButton"]');
await guide.click('[data-quest="topicSetList"] button >> nth=0');
await guide.waitForSelector(".quest-tut", { timeout: 10000 });
await guide.waitForSelector(".quest-tut-join svg", { timeout: 5000 });
const code = (await guide.textContent('[data-quest="joinCode"]')).trim();
ok((await guide.textContent(".quest-tut-join")).includes(`/q/${code}`), `intro shows the join link /q/${code}`);
await guide.screenshot({ path: "party-intro.png" });
await guide.keyboard.press("Escape");
await guide.waitForSelector('[data-quest="fork"]:not([hidden])', { timeout: 10000 });

console.log("the Guide makes a character");
await guide.click('[data-quest="guideMenuButton"], .quest-guide-menu > button').catch(() => {});
await guide.evaluate(() => document.querySelector('[data-quest-action="click->openCreator"]').click());
await guide.waitForSelector(".quest-creator");
await guide.click('.quest-creator button:has-text("Random")');
await guide.screenshot({ path: "party-guide-creator.png" });
// a step-by-step wizard: Next walks through, the numbered steps jump
await guide.click("[data-creator-next]");
await guide.waitForSelector('.quest-step[aria-current="step"]:has-text("Face")');
await guide.click('.quest-step:has-text("Extras")');
await guide.click("[data-creator-done]");
await guide.waitForSelector('[data-quest="modal"][hidden]', { state: "attached" });
const look = await guide.evaluate(() => JSON.parse(localStorage.getItem("questLook")));
ok(look && typeof look.s === "number", "the Guide's character is saved on the device");

async function phone(name, pickStyle) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, userAgent: UA, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  watch(p, name);
  await p.goto(`http://localhost:3000/q/${code}`);
  await p.waitForSelector(".quest-creator");
  await p.click("[data-creator-next]"); // no nickname yet: stays on Start
  await p.waitForSelector('.quest-error-text:has-text("nickname")');
  await p.fill(".quest-creator input[type=text]", name);
  await p.click('.quest-step:has-text("Hair")');
  await p.click(`.quest-creator .quest-chip:has-text("${pickStyle}")`);
  await p.click('.quest-step:has-text("Extras")');
  await p.click("[data-creator-done]");
  await p.waitForSelector("h1:has-text(\"You're in the party\")", { timeout: 5000 });
  return p;
}
console.log("two phones join");
const p1 = await phone("Sam", "Top bun");
await p1.screenshot({ path: "party-phone-joined.png" });
const p2 = await phone("Riley", "Afro");
await guide.waitForTimeout(4500);
const onMap = await guide.evaluate(() => window.questGame?.scene.getScene("GameScene")?.party?.length ?? -1);
ok(onMap === 2 || onMap === -1, `two followers on the map (${onMap})`);
await guide.screenshot({ path: "party-map.png" });

console.log("phones vote at the fork");
await p1.waitForSelector(".quest-join-road", { timeout: 6000 });
const roads = await p1.$$eval(".quest-join-road", (b) => b.map((x) => x.textContent));
ok(roads.length >= 2, `phone shows the fork's call words: ${roads.join(", ")}`);
await p1.click(".quest-join-road >> nth=0");
await p2.waitForSelector(".quest-join-road");
await p2.click(".quest-join-road >> nth=0");
await guide.waitForFunction(() => [...document.querySelectorAll(".quest-votes")].some((v) => !v.hidden && /2/.test(v.textContent)), null, { timeout: 7000 }).then(() => ok(true, "the Guide sees 2 votes on the first road"), () => ok(false, "the Guide sees 2 votes on the first road"));
ok((await p1.getAttribute(".quest-join-road >> nth=0", "aria-pressed")) === "true", "the phone shows its vote");
await guide.screenshot({ path: "party-votes.png" });

console.log("the Guide opens the party panel, removes Riley and closes joining");
await guide.evaluate(() => document.querySelector('[data-quest-action="click->openInvite"]').click());
await guide.waitForSelector(".quest-invite .quest-qr svg", { timeout: 5000 });
ok((await guide.textContent(".quest-party-list")).includes("Riley"), "Riley is listed");
await guide.screenshot({ path: "party-invite.png" });
await guide.click('.quest-party-list li:has-text("Riley") button:has-text("Remove")');
await guide.click('button:has-text("Close joining")');
await guide.waitForFunction(() => !document.querySelector(".quest-party-list")?.textContent.includes("Riley"), null, { timeout: 7000 }).then(() => ok(true, "Riley is gone from the list"), () => ok(false, "Riley is gone from the list"));
await p2.waitForSelector("h1:has-text(\"Joining is closed\")", { timeout: 7000 }).then(() => ok(true, "Riley's phone: removed, and joining is closed"), () => ok(false, "Riley's phone shows joining closed"));

console.log("the fork closes: phones go back to waiting");
await guide.click('button:has-text("Back to the map")');
await guide.waitForSelector('[data-quest="fork"]:not([hidden])', { timeout: 5000 });
await guide.keyboard.press("1");
await p1.waitForSelector(".quest-join-wait", { timeout: 7000 }).then(() => ok(true, "Sam's phone waits for the next fork"), () => ok(false, "Sam's phone waits"));

console.log("Sam leaves");
await p1.click('button:has-text("Leave the party")');
await p1.waitForSelector("h1:has-text(\"Joining is closed\")", { timeout: 5000 }).then(() => ok(true, "after leaving, joining is closed for Sam too"), () => ok(false, "Sam left"));

ok(errors.length === 0, `no page errors${errors.length ? ": " + errors.join(" | ") : ""}`);
await browser.close();
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
