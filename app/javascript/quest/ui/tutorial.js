import { h, keyHint } from "./topic_flow";
import { bridgeScene, TILE, BRIDGE_COLS } from "./tile_scenes";
import { knightScene, ROOM_COLS, ROOM_ROWS } from "./dungeon_scenes";

// The one-minute intro: five big visual slides for a Zoom room of any size, read off the
// Guide's shared screen. Each slide plays for SLIDE_SECONDS and moves on by itself (about 50
// seconds in all); the Guide can go on early (Space / →), back (←) or skip it (Esc).
// It opens by itself on a brand-new journey and from the Guide menu ("How to play").

export const SLIDE_SECONDS = 10;

const SLIDES = [
  {
    key: "welcome",
    title: "Welcome to ACID QUEST",
    lines: ["One screen. One Guide.", "Everyone else just talks."],
    visual: (t) => t.mapVisual(),
  },
  {
    key: "fork",
    title: "At a fork, shout the word",
    lines: ["On three, everyone calls the road they want.", "Loudest wins. A tie takes the gentler road."],
    visual: (t) => t.forkVisual(),
  },
  {
    key: "share",
    title: "At a stop, share or pass",
    lines: ["A topic comes up. Share a sentence or two.", "\u201cPass\u201d is always welcome."],
    visual: () => h("div", { class: "quest-tut-card" },
      h("p", { class: "quest-tut-card-head" }, "FEELINGS"),
      h("p", { class: "quest-tut-card-topic" }, "Gratitude"),
      h("div", { class: "quest-tut-card-row" },
        h("span", { class: "quest-tut-chip" }, "Share"),
        h("span", { class: "quest-tut-chip quest-tut-chip-pass" }, "Pass"))),
  },
  {
    key: "together",
    title: "Every voice builds something",
    lines: ["Rivers, cliffs and lighthouses need the whole room.", "Each voice (or pass) lays a plank."],
    visual: (t) => t.bridgeVisual(),
  },
  {
    key: "castle",
    title: "The castle is the finale",
    lines: ["After about 20 minutes, the castle calls.", "Six rooms, all of you, one treasure."],
    visual: (t) => t.knightVisual(),
  },
];

export default class Tutorial {
  constructor(root, { onClose, invite } = {}) {
    this.root = root;
    this.onClose = onClose;
    this.invite = invite; // party play: the QR code to join, in the corner while the intro plays
    this.cleanups = [];
  }

  get open() {
    return !!this.el;
  }

  show() {
    this.close(false);
    this.i = 0;
    this.bar = h("div", { class: "quest-tut-bar" });
    this.body = h("div", { class: "quest-tut-body" });
    this.dots = h("div", { class: "quest-tut-dots" });
    this.el = h("div", { class: "quest-tut", role: "dialog", "aria-label": "How to play" },
      h("div", { class: "quest-tut-progress" }, this.bar),
      this.body,
      h("div", { class: "quest-tut-foot" },
        this.dots,
        h("button", { class: "quest-btn quest-btn-secondary", type: "button", onclick: () => this.close() }, "Skip intro", keyHint("Esc")),
        this.nextButton = h("button", { class: "quest-btn", type: "button", onclick: () => this.go(this.i + 1) }, "Next", keyHint("Space"))));
    const join = this.invite?.();
    if (join) this.el.append(join);
    this.root.append(this.el);
    this.go(0);
  }

