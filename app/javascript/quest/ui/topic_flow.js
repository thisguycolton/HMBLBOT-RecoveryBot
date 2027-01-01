import { ENCOUNTERS, MERCHANT_PRICE, OPEN_ROAD, APPROACHES, DEFAULT_APPROACH } from "../encounters";
import { describeTool } from "../tools";
import { pickLenses, randomLens, modesForTopic } from "../sharing";
import { voiceTiles } from "./voice_tiles";

// The topic card: ENCOUNTER -> TOPIC -> CHOOSE YOUR PATH -> SHARE (as many people as want to)
// -> CONTINUE. Pass is offered at every step and simply moves the journey on.
// Regular stops open straight on a topic. Only if the room doesn't like it does the approach
// dial come up (safe / curious / risky / chaos); any of them can instead revisit a topic from
// earlier in the journey, as the Memory Stone does.
// Whole-room tiles (Echo Canyon, Bridge of Voices, Weather Vane) live in voice_tiles.js.
//
// deps: {
//   el: { head, icon, label, stage },          card elements
//   iconUrl(name), hex(color),
//   modes: [sharing modes], categories: [...],
//   draw({ categoryId, count, exclude, difficulty }) -> [topics]   (with approved per-topic prompts)
//   fetchTopic(id) -> topic                      one topic as a draw returns it (for revisits)
//   log(kind, fields)                           journey log (structured, no free text)
//   wallet: { coins(), spend(n) -> bool }       trail coins for the merchant
//   usedModes(topicId) -> [mode keys]           lenses already used on this topic
//   earlier() -> [{ topic, category_id, used }]  topics shared earlier this journey, newest first
//   rollReward() -> tool                         what the merchant's offers pay out
//   onResolve({ stop, topic, passed, reward }), onLeave()
// }
const SHARE_SECONDS = 180;
// Card header colours for the whole-room tiles (they keep them whatever topic they draw)
const TILE_HEADS = { echo: "#b4523a", bridge: "#945848", climb: "#7a6a4f", lighthouse: "#3e6f9e", vane: "#6b7a8f" };

export default class TopicFlow {
  constructor(deps) {
    Object.assign(this, deps);
    this.chime = readChime();
  }

  // ---------- entry ----------

  async open(stop, category) {
    this.stop = stop;
    this.category = category;
    this.encounter = ENCOUNTERS[stop.kind] || ENCOUNTERS.topic;
    this.approach = this.encounter.approach;
    this.topic = null;
    this.lens = null;
    this.shares = 0;
    this.turnLogged = false;
    this.pendingReward = null;
    this.stopTimer();
    this.renderHead();
    if (stop.kind !== "help") this.log("encounter", { encounter: stop.kind });

    if (stop.kind === "merchant") return this.showOffer();
    if (stop.kind === "memory") return this.showRevisit({ stone: true });
    if (stop.kind === "echo") return this.showEcho();
    if (stop.kind === "vane") return this.showVane();
    this.loading();
    this.setTopic(await this.drawOne());
    this.log("draw", this.fields({ approach: this.encounter.approach }));
    if (stop.kind === "ghost") return this.showGhost();
    if (stop.kind === "bridge" || stop.kind === "climb") return this.showBridge();
    if (stop.kind === "mystery") {
      // Chaos: the road picks the topic and the way in; the group can still change either
      this.lens = randomLens(this.topicModes());
      return this.showShare();
    }
    this.showLenses();
  }

  close() {
    this.stopTimer();
    this.tileScene?.stop();
  }

  // ---------- stages ----------

  // The topic decides the category shown on the card (icon, name, colour), whatever stop it
  // came from, so the group can always see where it's from
  setTopic(topic) {
    this.topic = topic;
    if (topic?.id) {
      const cat = topic.topic_category_id && (this.allCategories || this.categories || []).find((c) => c.id === topic.topic_category_id);
      this.category = cat || OPEN_ROAD;
    }
    this.renderHead();
  }

