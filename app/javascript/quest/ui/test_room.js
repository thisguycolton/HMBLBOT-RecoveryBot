import { h, keyHint } from "./topic_flow";
import {
  loop, painter, setTestLooks, TILE, walkFrame,
  bridgeScene, cliffScene, echoScene, BRIDGE_COLS, CLIFF_COLS, CLIFF_ROWS, ECHO_COLS, ECHO_ROWS,
} from "./tile_scenes";
import { SCENES, ROOM_COLS, ROOM_ROWS } from "./dungeon_scenes";
import Creator from "./creator";
import { F } from "../world/tiles";
import { randomLook } from "../look";

// The bug test room: a little field to walk the character round in (arrow keys / WASD, or the
// pad on a phone), and every cut scene and dungeon room to play with that character, with
// buttons standing in for the room's voices. Nothing here touches a journey or the server.
// Opened with Option/Alt+Shift+T, the Guide menu, or /game/game?testroom=1.
//
// new TestRoom({ getLook, onLook, onClose }).open()

// the field is drawn 3x on a phone-sized box and up to 12x7 tiles on a wide one
const MAX_COLS = 12, MIN_COLS = 6, ROWS = 7;
const SPEED = 48; // px per second
const STEP_BACK = 16; // px between people in the party's line
const PLANKS = 5; // voices a bridge, climb or counted room needs here

// what each scene's buttons do: [label, (scene, ctx) => void]
const SCENE_LIST = [
  ["Bridge of Voices", "bridge"], ["Climb of Voices", "climb"], ["Echo Canyon", "echo"],
  ["Portcullis", "portcullis"], ["Torch Hall", "torches"], ["Rune Door", "runes"],
  ["Sleeping Dragon", "dragon"], ["Treasure Scales", "scales"], ["Knight", "knight"],
];
const RUNES = 4;

export default class TestRoom {
  constructor(opts) {
    this.opts = opts;
    this.held = new Set(); // directions held down
    this.party = [];
    this.onKey = (e) => this.key(e, true);
    this.onKeyUp = (e) => this.key(e, false);
  }

  get open() {
    return !!this.el;
  }

  show() {
    if (this.el) return;
    this.look = this.opts.getLook() || randomLook();
    this.pos = { x: (MIN_COLS * TILE) / 2 - TILE / 2, y: 2 * TILE };
    this.dir = "down";
    this.flip = false;
    this.trail = []; // where the traveler walked, newest first: the party follows it single file
    // to begin with the line stands on a path that came in from the left, then up from below
    for (let x = this.pos.x; x >= 0; x -= 2) this.trail.push({ x, y: this.pos.y });
    for (let y = this.pos.y + 2; y <= this.pos.y + 60; y += 2) this.trail.push({ x: 0, y });
    this.el = h("div", { class: "quest-testroom", role: "dialog", "aria-label": "Test room" });
    (document.querySelector(".quest-root") || document.body).append(this.el);
    document.addEventListener("keydown", this.onKey, true);
    document.addEventListener("keyup", this.onKeyUp, true);
    this.applyLooks();
    this.home();
  }

  close() {
    if (!this.el) return;
    this.stopAll();
    document.removeEventListener("keydown", this.onKey, true);
    document.removeEventListener("keyup", this.onKeyUp, true);
    this.el.remove();
    this.el = null;
    setTestLooks(null);
    this.opts.onClose?.();
  }

  applyLooks() {
    setTestLooks({ traveler: this.look, party: this.party });
  }

  stopAll() {
    this.stopWalk?.();
    this.stopWalk = null;
    this.scene?.stop?.();
    this.scene = null;
    this.creator?.close();
    this.creator = null;
  }

  frame(...children) {
    this.el.replaceChildren(h("div", { class: "quest-testroom-card quest-window" },
      h("div", { class: "quest-testroom-head" },
        h("p", { class: "quest-creator-title" }, "Test room"),
        h("button", { type: "button", class: "quest-btn quest-btn-secondary", onclick: () => this.close() }, "Close", keyHint("Esc"))),
      ...children));
  }

