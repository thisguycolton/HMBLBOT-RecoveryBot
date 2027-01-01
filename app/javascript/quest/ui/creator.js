import { h } from "./topic_flow";
import { loop, painter, sheets, TILE } from "./tile_scenes";
import { F } from "../world/tiles";
import {
  SKINS, HAIR_COLORS, HAIR_STYLES, OUTFITS, OUTFIT_NAMES, ACCESSORIES, EYES, PRESET_LOOKS, WALK_FRAMES,
  WEAR, EXTRA_COLORS, LENSES, LENS_NAMES, EYE_SHAPES, HAT_STYLES, isGlasses,
  buildSheet, lookKey, normalizeLook, randomLook, sheetIndex, HEAD,
} from "../look";

// The character creator, one step at a time like a setup wizard (Start, Face, Hair, Outfit, Hat,
// Extras), with the character walking round a little scene the whole way. Start has the nickname,
// ready-made looks and Random; the steps along the top jump straight to any step. Used for the Guide's traveler
// (Guide menu > My character) and by people joining the party from their phone (/q/:code).
//
// new Creator(el, { look, nickname, askName, signedIn, saveDefault, title, doneLabel, onDone, onCancel })
//   onDone({ look, nickname, save })
export const NICKNAME_MAX = 12;

const COLOR_NAMES = ["Its own", "Black", "Silver", "White", "Gold", "Red", "Pink", "Blue", "Green", "Purple"];
// swatches for the extra and hat colors (the first keeps each one's own colors)
const EXTRA_SWATCHES = EXTRA_COLORS.map((c) => c || ["#f6f6f8", "#c8c4d2"]);
const LENS_SWATCHES = LENSES.map((c) => (c === null ? ["#cde8f4", "#5d5a7c"] : c === "clear" ? ["#f6f6f8", "#dcdce4"] : [c, c]));
// eye shapes are shown as a close-up of the face
const FACE = { x: 3, y: HEAD + 5, w: 10, h: 6 };

export default class Creator {
  constructor(el, opts = {}) {
    this.el = el;
    this.opts = opts;
    this.look = normalizeLook(opts.look) || { s: 0, h: 0, y: 1, o: 1, a: 0 };
    this.step = 0;
    this.render();
  }

  set(part, value) {
    this.look = { ...this.look, [part]: value };
    this.refresh();
  }

  // show one step of the wizard
  go(step) {
    if (step > this.step && this.step === 0 && !this.nameOk()) return;
    this.step = Math.max(0, Math.min(step, this.pages.length - 1));
    const last = this.step === this.pages.length - 1;
    this.pages.forEach((pg, i) => { pg.hidden = i !== this.step; });
    for (const t of this.el.querySelectorAll("[data-step]")) {
      const i = Number(t.dataset.step);
      t.setAttribute("aria-current", i === this.step ? "step" : "false");
      t.classList.toggle("is-done", i < this.step);
    }
    this.backBtn.hidden = this.step === 0 && !this.opts.onCancel;
    this.backBtn.textContent = this.step === 0 ? "Cancel" : "Back";
    this.nextBtn.hidden = last;
    this.doneBtn.hidden = !last;
    this.error.textContent = "";
    this.showPicked();
  }

  nameOk() {
    if (!this.nameInput || this.nameInput.value.trim()) return true;
    this.error.textContent = "Pick a nickname: a first name or a made-up one.";
    this.nameInput.focus();
    return false;
  }

  // bring each sideways row's picked one into view
  showPicked(smooth = false) {
    for (const b of this.el.querySelectorAll('.quest-scroller-track [aria-pressed="true"]')) {
      const track = b.parentElement;
      const left = b.offsetLeft - track.offsetLeft - (track.clientWidth - b.offsetWidth) / 2;
      track.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
    }
  }

  refresh() {
    for (const b of this.el.querySelectorAll("[data-part]")) {
      b.setAttribute("aria-pressed", String(this.look[b.dataset.part] === Number(b.dataset.value)));
    }
    // colors that only mean something once there is an extra, a hat or glasses
    const acc = ACCESSORIES[this.look.a];
    for (const [part, show] of [["x", this.look.a > 0], ["l", isGlasses(acc)], ["u", this.look.t > 0]]) {
      const r = this.el.querySelector(`[data-row="${part}"]`);
      if (r) r.hidden = !show;
    }
    this.drawPics();
  }

