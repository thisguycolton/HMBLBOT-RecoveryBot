// Part of the ACID QUEST test scripts - see docs/acid_quest.md. Screenshots and generated
// files go to tmp/quest-e2e/.
// The castle dungeon: the castle road joining the fork after ~22 minutes, the Guide's skip
// (Shift+C), the door (full or short run), all six rooms and their games, closing and
// resuming mid-run, skipping rooms, and the chest's legendary tool.
import { mkdirSync as __mkdir } from "node:fs";
const __out = new URL("../../../tmp/quest-e2e/", import.meta.url).pathname;
__mkdir(__out, { recursive: true });
process.chdir(__out);
import { chromium } from "playwright-core";
const W = 1280, H = 800;
// CHROME_PATH runs it with a Chromium build instead of installed Google Chrome
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome", headless: true });
const page = await browser.newPage({
  viewport: { width: W, height: H },
  userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
});
// the intro stays off until its own part at the end (sessionStorage questIntroTest)
await page.addInitScript(() => (sessionStorage.getItem("questIntroTest") ? localStorage.removeItem("questIntro") : localStorage.setItem("questIntro", "off")));
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message + " " + (e.stack || "").split("\n").slice(1, 3).join(" ")));
page.on("console", (m) => m.type() === "error" && !/quill|vite-dev\/\?token|ERR_CONNECTION_REFUSED|ERR_FAILED/.test(m.text()) && errors.push("console: " + m.text()));
const ok = (c, m) => console.log(c ? "  ✓" : "  ✗ FAIL:", m);
const csrf = () => page.evaluate(() => document.querySelector('meta[name="csrf-token"]').content);
const NAME = "e2e-dungeon";
const forkRows = () => page.$$eval(".quest-fork-row", (r) => r.map((x) => x.innerText.replace(/\s+/g, " ")));
const stage = () => page.textContent('[data-quest="cardStage"]');
const resource = (name) => page.textContent(`[data-quest="items"] [title="${name}"]`);
let session;

