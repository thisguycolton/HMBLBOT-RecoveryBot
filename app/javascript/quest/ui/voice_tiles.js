import { BRIDGE_PLANKS, LIGHTHOUSE_VOICES, WEATHER } from "../encounters";
import { bridgeScene, cliffScene, echoScene, TILE, BRIDGE_COLS, CLIFF_COLS, CLIFF_ROWS, ECHO_COLS, ECHO_ROWS } from "./tile_scenes";
import { h, keyHint } from "./topic_flow";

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
    const canyon = h("canvas", { class: "quest-bridge quest-echo-scene", width: ECHO_COLS * TILE, height: ECHO_ROWS * TILE, "aria-hidden": "true" });
    this.tileScene?.stop();
    this.tileScene = echoScene(canyon);
    const count = h("p", { class: "quest-tile-count" }, "Listening…");
    this.tileAction = () => {
      this.voices++;
      count.textContent = `${this.voices} ${this.voices === 1 ? "echo" : "echoes"}`;
      this.tileScene?.voice();
    };
    this.renderTile(
      this.flavor(),
      bigAsk("Everyone: say one word for how you're arriving today."),
      h("p", { class: "quest-muted" }, "Unmute and say it, or just listen. Tap Echo for each voice. Words aren't written down."),
      canyon,
      count,
      this.footer([
        h("button", { class: "quest-btn quest-btn-secondary", type: "button", title: "Space or E", onclick: () => this.tileAction() }, "Echo", keyHint("Space")),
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
    this.tileScene?.stop();
    this.tileScene = (climb ? cliffScene : bridgeScene)(deck, BRIDGE_PLANKS);
    const status = h("p", { class: "quest-tile-count" }, `0 of ${BRIDGE_PLANKS} ${words.unit}`);
    const reward = h("div", {});
    const cross = h("button", { class: "quest-btn", type: "button", onclick: () => this.finishRound() }, crossing ? words.cross : "Continue the journey");
    if (crossing) cross.disabled = true;
    this.tileAction = () => {
      if (this.planks >= BRIDGE_PLANKS) return;
      this.planks++;
      this.tileScene?.update(this.planks);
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
        h("button", { class: "quest-btn quest-btn-secondary", type: "button", title: "Space", onclick: () => this.tileAction() }, words.add, keyHint("Space")),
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
    this.tileScene?.stop();
    this.onResolve({ stop: this.stop, crossed: how, passed: !how });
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
    this.tileScene?.stop();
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

function bigAsk(text) {
  return h("p", { class: "quest-big-ask" }, text);
}