  // The hair style and extra buttons show the character wearing each one, in its current colors
  drawPics() {
    const pics = [...this.el.querySelectorAll("canvas[data-pic]")];
    if (!pics.length) return;
    sheets().then(({ rpg }) => {
      for (const c of pics) {
        const part = c.dataset.pic, value = Number(c.dataset.value);
        // styles are shown bare-headed, so a cap or beanie doesn't hide the hair
        const look = { ...this.look, [part]: value, ...(part === "y" ? { a: 0, t: 0 } : {}) };
        const ctx = c.getContext("2d");
        const sx = sheetIndex(WALK_FRAMES.down[1]) * TILE;
        ctx.clearRect(0, 0, c.width, c.height);
        if (part === "i") ctx.drawImage(buildSheet(rpg, { ...look, a: 0 }), sx + FACE.x, FACE.y, FACE.w, FACE.h, 0, 0, FACE.w, FACE.h);
        else ctx.drawImage(buildSheet(rpg, look), sx, 0, TILE, TILE + HEAD, 0, 0, TILE, TILE + HEAD);
      }
    });
  }

  render() {
    const o = this.opts;
    const preview = h("canvas", { class: "quest-creator-preview", width: 4 * TILE, height: 2 * TILE, "aria-hidden": "true" });
    this.stopPreview?.();
    this.stopPreview = walkingPreview(preview, () => this.look);

    const swatches = (part, colors, names) =>
      h("div", { class: "quest-swatches" }, ...colors.map(([c, d], i) =>
        h("button", { type: "button", class: "quest-swatch", "data-part": part, "data-value": String(i), style: `--sw:${c};--sw2:${d}`, title: names?.[i] || "", "aria-label": names?.[i] || `${part} ${i + 1}`, onclick: () => this.set(part, i) })));
    // a row that scrolls sideways, with arrows
    const pictures = (part, names) => {
      const track = h("div", { class: "quest-scroller-track", role: "group" }, ...names.map((name, i) =>
        h("button", { type: "button", class: "quest-chip quest-pic-chip", "data-part": part, "data-value": String(i), title: name, onclick: () => this.set(part, i) },
          part === "i"
            ? h("canvas", { class: "quest-pic quest-pic-face", width: FACE.w, height: FACE.h, "data-pic": part, "data-value": String(i), "aria-hidden": "true" })
            : h("canvas", { class: "quest-pic", width: TILE, height: TILE + HEAD, "data-pic": part, "data-value": String(i), "aria-hidden": "true" }),
          h("span", {}, name))));
      const arrow = (dir, label) => h("button", { type: "button", class: "quest-scroller-arrow", "aria-label": label, onclick: () => track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: "smooth" }) }, dir < 0 ? "\u2039" : "\u203a");
      return h("div", { class: "quest-scroller" }, arrow(-1, "Scroll left"), track, arrow(1, "Scroll right"));
    };
    const row = (label, control, part) => h("div", { class: "quest-creator-row", ...(part ? { "data-row": part } : {}) }, h("span", { class: "quest-creator-label" }, label), control);

    const presets = h("div", { class: "quest-swatches" }, ...PRESET_LOOKS.map((lk) => {
      const c = h("canvas", { class: "quest-preset", width: TILE, height: TILE + HEAD });
      sheets().then(({ rpg }) => c.getContext("2d").drawImage(buildSheet(rpg, lk), sheetIndex(WALK_FRAMES.down[1]) * TILE, 0, TILE, TILE + HEAD, 0, 0, TILE, TILE + HEAD));
      return h("button", { type: "button", class: "quest-preset-btn", "aria-label": "A ready-made look", onclick: () => { this.look = { ...lk }; this.refresh(); this.showPicked(true); } }, c);
    }));

    this.nameInput = o.askName
      ? h("input", { class: "quest-input", type: "text", maxlength: String(NICKNAME_MAX), placeholder: "A first name or a made-up one", value: o.nickname || "", autocomplete: "off", "aria-label": "Nickname" })
      : null;
    this.saveBox = o.signedIn ? h("input", { type: "checkbox", ...(o.saveDefault === false ? {} : { checked: "" }) }) : null;
    const error = h("p", { class: "quest-error-text", role: "alert" });
    this.error = error;

    const STEPS = [
      ["Start", [
        this.nameInput ? row("Nickname", this.nameInput) : null,
        row("Ready-made", presets),
      ]],
      ["Face", [
        row("Skin", swatches("s", SKINS)),
        row("Eyes", swatches("e", EYES.map(([c, d], i) => (i === 0 ? ["#23213d", "#4a4668"] : [c, d])))),
        row("Eye shape", pictures("i", EYE_SHAPES)),
      ]],
      ["Hair", [row("Hair color", swatches("h", HAIR_COLORS)), row("Style", pictures("y", HAIR_STYLES))]],
      ["Outfit", [row("Outfit", pictures("w", WEAR)), row("Color", swatches("o", OUTFITS, OUTFIT_NAMES))]],
      ["Hat", [row("Hat", pictures("t", HAT_STYLES)), row("Hat color", swatches("u", EXTRA_SWATCHES, COLOR_NAMES), "u")]],
      ["Extras", [
        row("Extra", pictures("a", ACCESSORIES)),
        row("Extra color", swatches("x", EXTRA_SWATCHES, COLOR_NAMES), "x"),
        row("Lenses", swatches("l", LENS_SWATCHES, LENS_NAMES), "l"),
        this.saveBox ? h("label", { class: "quest-check" }, this.saveBox, " Save this character to my account") : null,
      ]],
    ];
    this.pages = STEPS.map(([name, rows], i) => h("div", { class: "quest-creator-rows", "data-page": String(i), role: "group", "aria-label": name }, ...rows.filter(Boolean)));
    const steps = h("ol", { class: "quest-steps" }, ...STEPS.map(([name], i) =>
      h("li", {}, h("button", { type: "button", class: "quest-step", "data-step": String(i), onclick: () => this.go(i) }, h("b", {}, String(i + 1)), h("span", {}, name)))));
    this.backBtn = h("button", { type: "button", class: "quest-btn quest-btn-secondary", onclick: () => (this.step === 0 ? this.close(o.onCancel) : this.go(this.step - 1)) }, "Back");
    this.nextBtn = h("button", { type: "button", class: "quest-btn", "data-creator-next": "", onclick: () => this.go(this.step + 1) }, "Next");
    this.doneBtn = h("button", { type: "button", class: "quest-btn", "data-creator-done": "", onclick: () => this.done() }, o.doneLabel || "Done");

    this.el.replaceChildren(...[
      o.title ? h("p", { class: "quest-creator-title" }, o.title) : null,
      steps,
      h("div", { class: "quest-creator" }, h("div", { class: "quest-creator-side" }, preview,
        h("button", { type: "button", class: "quest-btn quest-btn-secondary", onclick: () => { this.look = randomLook(); this.refresh(); this.showPicked(true); } }, "Random")), h("div", { class: "quest-creator-pages" }, ...this.pages)),
      error,
      h("div", { class: "quest-card-foot" }, this.backBtn, this.nextBtn, this.doneBtn),
    ].filter(Boolean)); // (a null child would show as "null")
    this.refresh();
    requestAnimationFrame(() => this.go(this.step));
  }

  done() {
    const nickname = this.nameInput?.value.trim().slice(0, NICKNAME_MAX) || "";
    if (!this.nameOk()) { this.go(0); return; }
    this.opts.onDone?.({ look: { ...this.look }, nickname, save: !!this.saveBox?.checked });
  }

  showError(message) {
    this.error.textContent = message || "";
  }

  close(then) {
    this.stopPreview?.();
    then?.();
  }
}