async function login() {
  await page.goto("http://localhost:3000/game/game");
  await page.fill('[data-quest="screenName"]', NAME);
  await page.click('[data-quest="loginScreen"] button');
  await page.waitForSelector('[data-quest="sessionScreen"]:not([hidden])');
}
async function getSession(code) {
  return page.evaluate(async ({ code, name }) => {
    const p = (await (await fetch("/api/v1/quest_players")).json()).find((p) => p.screen_name === name);
    return (await (await fetch(`/api/v1/quest_players/${p.id}/quest_sessions`)).json()).find((s) => s.join_code === code);
  }, { code, name: NAME });
}
async function load(state) {
  await page.goto("http://localhost:3000/game/game"); // fresh page: no pending saves from the last board
  await page.waitForTimeout(300);
  await page.evaluate(async ({ id, state, token }) => fetch(`/api/v1/quest_sessions/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", "X-CSRF-Token": token }, body: JSON.stringify({ game_state: state }) }), { id: session.id, state, token: await csrf() });
  await login();
  await page.click(`.quest-session-open:has-text("${session.join_code}")`);
  await page.waitForSelector("canvas");
  await page.waitForTimeout(1500);
}
async function reopen() {
  await login();
  await page.click(`.quest-session-open:has-text("${session.join_code}")`);
  await page.waitForSelector("canvas");
  await page.waitForTimeout(1500);
}
async function saved() {
  await page.goto("http://localhost:3000/game/game"); // leaving the board saves it
  await page.waitForTimeout(800);
  return page.evaluate(async (id) => (await fetch(`/api/v1/quest_sessions/${id}`)).json(), session.id);
}
const pick = async (label) => {
  const rows = await forkRows();
  const i = rows.findIndex((r) => r.includes(label));
  ok(i >= 0, `fork offers ${label}`);
  await page.keyboard.press(String(i + 1));
  await page.waitForSelector('[data-quest="modal"]:not([hidden])', { timeout: 10000 });
  await page.waitForTimeout(400);
};
const backToFork = () => page.waitForSelector('[data-quest="fork"]:not([hidden])', { timeout: 8000 });

console.log("a new journey opens at Echo Canyon");
await login();
await page.click('[data-quest="newJourneyButton"]');
await page.click('[data-quest="topicSetList"] button:has-text("Micah")');
await page.waitForSelector("canvas");
await backToFork();
session = await getSession(await page.textContent('[data-quest="joinCode"]'));

const flat = {
  "0,0": { type: "start", visited: true },
  "1,0": { type: "path" }, "2,0": { type: "path" }, "3,0": { type: "topic", kind: "topic", category_id: null, visited: false },
  "-1,0": { type: "path" }, "-2,0": { type: "path" }, "-3,0": { type: "topic", kind: "campfire", visited: false },
};
const base = { version: 3, used_topic_ids: [], history: [{ kind: "echo", topic_id: null, passed: false }], coins: 0, tools: [], current_position: { x: 0, y: 0 }, grid: flat };
const heading = () => page.textContent('[data-quest="modalCategory"]');
const voices = async (n) => { for (let i = 0; i < n; i++) { await page.keyboard.press(" "); await page.waitForTimeout(150); } };

console.log("the castle calls after about 22 minutes");
await load({ ...base, play_seconds: 5 * 60 });
await backToFork();
ok(!(await forkRows()).some((r) => /The Castle/.test(r)), "no castle road early on");
ok(/5m/.test(await page.textContent('[data-quest="items"]')), "the HUD shows the journey's minutes");
await load({ ...base, play_seconds: 23 * 60 });
await backToFork();
let rows = await forkRows();
ok(/The Castle/.test(rows[0] || ""), `the castle road leads the fork: ${rows.join(" | ")}`);

console.log("the Guide skips to the castle");
await page.keyboard.press("Shift+C");
await page.waitForSelector('[data-quest="modal"]:not([hidden])', { timeout: 10000 });
await page.waitForTimeout(500);
ok(/Castle Dungeon/.test(await heading()), "Shift+C opens the dungeon door");
ok(await page.$('button:has-text("Full run")') && await page.$('button:has-text("Short run")'), "full and short runs offered");
await page.screenshot({ path: "d0-door.png" });
await page.keyboard.press("1");
await page.waitForSelector(".quest-dungeon-scene");
ok(/1 of 6 · The Portcullis/.test(await heading()), `room 1: ${await heading()}`);
await page.waitForFunction(() => !/…/.test(document.querySelector(".quest-topic-title")?.textContent || "…"), null, { timeout: 8000 }).catch(() => {});
ok(!/…/.test(await page.textContent(".quest-topic-title")), `a topic goes round: ${await page.textContent(".quest-topic-title")}`);
ok(await page.$('button:has-text("Next room")[disabled]'), "the next room waits for the gate");
await voices(4);
ok(/portcullis is up/.test(await stage()), "four voices raise the portcullis");
await page.waitForTimeout(1800);
await page.screenshot({ path: "d1-portcullis.png" });
await page.keyboard.press("Enter");

await page.waitForSelector('[data-quest="modalCategory"]:has-text("Torch Hall")');
await voices(2);
await page.waitForTimeout(700);
await page.screenshot({ path: "d2-torches-half.png" });
console.log("closing mid-run keeps the place");
await page.click('[data-quest-action="click->closeModal"]');
await backToFork();
await page.keyboard.press("Shift+C");
await page.waitForSelector('[data-quest="modal"]:not([hidden])');
await page.waitForTimeout(300);
ok(/Room 2 of 6/.test(await stage()), "the door remembers the room");
await page.keyboard.press("Enter");
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Torch Hall")');
await voices(4);
ok(/hall is lit/.test(await stage()), "four voices light the hall");
await page.waitForTimeout(800);
await page.screenshot({ path: "d2-torches.png" });
await page.keyboard.press("Enter");

console.log("the rune lock");
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Rune Lock")');
const solve = async (len) => {
  await page.waitForFunction((n) => (document.querySelector(".quest-dungeon-scene")?.dataset.runes || "").length === n, len, { timeout: 8000 });
  await page.waitForFunction(() => /On three, call them back/.test(document.querySelector(".quest-tile-count")?.textContent || ""), null, { timeout: 10000 });
  const seq = await page.$eval(".quest-dungeon-scene", (c) => c.dataset.runes);
  return seq;
};
let seq = await solve(3);
const wrong = String(((Number(seq[0]) + 1) % 4) + 1);
await page.keyboard.press(wrong);
await page.waitForTimeout(200);
ok(/Not quite/.test(await stage()), `a wrong rune replays the sequence (${seq} pressed ${wrong}: ${(await stage()).slice(-160)} ${errors.join(";")})`);
seq = await solve(3);
await page.screenshot({ path: "d3-runes.png" });
for (const r of seq) { await page.keyboard.press(String(Number(r) + 1)); await page.waitForTimeout(120); }
seq = await solve(4);
for (const r of seq) { await page.keyboard.press(String(Number(r) + 1)); await page.waitForTimeout(120); }
await page.waitForTimeout(300);
ok(/stone door grinds open/.test(await stage()), "two locks solved open the door");
await page.waitForTimeout(1500);
await page.screenshot({ path: "d3-runes-open.png" });
await page.keyboard.press("Enter");

console.log("the sleeping dragon");
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Sleeping Dragon")');
await voices(2);
await page.waitForTimeout(900);
await page.screenshot({ path: "d4-dragon.png" });
await voices(2);
ok(/dragon is snoring/.test(await stage()), "four quiet voices send it to sleep");
await page.waitForTimeout(2500);
await page.screenshot({ path: "d4-dragon-past.png" });
await page.keyboard.press("Enter");

console.log("the treasure scales");
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Treasure Scales")');
for (const k of ["ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowRight"]) { await page.keyboard.press(k); await page.waitForTimeout(150); }
await page.waitForTimeout(900);
await page.screenshot({ path: "d5-scales.png" });
await page.keyboard.press("w");
ok(/it is!/.test(await stage()), `the heavier side wins: ${(await stage()).match(/[A-Z][a-z ]+ it is!/)?.[0]}`);
await page.keyboard.press("Enter");

console.log("the shadow knight and the chest");
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Shadow Knight")');
await voices(3);
await page.waitForTimeout(600);
await page.screenshot({ path: "d6-knight.png" });
await voices(2);
ok(/shadow breaks/.test(await stage()), "five beams break the shadow");
await page.keyboard.press("Enter");
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Treasure")');
await page.waitForTimeout(1500);
ok(/Inside: .*legendary/i.test(await stage()), `the chest: ${(await stage()).match(/Inside:[^.]*/)?.[0]}`);
await page.screenshot({ path: "d7-chest.png" });
await page.keyboard.press("2");
await backToFork();
ok((await page.$$(".quest-slot-legendary")).length === 1, "the legendary tool is in the toolbar");
ok(!(await forkRows()).some((r) => /The Castle/.test(r)), "the castle stops calling once the run is done");
const s = await saved();
ok(s.game_state.dungeon?.done === true && s.game_state.dungeon.rooms.length === 6, "the finished run is saved");
const journey = await page.evaluate(async (id) => (await fetch(`/api/v1/quest_sessions/${id}/journey`)).json(), session.id);
const st = journey.stats || journey.summary?.stats || {};
ok(st.rounds_together >= 6, `six dungeon rounds logged: ${st.rounds_together}`);

console.log("short run, rooms skipped");
await load({ ...base, play_seconds: 40 * 60 });
await backToFork();
await page.click('[data-quest="guideMenuButton"]');
await page.click('[data-quest-action="click->skipToCastle"]');
await page.waitForSelector('[data-quest="modal"]:not([hidden])');
await page.waitForTimeout(300);
ok(await page.$('button.quest-btn:not(.quest-btn-secondary):has-text("Short run")'), "40 minutes in, the short run is suggested");
await page.keyboard.press("Enter");
await page.waitForSelector(".quest-dungeon-scene");
ok(/1 of 3/.test(await heading()), "the short run has three rooms");
for (let i = 0; i < 3; i++) { await page.keyboard.press("n"); await page.waitForTimeout(400); }
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Treasure")');
ok(true, "skipping every room still reaches the chest");
await page.keyboard.press("1");
const ended = await page.waitForSelector('[data-quest="summary"]:not([hidden])', { timeout: 10000 }).then(() => true, () => false);
ok(ended, "ending from the chest shows Quest Complete");

console.log("the one-minute intro");
await page.evaluate(() => sessionStorage.setItem("questIntroTest", "1"));
await login();
await page.click('[data-quest="newJourneyButton"]');
await page.click('[data-quest="topicSetList"] button:has-text("Micah")');
await page.waitForSelector(".quest-tut", { timeout: 10000 });
ok(/Welcome to ACID QUEST/.test(await page.textContent(".quest-tut")), "a new journey opens with the intro");
ok(!(await page.$('[data-quest="fork"]:not([hidden])')), "the fork waits for the intro");
await page.waitForTimeout(1200);
await page.screenshot({ path: "t1-welcome.png" });
const titles = [];
for (let i = 0; i < 5; i++) {
  titles.push(await page.textContent(".quest-tut-title"));
  await page.waitForTimeout(i === 1 || i === 3 || i === 4 ? 2600 : 500);
  await page.screenshot({ path: `t${i + 1}-slide.png` });
  await page.keyboard.press(i < 4 ? "ArrowRight" : " ");
}
ok(titles.length === 5 && new Set(titles).size === 5, `five slides: ${titles.join(" / ")}`);
ok(!(await page.$(".quest-tut")), "the last slide starts the journey");
await backToFork();
ok(true, "then the first fork comes up");
await page.click('[data-quest="guideMenuButton"]');
await page.click('[data-quest-action="click->howToPlay"]');
await page.waitForSelector(".quest-tut");
ok(true, "the Guide menu replays it");
await page.keyboard.press("Escape");
ok(!(await page.$(".quest-tut")), "Esc skips it");

console.log("errors:", errors.length ? errors : "none");
await browser.close();
