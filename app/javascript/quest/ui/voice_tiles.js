import { BRIDGE_PLANKS, LIGHTHOUSE_VOICES, WEATHER } from "../encounters";
import { F, XF } from "../world/tiles";
import sheetUrl from "../assets/classic_rpg.png";
import extraUrl from "../assets/classic_rpg_extra.png";
import { h } from "./topic_flow";

// Whole-room tiles for a Zoom screenshare: the Guide's screen is the board and the room's voices
// are the controller. Everyone gets a few seconds instead of one person getting three minutes.
//
// Rules that keep them safe for a meeting:
//   - nothing anyone says is typed in, stored or logged; the Guide only taps how many voices
//     there were (and never who), or which word was heard most
//   - saying "pass" counts exactly like speaking (a Bridge plank is a plank either way)
//   - the round is logged as one structured "round" entry: which tile, nothing about people
//
// Mixed into TopicFlow (see the bottom of topic_flow.js), so `this` is the open card.
export const voiceTiles = {
  // ---------- Echo Canyon: everyone says one word for how they're arriving ----------

  showEcho() {
    this.voices = 0;
    this.options = [];
    const canyon = h("div", { class: "quest-echo", "aria-hidden": "true" }, h("span", { class: "quest-echo-core" }));
    const count = h("p", { class: "quest-tile-count" }, "Listening…");
    this.tileAction = () => {
      this.voices++;
      count.textContent = `${this.voices} ${this.voices === 1 ? "echo" : "echoes"}`;
      const ring = h("span", { class: "quest-echo-ring" });
      canyon.append(ring);
      setTimeout(() => ring.remove(), 1600);
    };
    this.renderTile(
      this.flavor(),
      bigAsk("Everyone: say one word for how you're arriving today."),
      h("p", { class: "quest-muted" }, "Unmute and say it, or just listen. Tap Echo for each voice. Words aren't written down."),
      canyon,
      count,
      this.footer([
        h("button", { class: "quest-btn quest-btn-secondary", type: "button", title: "Space or E", onclick: () => this.tileAction() }, "Echo \u00b7 Space"),
        h("button", { class: "quest-btn", type: "button", onclick: () => this.finishRound() }, "Continue the journey"),
        this.passButton(),
      ]),
    );
  },

  // ---------- Bridge of Voices: a plank for every voice, "pass" included ----------
  // ... and its hiking twin, the Climb of Voices: every voice moves the hiking pick a foothold up
  // the cliff. They come up only where the road crosses a river or a steep cliff
  // (stop.crossing): built, the group crosses; a boat or rope gets them over instead; "Find
  // another road" turns back. (Older journeys may still have plain bridge stops.)

  showBridge() {
    const climb = this.stop.kind === "climb";
    const words = climb ? CLIMB_WORDS : BRIDGE_WORDS;
    const crossing = !!this.stop.crossing;
    this.planks = 0;
    this.pendingReward = null;
    this.options = [];
    const deck = climb
      ? h("canvas", { class: "quest-bridge quest-cliff", width: CLIFF_COLS * TILE, height: CLIFF_ROWS * TILE, "aria-hidden": "true" })
      : h("canvas", { class: "quest-bridge", width: BRIDGE_COLS * TILE, height: 3 * TILE, "aria-hidden": "true" });
    if (climb) this.startCliff(deck);
    else this.startBridge(deck);
    const status = h("p", { class: "quest-tile-count" }, `0 of ${BRIDGE_PLANKS} ${words.unit}`);
    const reward = h("div", {});
    const cross = h("button", { class: "quest-btn", type: "button", onclick: () => this.finishRound() }, crossing ? words.cross : "Continue the journey");
    if (crossing) cross.disabled = true;
    this.tileAction = () => {
      if (this.planks >= BRIDGE_PLANKS) return;
      this.planks++;
      this.drawBridge?.();
      status.textContent = `${this.planks} of ${BRIDGE_PLANKS} ${words.unit}`;
      if (this.planks === BRIDGE_PLANKS) {
        if (!crossing) this.pendingReward = this.rollReward();
        status.textContent = words.done;
        deck.classList.add("is-built");
        cross.textContent = words.cross;
        cross.disabled = false;
        reward.replaceChildren(this.reward() || "");
      }
    };
    this.renderTile(
      this.flavor(),
      this.topicHeading(true),
      bigAsk("Go around the room: a sentence or two each on this."),
      h("p", { class: "quest-muted" }, words.rule),
      deck,
      status,
      reward,
      crossing && this.stop.hasItem
        ? h("div", { class: "quest-inline-actions" },
            h("button", { class: "quest-link", type: "button", onclick: () => this.leaveCrossing("item") }, words.item))
        : null,
      this.footer([
        h("button", { class: "quest-btn quest-btn-secondary", type: "button", title: "Space", onclick: () => this.tileAction() }, `${words.add} \u00b7 Space`),
        cross,
        crossing
          ? h("button", { class: "quest-btn quest-btn-pass", type: "button", onclick: () => this.leaveCrossing(null) }, "Find another road")
          : this.passButton(),
      ]),
    );
  },

  // Leave a crossing without building: by boat or rope ("item"), or turning back (null)
  leaveCrossing(how) {
    if (this.roundDone) return;
    this.roundDone = true;
    this.stopTimer();
    clearInterval(this.tileTimer);
    this.onResolve({ stop: this.stop, crossed: how, passed: !how });
  },

  // The cliff in the game's own tiles: high ground with the road at the top, the lip and rock
  // face, the road waiting at the bottom. Each voice cuts a foothold and moves the hiking pick up.
  startCliff(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const mid = Math.floor(CLIFF_COLS / 2);
    this.drawBridge = () => sheets().then(({ rpg, extra }) => {
      const rpgAt = (n, c, r) => ctx.drawImage(rpg, n * TILE, 0, TILE, TILE, c * TILE, r * TILE, TILE, TILE);
      const extraAt = (name, c, r) => {
        const n = XF(name);
        ctx.drawImage(extra, (n % 16) * TILE, Math.floor(n / 16) * TILE, TILE, TILE, c * TILE, r * TILE, TILE, TILE);
      };
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let r = 0; r < CLIFF_ROWS; r++) {
        for (let c = 0; c < CLIFF_COLS; c++) {
          if (r === 0 || r === CLIFF_ROWS - 1) {
            rpgAt(F.grass[(r * 3 + c) % F.grass.length], c, r);
            if (c === mid) rpgAt(F.dirt.TB, c, r); // the road runs up to the cliff and on from the top
          } else if (r === 1) {
            rpgAt(F.grass[c % F.grass.length], c, r);
            rpgAt(c === 0 ? F.lip.L : c === CLIFF_COLS - 1 ? F.lip.R : F.lip.M, c, r);
          } else {
            rpgAt(F.face, c, r);
          }
        }
      }
      // footholds from the bottom of the face up: cut ones are ladder rungs, the rest dotted
      for (let i = 0; i < BRIDGE_PLANKS; i++) {
        const r = CLIFF_ROWS - 2 - i;
        if (i < this.planks) extraAt("ladder_v", mid, r);
        else {
          ctx.fillStyle = "rgba(242, 242, 240, .55)";
          for (let p = 1; p < TILE - 1; p += 2) {
            ctx.fillRect(mid * TILE + 2, r * TILE + p, 1, 1);
            ctx.fillRect((mid + 1) * TILE - 3, r * TILE + p, 1, 1);
          }
        }
      }
      // the hiking pick sits in the highest foothold (at the foot of the cliff before anyone shares)
      const pickRow = this.planks >= BRIDGE_PLANKS ? 0 : CLIFF_ROWS - 1 - this.planks;
      extraAt("icon_pickaxe", mid + 1, pickRow);
    });
    clearInterval(this.tileTimer);
    this.drawBridge();
  },

  // The river in the game's own tiles: grass banks with the road, a river of animated water, and
  // a plank tile laid across it for every voice
  startBridge(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    let phase = 0;
    this.drawBridge = () => sheets().then(({ rpg, extra }) => {
      const rpgAt = (n, c, r) => ctx.drawImage(rpg, n * TILE, 0, TILE, TILE, c * TILE, r * TILE, TILE, TILE);
      const extraAt = (name, c, r) => {
        const n = XF(name);
        ctx.drawImage(extra, (n % 16) * TILE, Math.floor(n / 16) * TILE, TILE, TILE, c * TILE, r * TILE, TILE, TILE);
      };
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < BRIDGE_COLS; c++) {
          if (c === 0 || c === BRIDGE_COLS - 1) {
            rpgAt(F.grass[(r * 3 + c) % F.grass.length], c, r);
            if (r === 1) rpgAt(F.dirt.TB, c, r); // the road runs up to the water
            continue;
          }
          const mask = c === 1 ? 8 : c === BRIDGE_COLS - 2 ? 2 : 0; // shoreline on the bank side
          if (mask) extraAt(`shore_${mask}_${phase ? "b" : "a"}`, c, r);
          else rpgAt(phase ? F.waterB : F.waterA, c, r);
        }
      }
      for (let i = 0; i < BRIDGE_PLANKS; i++) {
        if (i < this.planks) extraAt("bridge_h", i + 1, 1);
        else {
          // where the next planks go: a dotted outline
          ctx.fillStyle = "rgba(242, 242, 240, .55)";
          for (let p = 1; p < TILE - 1; p += 2) {
            ctx.fillRect((i + 1) * TILE + p, TILE + 2, 1, 1);
            ctx.fillRect((i + 1) * TILE + p, 2 * TILE - 3, 1, 1);
          }
        }
      }
    });
    this.drawBridge();
    clearInterval(this.tileTimer);
    // the same two-frame shimmer as the map
    this.tileTimer = setInterval(() => {
      if (!canvas.isConnected) return clearInterval(this.tileTimer);
      phase = 1 - phase;
      this.drawBridge();
    }, 550);
  },

  // ---------- Weather Vane: the room calls the weather of its week ----------

  showVane() {
    const pickIt = (w) => () => this.pickWeather(w);
    this.options = WEATHER.map(pickIt);
    this.tileAction = null;
    this.renderTile(
      this.flavor(),
      bigAsk("On three, everyone call out the weather of your week."),
      h("p", { class: "quest-muted" }, "Tap the one you hear most. It sets the sky for the next few stops."),
      h("div", { class: "quest-choices quest-weather" }, ...WEATHER.map((w, i) =>
        h("button", { class: "quest-choice", type: "button", onclick: pickIt(w) },
          h("span", { class: "quest-choice-key" }, String(i + 1)),
          h("img", { src: this.iconUrl(w.icon), alt: "" }),
          h("span", { class: "quest-choice-text" }, h("strong", {}, w.name))))),
      this.footer([this.passButton()]),
    );
  },

  pickWeather(w) {
    this.weather = w.key;
    this.options = [];
    this.renderTile(
      h("div", { class: "quest-weather-picked" }, h("img", { src: this.iconUrl(w.icon), alt: "" }), h("strong", {}, w.name)),
      h("p", { class: "quest-flavor" }, w.line),
      this.footer([h("button", { class: "quest-btn", type: "button", onclick: () => this.finishRound() }, "Continue the journey")]),
    );
  },

  // ---------- Lighthouse: voices on one topic light it ----------

  lighthouseMeter() {
    const voice = Math.min(this.shares + 1, LIGHTHOUSE_VOICES);
    return h("div", { class: "quest-lighthouse" },
      h("div", { class: "quest-lamps", "aria-hidden": "true" },
        ...Array.from({ length: LIGHTHOUSE_VOICES }, (_, i) => h("span", { class: i < voice ? "quest-lamp is-lit" : "quest-lamp" }))),
      h("p", { class: "quest-muted" },
        this.shares + 1 >= LIGHTHOUSE_VOICES
          ? "This voice lights the lighthouse."
          : `Lights at ${LIGHTHOUSE_VOICES} voices. Anyone else moved by this, say \u201cLantern\u201d.`));
  },

  lighthouseLit() {
    return this.stop.kind === "lighthouse" && this.shares >= LIGHTHOUSE_VOICES;
  },

  // ---------- shared ----------

  renderTile(...children) {
    this.el.stage.replaceChildren(...children.filter((c) => c != null && c !== false));
  },

  // Keyboard for the tiles: Space (or E at the canyon) taps a voice, Enter moves on
  tileKey(e) {
    if (!["echo", "bridge", "climb", "vane"].includes(this.stop?.kind)) return false;
    if ((e.key === " " || e.key === "e" || e.key === "E") && this.tileAction) { this.tileAction(); return true; }
    if (e.key === "Enter" && (this.tileAction || this.weather)) {
      if (this.stop.crossing && this.planks < BRIDGE_PLANKS) return true; // a crossing has to be built first
      this.finishRound();
      return true;
    }
    return false;
  },

  finishRound() {
    if (this.roundDone) return;
    this.roundDone = true;
    const data = {};
    if (this.weather) data.weather = this.weather;
    if (["bridge", "climb"].includes(this.stop.kind)) data.built = this.planks >= BRIDGE_PLANKS;
    this.log("round", this.fields({ data }));
    clearInterval(this.tileTimer);
    this.onResolve({
      crossed: this.stop.crossing ? "voices" : undefined,
      stop: this.stop,
      topic: ["bridge", "climb"].includes(this.stop.kind) ? this.topic : null,
      passed: false,
      reward: this.pendingReward,
      rewardFrom: this.stop.kind === "climb" ? "The cliff" : "The river",
      weather: this.weather || null,
    });
  },
};

const TILE = 16;
const BRIDGE_COLS = BRIDGE_PLANKS + 2;
const CLIFF_COLS = 5;
const CLIFF_ROWS = BRIDGE_PLANKS + 3; // high ground, lip, a foothold per voice... and the road below
const BRIDGE_WORDS = {
  unit: "planks", add: "Lay a plank", cross: "Cross the bridge", item: "Row across with the boat instead",
  rule: "Every voice lays a plank. Saying \u201cpass\u201d lays one too.",
  done: "The bridge holds. Everyone crosses together.",
};
const CLIMB_WORDS = {
  unit: "footholds", add: "Cut a foothold", cross: "Climb up", item: "Climb with the rope instead",
  rule: "Every voice moves the hiking pick a foothold up. Saying \u201cpass\u201d counts too.",
  done: "The pick reaches the top. Everyone climbs together.",
};
let sheetPromise = null;
function sheets() {
  const load = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  sheetPromise ||= Promise.all([load(sheetUrl), load(extraUrl)]).then(([rpg, extra]) => ({ rpg, extra }));
  return sheetPromise;
}

function bigAsk(text) {
  return h("p", { class: "quest-big-ask" }, text);
}
