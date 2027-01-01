import { h } from "./topic_flow";
import { CHORUS_ROADS, chorusRoads, callWords, gentleness } from "../chorus.js";

// Crossroads Chorus: "The road forks. On three, say the one you want." Two roads at a time,
// each with one big call word the room can shout over Zoom, so a fork is one quick decision.
// The Guide taps what they heard (or presses 1-2); "Tie" takes the gentler road; "More roads"
// shows every place in reach (up to 4).
//
// options: [{ x, y, name, hint, icon, color, blockedBy, kind, fog }]
export { CHORUS_ROADS };
export default class ForkPanel {
  constructor(el, { iconUrl, hex, onPick }) {
    this.el = el;
    this.iconUrl = iconUrl;
    this.hex = hex;
    this.onPick = onPick;
    this.options = [];
    this.all = [];
  }

  show(options, { expanded = false } = {}) {
    this.all = options;
    if (!options.length) return this.hide();
    this.options = expanded ? options : chorusRoads(options);
    const words = callWords(this.options);
    this.words = words;
    this.forkId = Math.random().toString(36).slice(2, 10); // party play: phones vote on this fork
    const more = options.length - this.options.length;
    const chorus = this.options.length > 1;
    this.el.replaceChildren(
      h("p", { class: "quest-fork-title" }, chorus ? "The road forks. On three, say the one you want:" : "The road continues. Say the word:"),
      ...this.options.map((o, i) =>
        h("button", { class: "quest-fork-row", type: "button", onclick: () => this.onPick(o) },
          h("span", { class: "quest-choice-key" }, String(i + 1)),
          h("span", { class: "quest-fork-badge", style: `background:${o.color ? this.hex(o.color) : "#4a5bb8"}` },
            o.icon ? h("img", { src: this.iconUrl(o.icon), alt: "" }) : null),
          h("span", { class: "quest-fork-text" },
            h("strong", { class: "quest-call-word" }, words[i]),
            h("span", {}, `${o.name} \u00b7 ${o.hint}` + (o.blockedBy ? ` \u00b7 needs ${o.blockedBy}` : ""))),
          h("span", { class: "quest-votes", "data-road": String(i), hidden: "" }),
        )),
      chorus || more
        ? h("div", { class: "quest-fork-actions" },
            chorus ? h("button", { class: "quest-link", type: "button", title: "T", onclick: () => this.tie() }, "Tie? Take the gentler road") : null,
            more ? h("button", { class: "quest-link", type: "button", title: "M", onclick: () => this.show(this.all, { expanded: true }) }, `More roads (${more})`) : null)
        : null,
    );
    this.el.hidden = false;
  }

  // Party play: taps from people's phones, per road ({ "0": 3, "1": 5 }); shown beside the roads
  setVotes(counts = {}) {
    for (const badge of this.el.querySelectorAll(".quest-votes")) {
      const n = counts[badge.dataset.road] || 0;
      badge.textContent = `${n} ${n === 1 ? "vote" : "votes"}`;
      badge.hidden = n === 0;
    }
  }

  // The room couldn't decide: the gentler road wins (a campfire over a ghost)
  tie() {
    const pick = [...this.options].filter((o) => !o.blockedBy).sort((a, b) => gentleness(a) - gentleness(b))[0] || this.options[0];
    if (pick) this.onPick(pick);
  }

  hide() {
    this.el.hidden = true;
  }

  handleKey(e) {
    if (this.el.hidden) return false;
    const n = Number(e.key);
    if (n >= 1 && n <= this.options.length) {
      this.onPick(this.options[n - 1]);
      return true;
    }
    if ((e.key === "t" || e.key === "T") && this.options.length > 1) { this.tie(); return true; }
    if ((e.key === "m" || e.key === "M") && this.all.length > this.options.length) { this.show(this.all, { expanded: true }); return true; }
    return false;
  }
}