  // the field, the pad, the character buttons and the scene list
  home() {
    this.stopAll();
    const field = h("canvas", { class: "quest-testroom-field", width: MAX_COLS * TILE, height: ROWS * TILE, "aria-label": "Walk with the arrow keys or the pad" });
    this.stopWalk = this.walk(field);
    const pad = h("div", { class: "quest-pad" }, ...[["up", "\u25b2"], ["left", "\u25c0"], ["down", "\u25bc"], ["right", "\u25b6"]].map(([d, label]) => {
      const hold = (on) => (e) => { e.preventDefault(); if (on) this.held.add(d); else this.held.delete(d); };
      return h("button", { type: "button", class: `quest-pad-btn quest-pad-${d}`, "aria-label": `Walk ${d}`,
        onpointerdown: hold(true), onpointerup: hold(false), onpointerleave: hold(false), onpointercancel: hold(false), oncontextmenu: (e) => e.preventDefault() }, label);
    }));
    this.frame(
      h("div", { class: "quest-testroom-walk" }, field, pad),
      h("div", { class: "quest-testroom-tools" },
        h("button", { type: "button", class: "quest-btn", onclick: () => this.editLook() }, "Edit character"),
        h("button", { type: "button", class: "quest-btn quest-btn-secondary", onclick: () => { this.look = randomLook(); this.applyLooks(); this.opts.onLook?.(this.look); } }, "Random"),
        h("button", { type: "button", class: "quest-btn quest-btn-secondary", "data-party": "", onclick: (e) => {
          this.party = this.party.length ? [] : [randomLook(), randomLook(), randomLook()];
          this.applyLooks();
          e.currentTarget.textContent = this.party.length ? "Party: 3" : "Party: none";
        } }, this.party.length ? "Party: 3" : "Party: none")),
      h("p", { class: "quest-testroom-label" }, "Cut scenes and minigames"),
      h("div", { class: "quest-testroom-scenes" }, ...SCENE_LIST.map(([label, key]) =>
        h("button", { type: "button", class: "quest-btn quest-btn-secondary", "data-scene": key, onclick: () => this.play(key, label) }, label))),
    );
  }

