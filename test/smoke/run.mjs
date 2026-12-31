// The browser smoke test for the single page app plan: opens the site's everyday pages as a
// visitor, a member and a site admin, on a phone and a computer, and checks each one draws
// without errors. Then it moves around by tapping links and Back/Forward, and checks the shell
// (sidebar and bars) is the same one before and after a move where it should stay put.
//
//   bin/rails smoke:seed            (development database: accounts and a group)
//   ADMIN_EMAILS=smoke-admin@example.com GROUPS_FOR_EVERYONE=1 bin/rails s -p 3000
//   node test/smoke/run.mjs [http://127.0.0.1:3000] [--only=member] [--headed]
//
// Exits 1 if any check fails. Screenshots of failures go to tmp/smoke/.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

// Playwright isn't one of the site's packages (bin/deploy installs those): use one installed
// for this machine (npm i -g playwright && npx playwright install chromium)
let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); } catch {
  console.error("Playwright isn't installed: npm i -g playwright && npx playwright install chromium (and set NODE_PATH to npm root -g)");
  process.exit(2);
}

const args = process.argv.slice(2);
const BASE = (args.find((a) => /^https?:/.test(a)) || "http://127.0.0.1:3000").replace(/\/$/, "");
const ONLY = args.find((a) => a.startsWith("--only="))?.slice(7);
const PASSWORD = process.env.SMOKE_PASSWORD || "smoke-pass-123";
const GROUP = process.env.SMOKE_GROUP || "smoke-test-group";
// The site turns HeadlessChrome away (robot blocking), so look like a normal browser
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

// Pages, and who opens them. bare: the page draws the whole window, no shell.
const PAGES = [
  { path: "/", who: ["visitor", "member", "admin"] },
  { path: "/groups/meetings", who: ["visitor", "member", "admin"] },
  { path: `/groups/${GROUP}`, who: ["visitor", "member", "admin"] },
  { path: "/groups", who: ["admin"] },
  { path: "/groups/find", who: ["admin"] },
  { path: `/groups/${GROUP}/meetings`, who: ["member", "admin"] },
  { path: `/groups/${GROUP}/members`, who: ["admin"] },
  { path: `/groups/${GROUP}/messages`, who: ["admin"] },
  { path: `/groups/${GROUP}/dashboard`, who: ["admin"] },
  { path: `/groups/${GROUP}/manage`, who: ["admin"] },
  { path: `/groups/${GROUP}/page/edit`, who: ["admin"], bare: true },
  { path: "/recovery", who: ["member", "admin"] },
  { path: "/recovery/inventory", who: ["member", "admin"] },
  { path: "/recovery/gratitude", who: ["member", "admin"] },
  { path: "/recovery/steps", who: ["member", "admin"] },
  { path: "/recovery/sponsorship", who: ["member", "admin"] },
  { path: "/people", who: ["member", "admin"] },
  { path: "/people/me/hosting", who: ["member", "admin"] },
  { path: "/people/me/edit", who: ["admin"], bare: true },
  { path: "/users/edit", who: ["member", "admin"] },
  { path: "/library", who: ["visitor", "member", "admin"] },
  { path: "/library/highlights", who: ["member"] },
  { path: "/docs", who: ["visitor", "member"], bare: true },
  { path: "/about", who: ["visitor"], bare: true },
  { path: "/polls", who: ["admin"] },
  { path: "/schedule_polls", who: ["admin"] },
  { path: "/topicificator", who: ["visitor", "member"], bare: true }, // its own top bar (Navbar), not the shell
  { path: "/readings", who: ["visitor", "member"] },
  { path: "/service_readings", who: ["member"] },
  { path: "/privacy", who: ["visitor"] },
  { path: "/terms", who: ["visitor"] },
  { path: "/contact", who: ["visitor"] },
  { path: "/install", who: ["visitor"] },
  { path: "/testflight", who: ["visitor"] },
];

// Moves made by tapping a link on the page (not loading the address). same: the shell must
// be the very same element afterwards. Stage 0: only moves inside one section. The one-app
// router (stage 1) adds moves between sections here.
const MOVES = [
  { who: "member", from: "/recovery", to: "/recovery/inventory", same: true },
  { who: "member", from: "/recovery/inventory", to: "/recovery/gratitude", same: true },
  { who: "admin", from: "/groups", to: `/groups/${GROUP}`, same: true },
  { who: "admin", from: `/groups/${GROUP}`, to: `/groups/${GROUP}/meetings`, same: true },
];

// Console noise that isn't a page failing. A 404 from the API is the empty smoke database
// (no topics or readings); a 404 on a script or style is caught on its own (watch).
const IGNORE = [/Download the React DevTools/, /favicon/, /\[vite\]/, /Failed to load resource.*(sentry|buymeacoffee|bootstrap-icons|fonts\.g)/i, /net::ERR_(NAME_NOT_RESOLVED|INTERNET_DISCONNECTED|CONNECTION_REFUSED|BLOCKED)/, /ERR_TUNNEL_CONNECTION_FAILED/, /status of 40[34]/, /Failed to load topic preview/, /web push|serviceWorker|service worker/i];

const failures = [];
let passed = 0;
mkdirSync("tmp/smoke", { recursive: true });

function fail(label, why, page) {
  failures.push(`${label}: ${why}`);
  console.log(`  ✗ ${label}: ${why}`);
  if (page) return page.screenshot({ path: `tmp/smoke/${label.replace(/[^a-z0-9]+/gi, "_")}.png` }).catch(() => {});
}