  renderHead() {
    const { stop, category } = this;
    const mystery = stop.kind === "mystery";
    const label =
      stop.kind === "help" ? (stop.mode === "merchant" ? "A story for the merchant" : "Calling a friend") :
      this.encounter.label;
    this.el.head.style.background = mystery ? "#e8b33c" : stop.kind === "campfire" ? "#d27d2c" :
      stop.kind === "merchant" ? "#854c30" : stop.kind === "ghost" ? "#3b3f6e" : TILE_HEADS[stop.kind] ||
      (category ? this.hex(category.color) : "#597dce");
    this.el.head.classList.toggle("quest-card-head-dark", mystery);
    const kindIcon = {
      mystery: "icon_interrogation", merchant: "icon_bag", campfire: "icon_light_bulb", ghost: "icon_skull",
      echo: "icon_echo", bridge: "icon_bridge", climb: "icon_pickaxe", lighthouse: "icon_lighthouse", vane: "icon_vane",
    }[stop.kind];
    const showCategory = category && (this.topic || !kindIcon);
    this.el.icon.src = this.iconUrl(showCategory ? category.icon : kindIcon || "icon_path_follow");
    this.el.label.textContent = [label, category?.title].filter(Boolean).join(" · ");
  }

  loading() {
    fill(this.el.stage, h("p", { class: "quest-muted" }, "…"));
  }

  topicHeading(small = false) {
    const { title, subtitle } = displayTopic(this.topic);
    return h("div", { class: small ? "quest-topic quest-topic-small" : "quest-topic" },
      h("p", { class: "quest-topic-title" }, title || "Check-in"),
      subtitle ? h("p", { class: "quest-topic-subtitle" }, subtitle) : null,
    );
  }

  flavor() {
    const lines = this.encounter.lines;
    return lines ? h("p", { class: "quest-flavor" }, lines[Math.floor(Math.random() * lines.length)]) : null;
  }

  reward() {
    if (this.pendingReward?.hidden) return h("p", { class: "quest-reward" }, "Finish this one to earn: ???");
    const item = this.pendingReward || (this.stop.kind === "help" ? this.stop.item : this.stop.reward);
    if (!item) return null;
    const what = typeof item === "string" ? this.itemName(item) : describeTool(item);
    return h("p", { class: "quest-reward" }, `Finish this one to earn: ${what}`);
  }

  // Merchant: three wares, one trail coin each (or on credit). A known topic and a topic from
  // a named category both show their reward; the mystery topic hides both.
  async showOffer() {
    this.loading();
    const [known] = await this.draw({ categoryId: null, count: 1, exclude: this.exclude() });
    const pool = this.categories?.length ? this.categories : [];
    const category = pool[Math.floor(Math.random() * pool.length)] || null;
    const wares = [
      known && { kind: "topic", topic: known, reward: this.rollReward(), title: displayTopic(known).title },
      category && { kind: "category", category, reward: this.rollReward(), title: `A topic from ${category.title}` },
      { kind: "mystery", reward: { hidden: true }, title: "A mystery topic" },
    ].filter(Boolean);

    const coins = this.wallet.coins();
    const price = coins >= MERCHANT_PRICE
      ? `Each costs ${MERCHANT_PRICE} trail coin. You have ${coins}.`
      : "You're out of trail coins. \u201cPay me next time, friend.\u201d";
    this.options = wares.map((w) => () => this.buy(w));
    fill(this.el.stage, 
      this.flavor(),
      h("p", { class: "quest-muted" }, price),
      h("div", { class: "quest-choices" }, ...wares.map((w, i) =>
        choice(i + 1, w.title, w.reward.hidden ? "Reward: ???" : `Reward: ${describeTool(w.reward)}`,
          w.reward.hidden ? this.iconUrl("icon_interrogation") : this.iconUrl(`tool_${w.reward.type}`), () => this.buy(w)))),
      this.footer([this.passButton()]),
    );
  }

  async buy(ware) {
    const paid = this.wallet.spend(MERCHANT_PRICE);
    this.pendingReward = ware.reward;
    if (ware.kind === "topic") {
      this.setTopic(ware.topic);
    } else {
      this.loading();
      const [topic] = await this.draw({ categoryId: ware.category?.id ?? null, count: 1, exclude: this.exclude() });
      if (ware.kind === "category") this.category = ware.category;
      this.setTopic(topic || { id: null, title: ware.category?.title || "Open share", subtitle: "" });
    }
    this.log("draw", this.fields({ approach: "safe", data: { cost: paid ? MERCHANT_PRICE : 0, credit: !paid, ware: ware.kind } }));
    this.showLenses();
  }

  // ---------- choice vs. risk ----------