  // the spot d pixels back along the trail (the oldest spot if the trail is shorter)
  along(d) {
    let left = d;
    for (let i = 1; i < this.trail.length; i++) {
      const a = this.trail[i - 1], b = this.trail[i];
      const seg = Math.hypot(b.x - a.x, b.y - a.y);
      if (seg >= left) { const u = left / seg; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, moved: true }; }
      left -= seg;
    }
    const last = this.trail[this.trail.length - 1] || this.pos;
    return { x: last.x, y: last.y, moved: false };
  }

  // walking round the field: four directions, the same walk frames as the map
  walk(canvas) {
    let last = null, moving = false, since = 0;
    return loop(canvas, (ctx, t, art) => {
      const p = painter(ctx, art);
      const dt = last == null ? 0 : Math.min(0.1, (t - last) / 1000);
      last = t;
      const cols = Math.max(MIN_COLS, Math.min(MAX_COLS, Math.round(canvas.clientWidth / (3 * TILE)) || MAX_COLS));
      const rows = cols < 9 ? 5 : ROWS;
      if (canvas.width !== cols * TILE) { canvas.width = cols * TILE; canvas.height = rows * TILE; ctx.imageSmoothingEnabled = false; }
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) p.rpg(F.grass[(c * 3 + r * 5) % F.grass.length], c * TILE, r * TILE);
      let dx = 0, dy = 0;
      if (this.held.has("left")) dx -= 1;
      if (this.held.has("right")) dx += 1;
      if (this.held.has("up")) dy -= 1;
      if (this.held.has("down")) dy += 1;
      // one direction at a time, like the map (the last pressed wins ties by order above)
      if (dx && dy) dy = 0;
      if (dx || dy) {
        if (!moving) since = t;
        moving = true;
        this.dir = dx ? "side" : dy < 0 ? "up" : "down";
        if (dx) this.flip = dx > 0;
        this.pos.x = Math.max(0, Math.min((cols - 1) * TILE, this.pos.x + dx * SPEED * dt));
        this.pos.y = Math.max(TILE / 2, Math.min((rows - 1) * TILE, this.pos.y + dy * SPEED * dt));
      } else moving = false;
      this.pos.x = Math.min(this.pos.x, (cols - 1) * TILE);
      this.pos.y = Math.min(this.pos.y, (rows - 1) * TILE);
      const frames = F.walk[this.dir];
      const n = moving ? walkFrame(frames, t - since) : frames[1];
      // the party walks single file along the traveler's own footsteps, one a step behind another
      const head = this.trail[0];
      if (!head || Math.hypot(head.x - this.pos.x, head.y - this.pos.y) >= 1) this.trail.unshift({ x: this.pos.x, y: this.pos.y });
      if (this.trail.length > 400) this.trail.length = 400;
      const drawn = [];
      this.party.forEach((_, k) => {
        const at = this.along((k + 1) * STEP_BACK);
        const ahead = this.along((k + 1) * STEP_BACK - 4);
        const ddx = ahead.x - at.x, ddy = ahead.y - at.y;
        const dir = Math.abs(ddx) + Math.abs(ddy) < 0.5 ? "down" : Math.abs(ddx) > Math.abs(ddy) ? "side" : ddy < 0 ? "up" : "down";
        const f = F.walk[dir];
        drawn.push([moving && at.moved ? walkFrame(f, t - since + (k + 1) * 90) : f[1], at.x, at.y, dir === "side" ? ddx > 0 : false, k]);
      });
      drawn.push([n, this.pos.x, this.pos.y, this.flip, -1]);
      // lower on the screen draws on top
      drawn.sort((a, b) => a[2] - b[2]).forEach(([fr, x, y, flip, who]) => p.sprite(fr, x, y, flip, who));
    });
  }

  key(e, down) {
    if (!this.el) return;
    if (e.target.closest?.("input, textarea")) return;
    if (down && e.key === "Escape") {
      e.preventDefault(); e.stopPropagation();
      return this.scene || this.creator ? this.home() : this.close();
    }
    const d = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" }[e.key];
    if (d && this.stopWalk) {
      e.preventDefault(); e.stopPropagation();
      if (down) this.held.add(d); else this.held.delete(d);
      return;
    }
    if (down && this.sceneKeys?.[e.key]) { e.preventDefault(); e.stopPropagation(); this.sceneKeys[e.key](); }
    // keep the game underneath from reacting while the room is open
    if (down) e.stopPropagation();
  }

  editLook() {
    this.stopAll();
    const box = h("div");
    this.frame(box);
    this.creator = new Creator(box, {
      look: this.look,
      doneLabel: "Use this character",
      onCancel: () => this.home(),
      onDone: ({ look }) => {
        this.look = look;
        this.applyLooks();
        this.opts.onLook?.(look);
        this.home();
      },
    });
  }

  // one scene, with buttons for what the room would do
  play(key, label) {
    this.stopAll();
    this.held.clear();
    const size = key === "bridge" ? [BRIDGE_COLS, 3] : key === "climb" ? [CLIFF_COLS, CLIFF_ROWS] : key === "echo" ? [ECHO_COLS, ECHO_ROWS] : [ROOM_COLS, ROOM_ROWS];
    const canvas = h("canvas", { class: `quest-bridge${key === "climb" ? " quest-cliff" : ""}`, width: size[0] * TILE, height: size[1] * TILE, "aria-hidden": "true" });
    const status = h("p", { class: "quest-testroom-label", role: "status" });
    let count = 0;
    const counted = (total) => () => { count = Math.min(total, count + 1); this.scene.update(count); status.textContent = `${count} of ${total}`; };
    let buttons;
    if (key === "bridge" || key === "climb") {
      this.scene = (key === "bridge" ? bridgeScene : cliffScene)(canvas, PLANKS);
      buttons = [["A voice", counted(PLANKS)]];
    } else if (key === "echo") {
      this.scene = echoScene(canvas);
      buttons = [["Call out", () => this.scene.voice()]];
    } else if (key === "runes") {
      this.scene = SCENES.runes(canvas);
      let seq = [];
      buttons = [
        ["Show a pattern", () => { seq = Array.from({ length: 4 }, () => Math.floor(Math.random() * RUNES)); status.textContent = "Watch\u2026"; this.scene.flash(seq, () => { status.textContent = "Press the runes"; }); }],
        ["Right rune", () => this.scene.press(seq.shift() ?? 0, true)],
        ["Wrong rune", () => this.scene.press(0, false)],
        ["Open", () => this.scene.open()],
      ];
    } else if (key === "scales") {
      this.scene = SCENES.scales(canvas);
      const show = () => { const c = this.scene.counts(); status.textContent = `${c.left} left, ${c.right} right`; };
      buttons = [["Coin left", () => { this.scene.drop("left"); show(); }], ["Coin right", () => { this.scene.drop("right"); show(); }]];
    } else {
      this.scene = SCENES[key](canvas, PLANKS);
      buttons = [["A voice", counted(PLANKS)]];
    }
    this.sceneKeys = Object.fromEntries(buttons.map(([, fn], i) => [String(i + 1), fn]));
    this.frame(
      h("p", { class: "quest-testroom-label" }, label),
      canvas,
      status,
      h("div", { class: "quest-testroom-tools" },
        ...buttons.map(([text, fn], i) => h("button", { type: "button", class: "quest-btn", onclick: fn }, text, keyHint(i + 1))),
        h("button", { type: "button", class: "quest-btn quest-btn-secondary", onclick: () => this.play(key, label) }, "Again"),
        h("button", { type: "button", class: "quest-btn quest-btn-secondary", onclick: () => this.home() }, "Back")),
    );
  }
}