async function signIn(context, who) {
  if (who === "visitor") return;
  const page = await context.newPage();
  await page.goto(`${BASE}/users/sign_in`);
  await page.fill('input[type="email"], input[name="user[email]"]', `smoke-${who}@example.com`);
  await page.fill('input[type="password"], input[name="user[password]"]', PASSWORD);
  await Promise.all([page.waitForNavigation({ waitUntil: "domcontentloaded" }), page.locator('form button[type="submit"], form input[type="submit"]').first().click()]);
  if (page.url().includes("/users/sign_in")) throw new Error(`couldn't sign in as ${who}`);
  await page.close();
}

function watch(page) {
  const errors = [];
  page.on("response", (r) => {
    // (/vite-dev/@react-refresh: some old views ask for it in development without a Vite server)
    const path = new URL(r.url()).pathname;
    if (r.status() >= 400 && /\/vite(-dev|-test)?\//.test(path) && !path.endsWith("@react-refresh")) errors.push(`asset ${r.status()}: ${path}`);
  });
  page.on("pageerror", (e) => errors.push(`page error: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const text = m.text();
    if (!IGNORE.some((re) => re.test(text))) errors.push(`console: ${text.slice(0, 200)}`);
  });
  return errors;
}

// The page drew: a title, something in the stage, and the shell unless it's a bare page
async function checkPage(page, { bare }) {
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  const title = await page.title();
  if (!title.trim()) return "no title";
  const drawn = await page.evaluate(() => {
    const roots = [...document.querySelectorAll("body > div[id], body > main, #app-root")];
    return roots.some((el) => el.childElementCount > 0 && el.id !== "shell-ghost" && el.id !== "hb-toasts");
  });
  if (!drawn) return "nothing drew";
  const shell = await page.locator("[data-shell-top]").count();
  if (!bare && !shell) return "no shell (top bar)";
  return null;
}

async function run() {
  const browser = await chromium.launch({ headless: !args.includes("--headed") });
  const roles = ["visitor", "member", "admin"].filter((r) => !ONLY || r === ONLY);
  for (const who of roles) {
    for (const width of ["phone", "computer"]) {
      const context = await browser.newContext(width === "phone"
        ? { viewport: { width: 390, height: 844 }, userAgent: PHONE_UA, isMobile: true, hasTouch: true }
        : { viewport: { width: 1366, height: 900 }, userAgent: UA });
      try { await signIn(context, who); } catch (e) { await fail(`${who}/${width} sign in`, e.message); await context.close(); continue; }
      console.log(`\n${who} on a ${width}`);

      for (const p of PAGES.filter((x) => x.who.includes(who))) {
        const label = `${who}/${width} ${p.path}`;
        const page = await context.newPage();
        const errors = watch(page);
        try {
          const res = await page.goto(BASE + p.path, { waitUntil: "domcontentloaded" });
          if (!res || res.status() >= 400) { await fail(label, `HTTP ${res?.status()}`, page); continue; }
          const problem = await checkPage(page, p);
          if (problem) await fail(label, problem, page);
          else if (errors.length) await fail(label, errors.join(" | "), page);
          else { passed += 1; console.log(`  ✓ ${p.path}`); }
        } catch (e) { await fail(label, e.message.split("\n")[0], page); }
        finally { await page.close(); }
      }

      for (const m of MOVES.filter((x) => x.who === who)) {
        const label = `${who}/${width} move ${m.from} -> ${m.to}`;
        const page = await context.newPage();
        const errors = watch(page);
        try {
          await page.goto(BASE + m.from, { waitUntil: "domcontentloaded" });
          await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
          await page.evaluate(() => { const top = document.querySelector("[data-shell-top]"); if (top) top.__smokeMark = true; window.__smokeNoLoad = true; });
          // Tap a link to it inside the page (any link with that address), the way a person would
          const loaded = await page.evaluate((to) => {
            const a = [...document.querySelectorAll("a[href]")].find((el) => new URL(el.href).pathname === to);
            if (!a) return false;
            a.click();
            return true;
          }, m.to);
          if (!loaded) { await fail(label, "no link to it on the page", page); continue; }
          await page.waitForURL((u) => new URL(u).pathname === m.to, { timeout: 10000 });
          await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
          const kept = await page.evaluate(() => ({
            noLoad: window.__smokeNoLoad === true,
            shell: document.querySelector("[data-shell-top]")?.__smokeMark === true,
          }));
          if (m.same && !kept.noLoad) await fail(label, "the page reloaded instead of moving in place", page);
          else if (m.same && !kept.shell) await fail(label, "the shell was drawn again", page);
          else {
            await page.goBack();
            await page.waitForURL((u) => new URL(u).pathname === m.from, { timeout: 10000 });
            await page.goForward();
            await page.waitForURL((u) => new URL(u).pathname === m.to, { timeout: 10000 });
            const problem = await checkPage(page, {});
            if (problem) await fail(label, `after Back/Forward: ${problem}`, page);
            else if (errors.length) await fail(label, errors.join(" | "), page);
            else { passed += 1; console.log(`  ✓ move ${m.from} -> ${m.to}`); }
          }
        } catch (e) { await fail(label, e.message.split("\n")[0], page); }
        finally { await page.close(); }
      }
      await context.close();
    }
  }
  await browser.close();
  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) { console.log(failures.map((f) => `- ${f}`).join("\n")); process.exit(1); }
}

run().catch((e) => { console.error(e); process.exit(1); });
