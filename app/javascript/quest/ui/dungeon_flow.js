import { h, keyHint, displayTopic } from "./topic_flow";
import { SCENES, ROOM_COLS, ROOM_ROWS } from "./dungeon_scenes";
import { TILE } from "./tile_scenes";
import {
  FULL_RUN, SHORT_RUN, roomByKey, RUNE_COUNT, RUNE_LENGTHS, runeSequence, scalesQuestion, suggestedRun,
} from "../dungeon.js";

// The castle dungeon run, in the stop card. One room at a time, each its own game:
//   share rooms: a topic goes round the room and every voice moves the scene (Space)
//   the Rune Lock: watch the runes flash, the room calls them back, the Guide taps 1-4
//   the Treasure Scales: a would-you-rather; each voice drops a coin (left / right)
// The Guide can skip any room (N) and the run keeps its place if the card is closed
// (state.dungeon). Finishing the last room opens the chest: a legendary tool, and the
// journey's natural end.
//
// opts: { el: { head, icon, label, stage }, iconUrl, draw, excludeIds, log, minutes,
//         progress (saved run or null), save(run), usedTopic(id), rollLegendary() -> { tool, label },
//         onFinish({ reward, end }) }
const HEAD = "#4b3a6b";

export default class DungeonRun {
  constructor(opts) {
    Object.assign(this, opts);
    this.run = opts.progress && !opts.progress.done ? opts.progress : null;
  }

  open(stop) {
    this.stop = stop;
    this.head("The Castle Dungeon", "icon_door");
    if (this.run?.rooms?.length) return this.showDoor(true);
    this.showDoor(false);
  }

  close() {
    this.scene?.stop();
    this.scene = null;
    clearTimeout(this.timer);
  }

  head(label, icon) {
    this.el.head.style.background = HEAD;
    this.el.head.classList.remove("quest-card-head-dark");
    this.el.icon.src = this.iconUrl(icon);
    this.el.label.textContent = label;
  }

  render(...children) {
    this.el.stage.replaceChildren(...children.filter((c) => c != null && c !== false));
  }

  // ---------- the door: full run or short ----------

  showDoor(resume) {
    this.close();
    this.keys = {};
    const minutes = this.minutes();
    if (resume) {
      const { rooms, at } = this.run;
      if (at >= rooms.length) return this.finale();
      this.keys = { Enter: () => this.showRoom(at), 1: () => this.showRoom(at) };
      return this.render(
        h("p", { class: "quest-flavor" }, "The dungeon door stands where you left it, still open a crack."),
        this.pips(),
        h("p", { class: "quest-big-ask" }, `Room ${at + 1} of ${rooms.length}: ${roomByKey(rooms[at]).name}`),
        h("div", { class: "quest-card-foot" },
          h("button", { class: "quest-btn", type: "button", onclick: () => this.showRoom(at) }, "Carry on", keyHint("Enter"))),
      );
    }
    const suggest = suggestedRun(minutes);
    const start = (rooms) => {
      this.run = { rooms, at: 0, done: false, started_min: minutes };
      this.save(this.run);
      this.showRoom(0);
    };
    this.keys = { 1: () => start(FULL_RUN), 2: () => start(SHORT_RUN), Enter: () => start(suggest === "short" ? SHORT_RUN : FULL_RUN) };
    const button = (rooms, label, key, primary) =>
      h("button", { class: primary ? "quest-btn" : "quest-btn quest-btn-secondary", type: "button", title: key, onclick: () => start(rooms) }, label);
    this.render(
      h("p", { class: "quest-flavor" }, "Under the castle, a dungeon: rooms that no one gets through alone. Every one is a different game for the whole room."),
      h("div", { class: "quest-dungeon-map", "aria-hidden": "true" },
        ...FULL_RUN.map((k, i) => h("span", { class: SHORT_RUN.includes(k) ? "quest-pip is-short" : "quest-pip" },
          h("img", { src: this.iconUrl(roomByKey(k).icon), alt: "" }), h("small", {}, String(i + 1))))),
      h("p", { class: "quest-big-ask" }, "Six rooms, about 15\u201320 minutes. Short on time? Take the short run: three rooms, about 8."),
      h("p", { class: "quest-muted" }, `You've been travelling ${minutes} minute${minutes === 1 ? "" : "s"}.`),
      h("div", { class: "quest-card-foot" },
        button(FULL_RUN, ["Full run \u00b7 6 rooms", keyHint("1")], "1", suggest === "full"),
        button(SHORT_RUN, ["Short run \u00b7 3 rooms", keyHint("2")], "2", suggest === "short")),
    );
  }

  // progress along the run: a little door per room, gold once through
  pips() {
    const { rooms, at } = this.run;
    return h("div", { class: "quest-dungeon-map", "aria-hidden": "true" },
      ...rooms.map((k, i) => h("span", { class: i < at ? "quest-pip is-done" : i === at ? "quest-pip is-here" : "quest-pip" },
        h("img", { src: this.iconUrl(roomByKey(k).icon), alt: "" }), h("small", {}, String(i + 1)))));
  }