// The character walking round a little patch of grass: down, left, up, right
export function walkingPreview(canvas, getLook) {
  let sheet = null, key = null;
  const order = [["down", false], ["side", false], ["up", false], ["side", true]];
  return loop(canvas, (ctx, t, art) => {
    const p = painter(ctx, art);
    const look = getLook();
    if (lookKey(look) !== key) { key = lookKey(look); sheet = buildSheet(art.rpg, look); }
    // as wide as the box, drawn 3x (the character stays the same size, in the middle)
    const wide = Math.max(4 * TILE, Math.round(canvas.clientWidth / 3));
    if (canvas.width !== wide) { canvas.width = wide; ctx.imageSmoothingEnabled = false; }
    for (let c = 0; c < Math.ceil(wide / TILE); c++) for (let r = 0; r < 2; r++) p.rpg(F.grass[(c * 3 + r * 2) % F.grass.length], c * TILE, r * TILE);
    const [dir, flip] = order[Math.floor(t / 1400) % 4];
    const n = WALK_FRAMES[dir][Math.floor(t / 150) % 4];
    drawFrame(ctx, sheet, n, Math.round(wide / 2 - TILE / 2), TILE / 2 + 1, flip);
  });
}

// One walk frame (a classic-sheet frame number) of a look's sheet, its 16x16 body at x, y (the
// hair's headroom goes above); side frames face left
export function drawFrame(ctx, sheet, n, x, y, flip = false) {
  const i = sheetIndex(n);
  if (i < 0) return;
  const hh = TILE + HEAD;
  ctx.save();
  if (flip) {
    ctx.translate(Math.round(x) + TILE, Math.round(y) - HEAD);
    ctx.scale(-1, 1);
    ctx.drawImage(sheet, i * TILE, 0, TILE, hh, 0, 0, TILE, hh);
  } else {
    ctx.drawImage(sheet, i * TILE, 0, TILE, hh, Math.round(x), Math.round(y) - HEAD, TILE, hh);
  }
  ctx.restore();
}