  // "Not this one?" Only when the room doesn't like the topic it was shown: it picks how much
  // say it wants over the next one. Enter = curious (another random topic from here).
  showDial() {
    const cat = this.category?.title || OPEN_ROAD.title;
    const choose = (a) => () => this.approachWith(a.key, { different: true });
    const shown = this.topic;
    this.options = APPROACHES.map(choose);
    fill(this.el.stage,
      h("div", { class: "quest-dial" },
        h("p", { class: "quest-path-title" }, "Not this one? Say the way in:"),
        h("div", { class: "quest-choices" }, ...APPROACHES.map((a, i) =>
          choice(i + 1, a.key === DEFAULT_APPROACH ? [a.name, keyHint("Enter")] : a.name,
            a.detail(cat) + (a.courage ? " \u00b7 earns Courage" : ""), this.iconUrl(a.icon), choose(a))))),
      this.reward(),
      h("div", { class: "quest-inline-actions" },
        shown ? h("button", { class: "quest-link", type: "button", onclick: () => { this.setTopic(shown); this.showLenses(); } }, "Back to the topic") : null,
        this.revisitLink(() => this.showDial())),
      this.footer([this.passButton()]),
    );
  }

  async approachWith(key, { different = false } = {}) {
    this.approach = key;
    if (key === "safe") return this.showSafe(different && this.topic?.id ? [this.topic.id] : []);
    this.loading();
    this.setTopic(await this.drawOne(different));
    this.log("draw", this.fields({ approach: key }));
    if (key === "chaos") {
      this.lens = randomLens(this.topicModes());
      return this.showShare();
    }
    this.showLenses();
  }

  // SAFE: three topics from this stop's category; the room picks one
  async showSafe(shown = []) {
    this.loading();
    const topics = await this.draw({ categoryId: this.category?.id ?? null, count: 3, exclude: [...this.exclude(), ...shown] });
    if (!topics.length) return this.approachWith(DEFAULT_APPROACH, { different: true });
    const pickTopic = (t) => () => {
      this.setTopic(t);
      this.log("draw", this.fields({ approach: "safe" }));
      this.showLenses();
    };
    this.options = topics.map(pickTopic);
    fill(this.el.stage,
      h("p", { class: "quest-path-title" }, "Choose a topic. Ask the room:"),
      h("div", { class: "quest-choices" }, ...topics.map((t, i) => {
        const { title, subtitle } = displayTopic(t);
        return choice(i + 1, title, subtitle, this.iconUrl(this.category?.icon || OPEN_ROAD.icon), pickTopic(t));
      })),
      h("div", { class: "quest-inline-actions" },
        h("button", { class: "quest-link", type: "button", onclick: () => this.showSafe([...shown, ...topics.map((t) => t.id)]) }, "Three others"),
        h("button", { class: "quest-link", type: "button", onclick: () => this.showDial() }, "Back")),
      this.footer([this.passButton()]),
    );
  }

  // ---------- revisit ----------

  earlierTopics() {
    return (this.earlier?.() || []).filter((e) => e.topic.id !== this.topic?.id);
  }

  revisitLink(back) {
    if (!this.earlierTopics().length) return null;
    return h("button", { class: "quest-link", type: "button", onclick: () => this.showRevisit({ back }) }, "Revisit an earlier topic");
  }

  // Return to a topic from earlier on the road, with a way of sharing it hasn't had yet
  showRevisit({ stone = false, back = null } = {}) {
    const earlier = this.earlierTopics().slice(0, 4);
    if (!earlier.length) {
      // a Memory Stone before anything has been shared: it's just a quiet stop
      return this.approachWith(DEFAULT_APPROACH);
    }
    const go = (e) => () => this.revisit(e);
    this.options = earlier.map(go);
    fill(this.el.stage,
      stone ? this.flavor() : null,
      h("p", { class: "quest-path-title" }, "Return to a topic from earlier on this road"),
      h("div", { class: "quest-choices" }, ...earlier.map((e, i) =>
        choice(i + 1, displayTopic(e.topic).title,
          e.used.length ? `Last time: ${e.used.map((k) => this.modes.find((m) => m.key === k)?.name || k).join(", ")}` : "",
          this.iconUrl("icon_reset"), go(e)))),
      h("p", { class: "quest-muted" }, "Revisiting brings Hope."),
      back ? h("div", { class: "quest-inline-actions" }, h("button", { class: "quest-link", type: "button", onclick: back }, "Back")) : null,
      this.footer([this.passButton()]),
    );
  }