  go(i) {
    if (!this.el) return;
    if (i >= SLIDES.length) return this.close();
    this.i = Math.max(0, i);
    this.clearSlide();
    const slide = SLIDES[this.i];
    this.body.replaceChildren(
      h("div", { class: `quest-tut-slide quest-tut-slide-${slide.key}` },
        h("div", { class: "quest-tut-visual" }, slide.visual(this)),
        h("h2", { class: "quest-tut-title" }, slide.title),
        ...slide.lines.map((l) => h("p", { class: "quest-tut-line" }, l))));
    this.dots.replaceChildren(...SLIDES.map((_, k) => h("span", { class: k === this.i ? "is-on" : k < this.i ? "is-done" : "" })));
    this.nextButton.replaceChildren(this.i === SLIDES.length - 1 ? "Let's go!" : "Next", keyHint("Space"));
    // the progress bar runs down the slide's time, then the next slide comes up
    this.bar.style.transition = "none";
    this.bar.style.width = "0%";
    void this.bar.offsetWidth;
    this.bar.style.transition = `width ${SLIDE_SECONDS}s linear`;
    this.bar.style.width = "100%";
    this.timer = setTimeout(() => this.go(this.i + 1), SLIDE_SECONDS * 1000);
  }

  clearSlide() {
    clearTimeout(this.timer);
    this.cleanups.splice(0).forEach((fn) => fn());
  }

  close(notify = true) {
    this.clearSlide();
    this.el?.remove();
    this.el = null;
    if (notify) this.onClose?.();
  }

  handleKey(e) {
    if (!this.el) return false;
    if (e.key === "Escape") this.close();
    else if (e.key === " " || e.key === "ArrowRight" || e.key === "Enter") this.go(this.i + 1);
    else if (e.key === "ArrowLeft") this.go(this.i - 1);
    else return false;
    return true;
  }

  // ---------- visuals ----------

  every(ms, fn) {
    const id = setInterval(fn, ms);
    this.cleanups.push(() => clearInterval(id));
  }

  // a traveler walking a road over a river, the bridge building itself
  bridgeVisual() {
    const canvas = h("canvas", { class: "quest-tut-canvas", width: BRIDGE_COLS * TILE, height: 3 * TILE });
    const scene = bridgeScene(canvas, 5);
    let n = 0;
    this.every(1300, () => scene.update(n = Math.min(5, n + 1)));
    this.cleanups.push(() => scene.stop());
    return canvas;
  }

  mapVisual() {
    const canvas = h("canvas", { class: "quest-tut-canvas", width: BRIDGE_COLS * TILE, height: 3 * TILE });
    const scene = bridgeScene(canvas, 5);
    scene.update(5); // a whole bridge: the traveler strolls across
    this.cleanups.push(() => scene.stop());
    // a Zoom grid: the Guide shares the screen, everyone else talks
    return h("div", { class: "quest-tut-map" },
      h("div", { class: "quest-tut-zoom" },
        h("span", { class: "quest-tut-tile is-guide" }, "GUIDE", h("small", {}, "shares + clicks")),
        ...Array.from({ length: 5 }, (_, i) => h("span", { class: "quest-tut-tile" },
          h("i", { class: "quest-tut-bubble", style: `animation-delay:${i * 0.35}s` }, "\u2026")))),
      canvas);
  }

  knightVisual() {
    const canvas = h("canvas", { class: "quest-tut-canvas", width: ROOM_COLS * TILE, height: ROOM_ROWS * TILE });
    const scene = knightScene(canvas, 5);
    let n = 0;
    this.every(1100, () => scene.update(n = Math.min(5, n + 1)));
    this.cleanups.push(() => scene.stop());
    return canvas;
  }

  // two call words and a 1-2-3 count, over and over
  forkVisual() {
    const count = h("span", { class: "quest-tut-count" }, "1");
    const words = [h("span", { class: "quest-tut-word" }, "WILLOW"), h("span", { class: "quest-tut-word" }, "CEDAR")];
    let k = 0;
    this.every(700, () => {
      k = (k + 1) % 5;
      count.textContent = ["1", "2", "3", "", ""][k];
      const shout = k >= 3;
      words[0].classList.toggle("is-shouted", shout);
      count.classList.toggle("is-go", k === 2);
    });
    return h("div", { class: "quest-tut-fork" }, words[0], count, words[1]);
  }
}
