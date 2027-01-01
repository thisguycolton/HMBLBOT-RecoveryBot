// Part of the ACID QUEST test scripts - see docs/acid_quest.md. Screenshots and generated
// files go to tmp/quest-e2e/.
// Voice tiles: Crossroads Chorus forks (call words, two roads, More roads, Tie), the optional
// approach dial, Echo Canyon, Bridge / Climb of Voices (rivers and cliffs only), Lighthouse (+ "Someone else shares" for
// everyone) and Weather Vane.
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
await page.addInitScript(() => localStorage.setItem("questIntro", "off")); // the one-minute intro has its own test
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message + " " + (e.stack || "").split("\n").slice(1, 3).join(" ")));
page.on("console", (m) => m.type() === "error" && !/quill|vite-dev\/\?token|ERR_CONNECTION_REFUSED|ERR_FAILED/.test(m.text()) && errors.push("console: " + m.text()));
const ok = (c, m) => console.log(c ? "  ✓" : "  ✗ FAIL:", m);
const csrf = () => page.evaluate(() => document.querySelector('meta[name="csrf-token"]').content);
const NAME = "e2e-voice";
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
let rows = await forkRows();
console.log("fork:", rows);
ok(rows.length <= 2, "Crossroads Chorus puts at most two roads to the room");
ok(rows.some((r) => /Echo Canyon/.test(r)), "the first roads include Echo Canyon");
const words = await page.$$eval(".quest-call-word", (w) => w.map((x) => x.textContent));
ok(words.length === rows.length && new Set(words).size === words.length && words.every((w) => /^[A-Z' 0-9]+$/.test(w)), `each road has its own call word: ${words.join(", ")}`);
ok(/On three, say the one you want|Say the word/.test(await page.textContent('[data-quest="fork"]')), "the fork asks the room to say a word");
await page.screenshot({ path: "v0-fork-chorus.png" });

await pick("Echo Canyon");
ok(await page.$(".quest-echo-scene"), "Echo Canyon card, drawn in pixels");
for (let i = 0; i < 4; i++) { await page.keyboard.press(" "); await page.waitForTimeout(120); }
ok(/4 echoes/.test(await stage()), "Space counts a voice (4 echoes)");
await page.screenshot({ path: "v1-echo.png" });
await page.keyboard.press("Enter");
await backToFork();
ok((await resource("Connection")).trim() === "1", "the round adds Connection");

console.log("handcrafted board: topic, a river, lighthouse, vane");
const base = { version: 3, used_topic_ids: [], history: [{ kind: "echo", topic_id: null, passed: false }], coins: 1, tools: [], resources: { connection: 1 } };
const board = {
  "0,0": { type: "start", visited: true },
  "0,-1": { type: "path" }, "0,-2": { type: "path" }, "0,-3": { type: "topic", kind: "topic", category_id: null, visited: false },
  "1,0": { type: "path" }, "2,0": { type: "ford", axis: "h", crossing: "2,0" }, "3,0": { type: "ford", axis: "h", crossing: "2,0" }, "4,0": { type: "topic", kind: "campfire", visited: false },
  "-1,0": { type: "path" }, "-2,0": { type: "path" }, "-3,0": { type: "path" }, "-4,0": { type: "path" }, "-5,0": { type: "topic", kind: "lighthouse", visited: false },
  "0,1": { type: "path" }, "0,2": { type: "path" }, "0,3": { type: "path" }, "0,4": { type: "path" }, "0,5": { type: "path" }, "0,6": { type: "topic", kind: "vane", visited: false },
};
await load({ ...base, current_position: { x: 0, y: 0 }, grid: board });
await backToFork();
rows = await forkRows();
ok(rows.length === 2 && /More roads \(2\)/.test(await page.textContent('[data-quest="fork"]')), `two roads plus "More roads (2)": ${rows.join(" | ")}`);
await page.keyboard.press("m");
rows = await forkRows();
ok(rows.length === 4, "M shows every road");
await page.screenshot({ path: "v2-fork-more.png" });

console.log("the dial is optional: a stop opens on its topic");
await pick("Open Road");
ok(!(await page.$(".quest-dial")), "no dial up front");
ok(await page.$(".quest-path-title:has-text('Choose your path')"), "straight to the ways to share");
const first = await page.textContent(".quest-topic-title");
await page.click('button:has-text("Not this one? Different topic")');
await page.waitForSelector(".quest-dial");
ok(/Not this one\? Say the way in/.test(await stage()), "the dial comes up only when asked");
await page.screenshot({ path: "v3-dial.png" });
await page.click('button:has-text("Back to the topic")');
await page.waitForSelector(".quest-path-title:has-text('Choose your path')");
ok((await page.textContent(".quest-topic-title")) === first, `back to the same topic (${first})`);
await page.click('button:has-text("Not this one? Different topic")');
await page.waitForSelector(".quest-dial");
await page.keyboard.press("Enter");
await page.waitForSelector(".quest-path-title:has-text('Choose your path')");
ok((await page.textContent(".quest-topic-title")) !== first, "Curious from the dial draws a different topic");
await page.keyboard.press("1");
await page.waitForSelector(".quest-lens-prompt");
ok(await page.$('button:has-text("Someone else shares")'), "'Someone else shares' is always offered (no lantern needed)");
await page.keyboard.press("l");
await page.waitForSelector(".quest-lens-prompt");
await page.click('button:has-text("Continue the journey")');
await backToFork();

console.log("bridge of voices: only at a river");
await page.keyboard.press("m").catch(() => {});
ok((await forkRows()).some((r) => /Campfire.*river to cross/.test(r)), "the road over the river says so");
await pick("river to cross");
ok(await page.$(".quest-bridge"), "a river on the road opens the Bridge of Voices");
ok(/Bridge of Voices/.test(await page.textContent('[data-quest="modalCategory"]')), "card header names the bridge");
ok(await page.$('button:has-text("Cross the bridge")[disabled]'), "you can't cross before it's built");
await page.click('button:has-text("Find another road")');
await backToFork();
ok((await saved()).game_state.grid["2,0"].type === "ford", "turning back leaves the river as it is");
await reopen();
await backToFork();
await page.keyboard.press("m").catch(() => {});
await pick("river to cross");
ok(/Saying \u201cpass\u201d lays one too/.test(await stage()), "a pass lays a plank too");
await page.keyboard.press("Enter"); await page.waitForTimeout(150);
ok(await page.$(".quest-bridge"), "Enter doesn't cross an unbuilt bridge");
for (let i = 0; i < 5; i++) {
  await page.keyboard.press(" "); await page.waitForTimeout(120);
  if (i === 2) { await page.waitForTimeout(100); await page.screenshot({ path: "v4-bridge-half.png" }); }
}
ok(/The bridge holds/.test(await stage()), "five planks build the bridge");
await page.waitForTimeout(1600); // the traveler starts across
await page.screenshot({ path: "v4-bridge.png" });
await page.keyboard.press("Enter");
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Campfire")', { timeout: 10000 });
ok(true, "built, the group walks over the river to the campfire");
let river = (await saved()).game_state.grid;
ok(river["2,0"].type === "bridge" && river["3,0"].type === "bridge", `both river cells became a bridge: ${river["2,0"].type}/${river["3,0"].type}`);
await reopen();
await backToFork();

console.log("lighthouse");
await page.keyboard.press("m").catch(() => {});
await pick("Lighthouse");
await page.keyboard.press("1");
await page.waitForSelector(".quest-lamps");
ok((await page.$$(".quest-lamp.is-lit")).length === 1, "first voice lights one lamp");
await page.keyboard.press("l"); await page.waitForTimeout(150);
await page.keyboard.press("l"); await page.waitForTimeout(150);
ok((await page.$$(".quest-lamp.is-lit")).length === 3, "three voices light three lamps");
await page.screenshot({ path: "v5-lighthouse.png" });
await page.click('button:has-text("Continue the journey")');
await backToFork();
ok(/lighthouse blazes/i.test(await page.textContent('[data-quest="toast"]')), "the lighthouse lights");
await page.waitForTimeout(500);
await page.screenshot({ path: "v6-lit-map.png" });

console.log("weather vane");
await page.keyboard.press("m").catch(() => {});
await pick("Weather Vane");
ok((await page.$$(".quest-weather .quest-choice")).length === 5, "five weather words");
await page.screenshot({ path: "v7-vane.png" });
await page.keyboard.press("4");
await page.waitForSelector(".quest-weather-picked");
await page.keyboard.press("Enter");
await backToFork();
ok(await page.$(".quest-sky.quest-sky-stormy:not([hidden])"), "the map turns stormy");
ok(/Stormy/.test(await page.textContent('[data-quest="items"]')), "the HUD shows the sky");
await page.waitForTimeout(600);
await page.screenshot({ path: "v8-stormy.png" });

console.log("saved state and stats");
const s = await saved();
const gs = s.game_state;
ok(gs.grid["-5,0"].lit === true, "the lit lighthouse is saved");
ok(gs.weather?.kind === "stormy" && gs.weather.left === 3, `weather saved: ${JSON.stringify(gs.weather)}`);
const journey = await page.evaluate(async (id) => (await fetch(`/api/v1/quest_sessions/${id}/journey`)).json(), session.id);
const st = journey.stats || journey.summary?.stats || {};
ok(st.rounds_together >= 2, `rounds logged: ${st.rounds_together}`);
ok(st.connections_made >= 3, `connection from rounds + lighthouse: ${st.connections_made}`);
ok(st.hope_found >= 1, `hope from the weather vane: ${st.hope_found}`);

console.log("climb of voices: only at a steep cliff");
await load({ ...base, current_position: { x: 0, y: 0 }, tools: [{ type: "rope", uses: 1 }], grid: {
  "0,0": { type: "start", visited: true },
  "1,0": { type: "path" }, "2,0": { type: "climb", axis: "h", crossing: "cliff" }, "3,0": { type: "path" }, "4,0": { type: "topic", kind: "campfire", visited: false },
  "0,1": { type: "path" }, "0,2": { type: "climb", axis: "v", crossing: "cliff" }, "0,3": { type: "path" }, "0,4": { type: "topic", kind: "echo", visited: false },
} });
await backToFork();
rows = await forkRows();
ok(rows.filter((r) => /steep climb/.test(r)).length === 2 && !rows.some((r) => /needs/.test(r)), `cliffs need no rope: ${rows.join(" | ")}`);
await pick("Campfire");
ok(await page.$(".quest-cliff"), "a cliff on the road opens the Climb of Voices");
ok(/Climb of Voices/.test(await page.textContent('[data-quest="modalCategory"]')), "card header names the climb");
ok(await page.$('button:has-text("Climb with the rope instead")'), "a rope offers a quicker way up");
for (let i = 0; i < 5; i++) {
  await page.keyboard.press(" "); await page.waitForTimeout(120);
  if (i === 1) { await page.waitForTimeout(900); await page.screenshot({ path: "v9-climb-half.png" }); }
}
ok(/The pick reaches the top/.test(await stage()), "five voices move the pick to the top");
await page.waitForTimeout(3000); // the traveler climbs over the top
await page.screenshot({ path: "v9-climb.png" });
await page.keyboard.press("Enter");
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Campfire")', { timeout: 10000 });
let cliff = (await saved()).game_state;
ok(cliff.grid["2,0"].type === "ladder" && cliff.grid["0,2"].type === "climb", `only the climbed cliff became a ladder: ${cliff.grid["2,0"].type}/${cliff.grid["0,2"].type}`);
ok((cliff.tools || []).some((t) => t.type === "rope"), "climbing together keeps the rope");
await reopen();
await backToFork();
await pick("Echo");
await page.click('button:has-text("Climb with the rope instead")');
await page.waitForSelector('[data-quest="modalCategory"]:has-text("Echo")', { timeout: 10000 });
cliff = (await saved()).game_state;
ok(cliff.grid["0,2"].type === "ladder" && !(cliff.tools || []).some((t) => t.type === "rope" && t.uses > 0), "the rope gets them up and is spent");

console.log("tie takes the gentler road");
await load({ ...base, current_position: { x: 0, y: 0 }, grid: {
  "0,0": { type: "start", visited: true },
  "1,0": { type: "path" }, "2,0": { type: "path" }, "3,0": { type: "topic", kind: "ghost", visited: false },
  "-1,0": { type: "path" }, "-2,0": { type: "path" }, "-3,0": { type: "topic", kind: "campfire", visited: false },
} });
await backToFork();
await page.keyboard.press("t");
await page.waitForSelector('[data-quest="modal"]:not([hidden])', { timeout: 10000 });
ok(/Campfire/.test(await page.textContent('[data-quest="modalCategory"]')), "tie picked the campfire over the ghost");

console.log("errors:", errors.length ? errors : "none");
await browser.close();