  async revisit(e) {
    this.approach = "revisit";
    this.loading();
    // history keeps titles only; fetch the topic for its current per-topic prompts
    const fresh = e.topic.id && this.fetchTopic ? await this.fetchTopic(e.topic.id).catch(() => null) : null;
    this.setTopic(fresh ? { ...e.topic, ...fresh } : e.topic);
    if (!e.topic.topic_category_id && e.category_id) {
      this.category = (this.allCategories || this.categories || []).find((c) => c.id === e.category_id) || this.category;
      this.renderHead();
    }
    this.log("draw", this.fields({ approach: "revisit" }));
    const modes = this.topicModes();
    const unused = modes.filter((m) => !e.used.includes(m.key));
    this.lens = randomLens(unused.length ? unused : modes);
    this.showShare();
  }

  // Ghost: a risky, voluntary question. Taking it earns a spirit lantern; declining is fine.
  showGhost() {
    this.options = [() => this.showLenses(), () => this.pass()];
    fill(this.el.stage,
      this.flavor(),
      this.topicHeading(),
      this.reward(),
      h("p", { class: "quest-muted" }, "A spirit lantern lights the fog around you for a few stops."),
      this.footer([
        h("button", { class: "quest-btn", type: "button", onclick: () => this.showLenses() }, "Take the ghost's question"),
        h("button", { class: "quest-btn quest-btn-pass", type: "button", onclick: () => this.pass() }, "Not today"),
      ]),
    );
  }

  // The ways to share this topic: per-topic wording applied, switched-off lenses left out
  topicModes() {
    const modes = modesForTopic(this.modes, this.topic);
    return modes.length ? modes : this.modes;
  }

  showLenses() {
    const lenses = pickLenses(this.topicModes(), {
      used: this.topic ? this.usedModes(this.topic.id) : [],
      gentleOnly: !!this.encounter.gentleOnly,
      favor: this.encounter.favor || [],
    });
    this.options = lenses.map((m) => () => this.chooseLens(m));
    const checkIn = this.stop.kind === "campfire"
      ? h("button", { class: "quest-link", type: "button", onclick: () => this.justCheckIn() }, "Skip the topic, just check in")
      : null;

    fill(this.el.stage, 
      this.stop.kind === "campfire" ? this.flavor() : null,
      this.approach === "risky" && this.encounter.dial
        ? h("p", { class: "quest-flavor" }, "The road chose this one. Take it, or pass. Either is fine.") : null,
      this.topicHeading(),
      h("p", { class: "quest-path-title" }, "Choose your path"),
      h("div", { class: "quest-choices" }, ...lenses.map((m, i) =>
        choice(i + 1, m.name, m.prompt, this.iconUrl(this.category?.icon || m.icon_name), () => this.chooseLens(m)))),
      this.reward(),
      h("div", { class: "quest-inline-actions" },
        h("button", { class: "quest-link", type: "button", onclick: () => this.showLenses() }, "Other paths"),
        this.stop.kind === "merchant" || this.approach === "risky" || this.approach === "revisit" ? null :
          // at regular stops, "Different topic" opens the way-in dial (safe / curious / risky / chaos)
          h("button", { class: "quest-link", type: "button", onclick: () => (this.encounter.dial ? this.showDial() : this.redraw()) },
            this.encounter.dial ? "Not this one? Different topic" : "Different topic"),
        checkIn,
        this.encounter.dial ? this.revisitLink(() => this.showLenses()) : null,
      ),
      this.footer([this.passButton()]),
    );
  }

  chooseLens(mode) {
    this.lens = mode;
    this.showShare();
  }

  justCheckIn() {
    this.topic = null;
    this.lens = this.modes.find((m) => m.key === "check_in") || this.modes.find((m) => m.gentle);
    this.showShare();
  }

  async redraw() {
    this.loading();
    this.setTopic(await this.drawOne(true));
    this.log("draw", this.fields({ approach: this.approach, data: { redraw: true } }));
    this.showLenses();
  }

