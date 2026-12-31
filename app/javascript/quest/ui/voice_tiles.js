import { BRIDGE_PLANKS, LIGHTHOUSE_VOICES, WEATHER } from "../encounters";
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

  showBridge() {
    this.planks = 0;
    this.pendingReward = null;
    this.options = [];
    const deck = h("div", { class: "quest-bridge", "aria-hidden": "true" },
      ...Array.from({ length: BRIDGE_PLANKS }, () => h("span", { class: "quest-plank" })));
    const status = h("p", { class: "quest-tile-count" }, `0 of ${BRIDGE_PLANKS} planks`);
    const reward = h("div", {});
    const cross = h("button", { class: "quest-btn", type: "button", onclick: () => this.finishRound() }, "Continue the journey");
    this.tileAction = () => {
      if (this.planks >= BRIDGE_PLANKS) return;
      this.planks++;
      deck.children[this.planks - 1].classList.add("is-laid");
      status.textContent = `${this.planks} of ${BRIDGE_PLANKS} planks`;
      if (this.planks === BRIDGE_PLANKS) {
        this.pendingReward = this.rollReward();
        status.textContent = "The bridge holds. Everyone crosses together.";
        deck.classList.add("is-built");
        cross.textContent = "Cross the bridge";
        reward.replaceChildren(this.reward() || "");
      }
    };
    this.renderTile(
      this.flavor(),
      this.topicHeading(true),
      bigAsk("Go around the room: a sentence or two each on this."),
      h("p", { class: "quest-muted" }, "Every voice lays a plank. Saying \u201cpass\u201d lays one too."),
      deck,
      status,
      reward,
      this.footer([
        h("button", { class: "quest-btn quest-btn-secondary", type: "button", title: "Space", onclick: () => this.tileAction() }, "Lay a plank \u00b7 Space"),
        cross,
        this.passButton(),
      ]),
    );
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
    if (!["echo", "bridge", "vane"].includes(this.stop?.kind)) return false;
    if ((e.key === " " || e.key === "e" || e.key === "E") && this.tileAction) { this.tileAction(); return true; }
    if (e.key === "Enter" && (this.tileAction || this.weather)) { this.finishRound(); return true; }
    return false;
  },

  finishRound() {
    if (this.roundDone) return;
    this.roundDone = true;
    const data = {};
    if (this.weather) data.weather = this.weather;
    if (this.stop.kind === "bridge") data.built = this.planks >= BRIDGE_PLANKS;
    this.log("round", this.fields({ data }));
    this.onResolve({
      stop: this.stop,
      topic: this.stop.kind === "bridge" ? this.topic : null,
      passed: false,
      reward: this.pendingReward,
      rewardFrom: "The river",
      weather: this.weather || null,
    });
  },
};

function bigAsk(text) {
  return h("p", { class: "quest-big-ask" }, text);
}