  // ---------- rooms ----------

  async showRoom(i) {
    this.close();
    this.run.at = i;
    this.save(this.run);
    const room = roomByKey(this.run.rooms[i]);
    this.room = room;
    this.cleared = false;
    this.voices = 0;
    this.topic = null;
    this.head(`Castle Dungeon \u00b7 ${i + 1} of ${this.run.rooms.length} \u00b7 ${room.name}`, room.icon);
    const canvas = h("canvas", { class: "quest-bridge quest-dungeon-scene", width: ROOM_COLS * TILE, height: ROOM_ROWS * TILE, "aria-hidden": "true" });
    this.canvas = canvas;
    this.next = h("button", { class: "quest-btn", type: "button", disabled: true, onclick: () => this.finishRoom(false) },
      i === this.run.rooms.length - 1 ? ["Open the chest", keyHint("Enter")] : ["Next room", keyHint("Enter")]);
    this.next.disabled = true;
    this.status = h("p", { class: "quest-tile-count" }, "");
    const skip = h("button", { class: "quest-btn quest-btn-pass", type: "button", title: "N", onclick: () => this.finishRoom(true) }, "Skip room \u00b7 N");
    this.keys = { n: () => this.finishRoom(true), N: () => this.finishRoom(true), Enter: () => this.cleared && this.finishRoom(false) };
    if (room.kind === "share") return this.shareRoom(room, skip);
    if (room.key === "runes") return this.runesRoom(room, skip);
    return this.scalesRoom(room, skip);
  }

  async shareRoom(room, skip) {
    this.scene = SCENES[room.key](this.canvas, room.voices);
    this.status.textContent = `0 of ${room.voices}`;
    const topicBox = h("div", { class: "quest-topic quest-topic-small" }, h("p", { class: "quest-topic-title" }, "\u2026"));
    const voice = () => {
      if (this.voices >= room.voices) return;
      this.voices++;
      this.scene.update(this.voices);
      this.status.textContent = `${this.voices} of ${room.voices}`;
      if (this.voices >= room.voices) this.clear(room.done);
    };
    this.keys[" "] = voice;
    this.render(
      this.pips(),
      h("p", { class: "quest-flavor" }, room.intro),
      topicBox,
      h("p", { class: "quest-big-ask" }, "Go around the room: a sentence or two each on this."),
      h("p", { class: "quest-muted" }, room.rule),
      this.canvas,
      this.status,
      h("div", { class: "quest-card-foot" },
        h("button", { class: "quest-btn quest-btn-secondary", type: "button", title: "Space", onclick: voice }, room.add, keyHint("Space")),
        this.next, skip),
    );
    try {
      const [topic] = await this.draw({ categoryId: null, count: 1, exclude: this.excludeIds(), difficulty: room.key === "dragon" ? "gentle" : null });
      this.topic = topic || null;
    } catch {
      this.topic = null;
    }
    const { title, subtitle } = displayTopic(this.topic);
    topicBox.replaceChildren(
      ...[h("p", { class: "quest-topic-title" }, title || "Check-in: how are you arriving?"),
        subtitle ? h("p", { class: "quest-topic-subtitle" }, subtitle) : null].filter(Boolean));
  }

  runesRoom(room, skip) {
    this.scene = SCENES.runes(this.canvas);
    let lock = 0, seq = [], got = 0, watching = true;
    const rng = Math.random;
    const show = () => {
      watching = true;
      got = 0;
      this.scene.clear();
      this.status.textContent = lock === 0 ? "Watch the runes\u2026" : "Second lock: a longer one. Watch\u2026";
      this.scene.flash(seq, () => {
        watching = false;
        this.status.textContent = `On three, call them back! (${seq.length} runes)`;
      });
    };
    const newLock = () => {
      seq = runeSequence(rng, RUNE_LENGTHS[lock]);
      show();
    };
    const press = (r) => {
      if (watching || this.cleared) return;
      const right = seq[got] === r;
      this.scene.press(r, right);
      if (!right) {
        this.status.textContent = "Not quite. Watch again\u2026";
        watching = true;
        this.timer = setTimeout(show, 900);
        return;
      }
      got++;
      if (got < seq.length) return;
      lock++;
      if (lock < RUNE_LENGTHS.length) {
        this.status.textContent = "Click! The first lock opens.";
        watching = true;
        this.timer = setTimeout(newLock, 1100);
      } else {
        this.scene.open();
        this.clear(room.done);
      }
    };
    for (let r = 0; r < RUNE_COUNT; r++) this.keys[String(r + 1)] = () => press(r);
    this.keys.r = this.keys.R = () => !watching && !this.cleared && show();
    this.canvas.dataset.runes = ""; // the sequence, for the tests
    const origFlash = this.scene.flash;
    this.scene.flash = (s, done) => { this.canvas.dataset.runes = s.join(""); origFlash(s, done); };
    this.render(
      this.pips(),
      h("p", { class: "quest-flavor" }, room.intro),
      h("p", { class: "quest-muted" }, room.rule),
      this.canvas,
      this.status,
      h("div", { class: "quest-rune-keys" },
        ...["Arrow", "Cross", "Eye", "Star"].map((name, r) =>
          h("button", { class: "quest-choice", type: "button", onclick: () => press(r) }, h("span", { class: "quest-key" }, `${r + 1} \u00b7 `), name)),
        h("button", { class: "quest-link", type: "button", title: "R", onclick: () => this.keys.r() }, "Show again \u00b7 R")),
      h("div", { class: "quest-card-foot" }, this.next, skip),
    );
    this.timer = setTimeout(newLock, 500);
  }