  // nextTurn: someone new has said they'll share, so this turn counts even without the timer
  showShare(nextTurn = false) {
    this.options = [];
    this.timeLeft = SHARE_SECONDS;
    this.turnLogged = false;
    this.turnClaimed = nextTurn;
    this.timerBar = h("div", { class: "quest-timer-fill" });
    this.timerText = h("span", { class: "quest-timer" });
    this.timerButton = h("button", { class: "quest-btn quest-btn-secondary", type: "button", onclick: () => this.toggleTimer() }, "Begin share");
    this.chimeButton = h("button", { class: "quest-link", type: "button", onclick: () => this.toggleChime(), title: "Soft chime at 3 minutes" });

    fill(this.el.stage, 
      this.stop.kind === "lighthouse" ? this.lighthouseMeter() : null,
      this.topicHeading(),
      h("div", { class: "quest-lens-prompt" },
        this.lens?.icon_name ? h("img", { src: this.iconUrl(this.lens.icon_name), alt: "" }) : null,
        h("div", {},
          h("p", { class: "quest-lens-name" }, this.lens?.name || ""),
          h("p", { class: "quest-lens-text" }, this.lens?.prompt || "")),
      ),
      this.reward(),
      h("div", { class: "quest-timer-row" }, this.timerText, this.timerButton, this.chimeButton),
      h("div", { class: "quest-timer-track" }, this.timerBar),
      h("div", { class: "quest-inline-actions" },
        h("button", { class: "quest-link", type: "button", onclick: () => this.changeLens() }, "Choose a different path")),
      this.footer([
        // Always there: anyone moved by the topic says "Lantern" and shares next (L)
        h("button", { class: "quest-btn quest-btn-secondary", type: "button", title: "Someone else wants to share on this topic (L)", onclick: () => this.nextSharer() },
          "Someone else shares \u00b7 say \u201cLantern\u201d"),
        h("button", { class: "quest-btn", type: "button", onclick: () => this.finish() }, "Continue the journey"),
        this.passButton(),
      ]),
    );
    this.renderTimer();
  }

  changeLens() {
    this.stopTimer();
    this.showLenses();
  }

  footer(buttons) {
    return h("div", { class: "quest-card-foot" }, ...buttons);
  }

  passButton() {
    return h("button", { class: "quest-btn quest-btn-pass", type: "button", title: "Some paths aren't ours to walk today.", onclick: () => this.pass() },
      "Pass");
  }

  // ---------- outcomes ----------

  logShare() {
    if (this.turnLogged) return;
    this.turnLogged = true;
    this.shares++;
    this.log("share", this.fields({ sharing_mode_key: this.lens?.key }));
  }

  nextSharer() {
    this.logShare();
    this.stopTimer();
    this.showShare(true);
  }

  finish() {
    // count the current turn if someone claimed it, or if nobody used the timer at all
    if (this.turnClaimed || this.shares === 0) this.logShare();
    this.stopTimer();
    this.onResolve({ stop: this.stop, topic: this.topic, passed: false, reward: this.pendingReward, lit: this.lighthouseLit() });
  }

  pass() {
    this.stopTimer();
    // at a river or cliff, passing means finding another road; a round the room took part in moves on
    if (this.stop.crossing) return this.leaveCrossing(null);
    if (this.voices || this.planks) return this.finishRound();
    if (this.shares === 0) {
      this.log("pass", this.fields({}));
      this.onResolve({ stop: this.stop, topic: this.topic, passed: true, message: "Some paths aren't ours to walk today." });
    } else {
      this.onResolve({ stop: this.stop, topic: this.topic, passed: false, reward: this.pendingReward, lit: this.lighthouseLit() });
    }
  }

  // ---------- timer: quiet, never a buzzer ----------

  toggleTimer() {
    if (this.timerInterval) return this.pauseTimer();
    this.logShare();
    if (this.timeLeft <= 0) this.timeLeft = SHARE_SECONDS;
    this.timerInterval = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft === 0 && this.chime) chime();
      if (this.timeLeft <= 0) this.pauseTimer();
      this.renderTimer();
    }, 1000);
    this.renderTimer();
  }

  pauseTimer() {
    clearInterval(this.timerInterval);
    this.timerInterval = null;
    this.renderTimer();
  }

  stopTimer() {
    clearInterval(this.timerInterval);
    this.timerInterval = null;
  }

  renderTimer() {
    if (!this.timerText) return;
    const t = Math.max(0, this.timeLeft);
    const done = t === 0;
    this.timerText.textContent = done ? "The journey continues…" : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
    this.timerText.classList.toggle("quest-timer-done", done);
    this.timerBar.style.width = `${(100 * (SHARE_SECONDS - t)) / SHARE_SECONDS}%`;
    this.timerButton.textContent = this.timerInterval ? "Pause" : this.turnLogged ? (done ? "More time" : "Resume") : "Begin share";
    this.chimeButton.textContent = this.chime ? "♪ chime on" : "♪ chime off";
  }

  toggleChime() {
    this.chime = !this.chime;
    try { localStorage.setItem("questChime", this.chime ? "on" : "off"); } catch {}
    this.renderTimer();
  }

  // ---------- keyboard: one controller, many people ----------

  handleKey(e) {
    const n = Number(e.key);
    if (n >= 1 && n <= (this.options?.length || 0)) { this.options[n - 1](); return true; }
    if (e.key === "p" || e.key === "P") { this.pass(); return true; }
    if ((e.key === "l" || e.key === "L") && this.timerButton?.isConnected) { this.nextSharer(); return true; }
    if (e.key === "Enter" && this.el.stage.querySelector(".quest-dial")) { this.approachWith(DEFAULT_APPROACH, { different: true }); return true; }
    if (this.tileKey?.(e)) return true;
    if (e.key === " " && this.timerButton?.isConnected) { this.toggleTimer(); return true; }
    if (e.key === "Enter" && this.timerButton?.isConnected) { this.finish(); return true; }
    return false;
  }

  // ---------- helpers ----------

  fields(extra) {
    return { encounter: this.stop.kind, topic_id: this.topic?.id ?? null, approach: this.approach ?? null, ...extra };
  }

  exclude() {
    return this.excludeIds();
  }

  // Curated difficulty is a preference, never a filter: the ghost and a RISKY choice lean deep,
  // a campfire leans gentle. Unset topics count as standard.
  preferredDifficulty() {
    if (["campfire", "bridge", "climb"].includes(this.stop.kind)) return "gentle";
    if (this.stop.kind === "ghost" || this.approach === "risky") return "deep";
    return null;
  }

  async drawOne(different = false) {
    const exclude = this.exclude();
    if (different && this.topic?.id) exclude.push(this.topic.id);
    // the first draw at a mystery or campfire can come from anywhere; after that ("Different
    // topic") the group stays in the category of the topic they were shown
    // (so can RISKY and CHAOS on the dial)
    const anywhere = !different &&
      (["mystery", "campfire", "ghost", "bridge", "climb", "lighthouse"].includes(this.stop.kind) || ["risky", "chaos"].includes(this.approach));
    const categoryId = anywhere ? null : this.category?.id ?? null;
    const [topic] = await this.draw({ categoryId, count: 1, exclude, difficulty: this.preferredDifficulty() });
    return topic || { id: null, title: this.category?.title || "Open share", subtitle: "Share whatever is on your heart today." };
  }
}

// Many library topics were split mid-phrase on import ("Letting Go (of" / "People, Places and
// Things)"). Rejoin them when the title clearly runs on; keep real subtitles ("Step Four" /
// "Made a searching...") separate.
export function displayTopic(topic) {
  const title = topic?.title?.trim() || "";
  const subtitle = topic?.subtitle?.trim() || "";
  if (!subtitle) return { title, subtitle: "" };
  const runsOn = /[(,\-&]$|\b(of|the|and|a|an|to|for|in|on|with|or|my|your|our|is|are)$/i.test(title) || /^[a-z)(]/.test(subtitle);
  return runsOn ? { title: `${title} ${subtitle}`, subtitle: "" } : { title, subtitle };
}

// Replace a container's contents, skipping optional (null) parts
function fill(el, ...children) {
  el.replaceChildren(...children.filter((c) => c != null && c !== false));
}

// Tiny DOM builder: h("p", { class: "x", onclick }, "text", child...)
// A keyboard hint on a button (" · Space"); hidden on touch screens, where it means nothing
export const keyHint = (k) => h("span", { class: "quest-key" }, ` \u00b7 ${k}`);

export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null) continue;
    if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (k === "class") node.className = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}

function choice(n, title, detail, icon, onclick) {
  return h("button", { class: "quest-choice", type: "button", onclick },
    h("span", { class: "quest-choice-key" }, String(n)),
    icon ? h("img", { src: icon, alt: "" }) : null,
    h("span", { class: "quest-choice-text" },
      h("strong", {}, title),
      detail ? h("span", {}, detail) : null),
  );
}

function readChime() {
  try { return localStorage.getItem("questChime") === "on"; } catch { return false; }
}

// A soft two-note chime, generated so there's no jarring buzzer sound file
function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + i * 0.35 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.35 + 1.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.35);
      osc.stop(ctx.currentTime + i * 0.35 + 1.3);
    });
  } catch {}
}

// Echo Canyon, Bridge of Voices, Weather Vane and the Lighthouse meter
Object.assign(TopicFlow.prototype, voiceTiles);