  scalesRoom(room, skip) {
    this.scene = SCENES.scales(this.canvas);
    const [left, right] = scalesQuestion(Math.random);
    const count = h("p", { class: "quest-tile-count" }, "");
    const tally = () => {
      const c = this.scene.counts();
      count.textContent = `${left} ${c.left} \u00b7 ${c.right} ${right}`;
    };
    const drop = (side) => {
      if (this.cleared) return;
      this.scene.drop(side);
      tally();
      weigh.disabled = false;
    };
    const weigh = h("button", { class: "quest-btn quest-btn-secondary", type: "button", disabled: true, onclick: () => settle() }, "Weigh it \u00b7 W");
    weigh.disabled = true;
    const settle = () => {
      if (this.cleared) return;
      const c = this.scene.counts();
      if (!c.left && !c.right) return;
      const verdict = c.left === c.right ? "Perfectly balanced, as all things should be." : `${c.left > c.right ? left : right} it is!`;
      weigh.disabled = true;
      this.clear(`${verdict} ${room.done}`);
    };
    Object.assign(this.keys, {
      ArrowLeft: () => drop("left"), a: () => drop("left"), A: () => drop("left"), 1: () => drop("left"),
      ArrowRight: () => drop("right"), d: () => drop("right"), D: () => drop("right"), 2: () => drop("right"),
      w: settle, W: settle,
    });
    tally();
    this.render(
      this.pips(),
      h("p", { class: "quest-flavor" }, room.intro),
      h("p", { class: "quest-big-ask" }, `${left} or ${right}? Everyone, call your side!`),
      h("p", { class: "quest-muted" }, room.rule),
      this.canvas,
      count,
      h("div", { class: "quest-rune-keys" },
        h("button", { class: "quest-choice", type: "button", onclick: () => drop("left") }, `\u2190 ${left}`),
        h("button", { class: "quest-choice", type: "button", onclick: () => drop("right") }, `${right} \u2192`)),
      h("div", { class: "quest-card-foot" }, weigh, this.next, skip),
      this.status,
    );
  }

  clear(message) {
    this.cleared = true;
    this.status.textContent = message;
    this.next.disabled = false;
  }

  finishRoom(skipped) {
    if (!this.room) return;
    const room = this.room;
    this.log("round", { encounter: "dungeon", topic_id: this.topic?.id ?? null, approach: null, data: { room: room.key, built: !skipped } });
    if (this.topic?.id && !skipped) this.usedTopic?.(this.topic.id);
    this.room = null;
    const next = this.run.at + 1;
    if (next < this.run.rooms.length) return this.showRoom(next);
    this.finale();
  }

  // ---------- the chest ----------

  finale() {
    this.close();
    this.run.at = this.run.rooms.length;
    this.save(this.run);
    const reward = this.rollLegendary();
    this.head("The Castle Dungeon \u00b7 Treasure", "icon_chest");
    const canvas = h("canvas", { class: "quest-bridge quest-dungeon-scene", width: ROOM_COLS * TILE, height: ROOM_ROWS * TILE, "aria-hidden": "true" });
    this.scene = SCENES.knight(canvas, 1);
    this.scene.update(1);
    const finish = (end) => {
      if (this.run.done) return;
      this.run.done = true;
      this.save(this.run);
      this.onFinish({ reward: reward.tool, end });
    };
    this.keys = { Enter: () => finish(true), 1: () => finish(true), 2: () => finish(false) };
    this.render(
      this.pips(),
      h("p", { class: "quest-flavor" }, "The chest creaks open."),
      canvas,
      h("p", { class: "quest-reward" }, `Inside: ${reward.label}. It will never wear out.`),
      h("p", { class: "quest-big-ask" }, "You made it through together. That's the end of the quest, unless you'd like to keep wandering."),
      h("div", { class: "quest-card-foot" },
        h("button", { class: "quest-btn", type: "button", title: "1", onclick: () => finish(true) }, "End the journey", keyHint("1")),
        h("button", { class: "quest-btn quest-btn-secondary", type: "button", title: "2", onclick: () => finish(false) }, "Keep exploring", keyHint("2"))),
    );
  }

  handleKey(e) {
    const fn = this.keys?.[e.key];
    if (!fn) return false;
    fn();
    return true;
  }
}
