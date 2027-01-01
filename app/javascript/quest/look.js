import { HAIR_STYLES, HAIR_ART, ACCESSORY_ART } from "./hair_art";
import { HAT_ART, HAT_DEFAULTS } from "./hat_art";

// A character's look for ACID QUEST party play: the traveler's own 16x16 walk frames, recolored
// (skin, hair, outfit) with an optional accessory drawn on in the sheet's palette, so every
// character matches the map's pixel art and walks with the same animation. Nothing is drawn
// freehand. The Guide's traveler and every party member use one of these.
//
// A look is { s: skin, h: hair color, y: hair style, o: outfit color, a: extra, e: eye color,
// w: outfit style, x: extra color, l: lenses, i: eye shape, t: hat, u: hat color }, each an index into
// the lists below (QuestPartyMember::LOOK_PARTS on the server keeps the same counts).
// buildSheet(rpgImage, look) draws the nine walk frames into a 144x24 canvas in SHEET_FRAMES order
// (each frame 16 wide, with HEAD rows of headroom above the 16x16 sprite for tall hair).

export const SKINS = [
  ["#f1c28f", "#d17f6b"], ["#f6d7b0", "#d9a07a"], ["#d69a4e", "#a8663a"],
  ["#c58c5c", "#8e5a3c"], ["#945848", "#6e3d33"], ["#5c3841", "#3f2530"],
];
export const HAIR_COLORS = [
  ["#433a5e", "#2b2742"], ["#945848", "#5c3841"], ["#d17f6b", "#945848"], ["#f3d040", "#d69a4e"],
  ["#f2f2f0", "#b9b5c3"], ["#b9b5c3", "#76747d"], ["#1f9983", "#22636b"], ["#8c3fbf", "#5a2a7f"], ["#d271a0", "#9c4a78"],
];
export { HAIR_STYLES };
// rows of headroom above each frame, for tall hair (buns, mohawks, afros): frames are 16 x (16 + HEAD)
export const HEAD = 8;
// the map's category colors, each with a darker fold
export const OUTFITS = [
  ["#d04648", "#8f2f31"], ["#597dce", "#3b558f"], ["#8c3fbf", "#5f2a82"], ["#d27d2c", "#925620"], ["#2c8c9c", "#1e606b"],
  ["#854c30", "#5c3421"], ["#d271a0", "#93506f"], ["#30346d", "#21244b"], ["#757161", "#514e43"], ["#346524", "#244619"],
];
// saved looks keep the index: add new ones at the end
export const OUTFIT_NAMES = ["Red", "Blue", "Purple", "Orange", "Teal", "Brown", "Pink", "Navy", "Gray", "Green"];
export const ACCESSORIES = ["None", "Round glasses", "Shades", "Headset", "Cap", "Beanie", "Flower", "Square glasses", "Cat-eye glasses", "Browline glasses", "Monocle", "Heart glasses"];
// iris colors (the first is the sprite's own dark eyes)
export const EYES = [
  ["#23213d", "#23213d"], ["#7a4a2e", "#4e2e1c"], ["#a8823a", "#6e5224"], ["#3f9a4f", "#276334"],
  ["#4a8be0", "#2d5ca0"], ["#8d92a6", "#5e6274"], ["#9a66d6", "#654196"], ["#d99a2b", "#9a6a18"],
];
// what the outfit is (its color is o); saved by index, add new ones at the end
export const WEAR = ["Tee", "Striped", "Two-tone", "Tank top", "Hoodie", "Jacket", "Vest", "Suit", "Overalls", "Puffer", "Kimono", "Scarf", "Dress", "Robe", "Cape"];
// the extras' color: frames, caps, beanies, headsets, the flower (0 = each extra's own)
export const EXTRA_COLORS = [
  null, ["#23213d", "#141228"], ["#8d92a6", "#5e6274"], ["#f2f2f0", "#b9b5c3"], ["#e0b03a", "#a07a1c"], ["#c0394a", "#85222f"],
  ["#e07ab0", "#a84f80"], ["#4a8be0", "#2d5ca0"], ["#3f9a4f", "#276334"], ["#9a66d6", "#654196"],
];
// glasses lenses (0 = the style's own; "clear": the eyes show through)
export const LENSES = [null, "clear", "#f2a6c8", "#cde8f4", "#f0c060", "#23213d"];
export const LENS_NAMES = ["Their own", "Clear", "Rose", "Sky", "Amber", "Dark"];
// hats have their own row so they go with glasses; Cap and Beanie stay extras for old saved looks
export const HAT_STYLES = ["None", "Cap", "Beanie", ...Object.keys(HAT_ART)];
export const EYE_SHAPES = ["Classic", "Lashes", "Sleepy", "Dot", "Closed", "Wink"];
export const LOOK_PARTS = {
  s: SKINS.length, h: HAIR_COLORS.length, y: HAIR_STYLES.length, o: OUTFITS.length, a: ACCESSORIES.length, e: EYES.length,
  w: WEAR.length, x: EXTRA_COLORS.length, l: LENSES.length, i: EYE_SHAPES.length, t: HAT_STYLES.length, u: EXTRA_COLORS.length,
};
export const isGlasses = (acc) => /glasses|Monocle|Shades/.test(acc || "");

// The traveler as the game has always drawn it (bald, no outfit color)
export const DEFAULT_LOOK = { s: 0, h: 0, y: 0, o: 0, a: 0, plain: true };
// A few ready-made looks to pick in one tap
export const PRESET_LOOKS = [
  { s: 1, h: 3, y: 11, o: 1, a: 0 }, { s: 4, h: 0, y: 8, o: 0, a: 0 }, { s: 2, h: 1, y: 5, o: 9, a: 1 },
  { s: 5, h: 0, y: 15, o: 6, a: 6 }, { s: 3, h: 6, y: 9, o: 7, a: 3 }, { s: 0, h: 2, y: 7, o: 8, a: 2 },
  // Long bangs with heart glasses (Meikayla's), and Flow with round glasses
  { s: 1, h: 1, y: 26, o: 7, a: 11, w: 4, l: 1 }, { s: 1, h: 1, y: 27, o: 1, a: 1, w: 4, x: 1, l: 1 },
];

export function normalizeLook(raw) {
  if (!raw || typeof raw !== "object") return null;
  const out = {};
  for (const [part, count] of Object.entries(LOOK_PARTS)) {
    const n = Math.floor(Number(raw[part]));
    out[part] = Number.isFinite(n) ? Math.min(Math.max(n, 0), count - 1) : 0;
  }
  return out;
}

export function randomLook(rand = Math.random) {
  const out = {};
  for (const [part, count] of Object.entries(LOOK_PARTS)) out[part] = Math.floor(rand() * count);
  return out;
}

export const lookKey = (look) => (!look || look.plain ? "plain" : ["s", "h", "y", "o", "a", "e", "w", "x", "l", "i", "t", "u"].map((k) => look[k] || 0).join("-"));

// the traveler's walk frames in the classic sheet, and where each lands in a look's sheet
export const WALK_FRAMES = { down: [1, 2, 3, 2], side: [20, 21, 22, 21], up: [52, 53, 54, 53] };
export const SHEET_FRAMES = [1, 2, 3, 20, 21, 22, 52, 53, 54];
export const sheetIndex = (n) => SHEET_FRAMES.indexOf(n);
const DIR_OF = (n) => (n < 20 ? "down" : n < 52 ? "side" : "up");

const SKIN = "241,194,143", SHADE = "209,127,107", INK = "#23213d", INK_RGB = "35,33,61";
// where the eyes are, [x, row from the top of the head, shade]
const EYE_PIXELS = { down: [[6, 7, 0], [6, 8, 1], [9, 7, 0], [9, 8, 1]], side: [[5, 6, 0], [5, 7, 1]] };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// Accessories as tiny pixel art over the head, rows counted from the top of the head; side frames
// face left (the game flips them for walking right). k = outline ink, W = white, D = dark grey,
// s = light grey, c = the outfit color, C = its fold, y = yellow, p = pink.
const ART = {
  ...ACCESSORY_ART,
  Headset: {
    down: [[0, "....DDDDDDDD...."], [5, ".DD..........DD."], [6, "DsD..........DsD"], [7, "DDD..........DDD"], [8, ".k............k."]],
    side: [[0, "....DDDDDDDD...."], [1, "...........D...."], [4, "..........DD...."], [5, ".........DsDD..."], [6, "..kkk....DDDD..."], [7, ".........DDD...."]],
    up: [[0, "....DDDDDDDD...."], [5, ".DD..........DD."], [6, "DsD..........DsD"], [7, "DDD..........DDD"]],
  },
  Cap: {
    down: [[0, "....kkkkkkkk...."], [1, "...kccccccccck.."], [2, "..kcccccccccck.."], [3, "..kCCCCCCCCCCk.."]],
    side: [[0, "....kkkkkkkk...."], [1, "...kcccccccck..."], [2, "..kccccccccck..."], [3, "kkCCCCCCCCCCk..."]],
    up: [[0, "....kkkkkkkk...."], [1, "...kccccccccck.."], [2, "..kccccCcccccck."], [3, "..kcccccccccck.."]],
  },
  Beanie: {
    down: [[0, "....kkkkkkkk...."], [1, "...kccWccWcck..."], [2, "..kcccccccccck.."], [3, "..kWWWWWWWWWWk.."]],
    side: [[0, "....kkkkkkkk...."], [1, "...kcWccWccck..."], [2, "..kccccccccck..."], [3, "..kWWWWWWWWWk..."]],
    up: [[0, "....kkkkkkkk...."], [1, "...kccWccWcck..."], [2, "..kcccccccccck.."], [3, "..kWWWWWWWWWWk.."]],
  },
  Flower: {
    down: [[0, "...........pkp.."], [1, "...........kyk.."], [2, "............p..."]],
    side: [[0, "........pkp....."], [1, "........kyk....."], [2, ".........p......"]],
    up: [[0, "..pkp..........."], [1, "..kyk..........."], [2, "...p............"]],
  },
};

// Draw the nine walk frames of a look from the classic sheet image
export function buildSheet(rpg, look) {
  const canvas = document.createElement("canvas");
  canvas.width = SHEET_FRAMES.length * 16;
  canvas.height = 16 + HEAD;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  SHEET_FRAMES.forEach((n, i) => ctx.drawImage(rpg, n * 16, 0, 16, 16, i * 16, HEAD, 16, 16));
  if (!look || look.plain) return canvas;
  const H = canvas.height;

  const skin = SKINS[look.s].map(hex), hair = HAIR_COLORS[look.h].map(hex), cloth = OUTFITS[look.o].map(hex);
  const style = HAIR_STYLES[look.y], acc = ACCESSORIES[look.a], wear = WEAR[look.w || 0];
  const accent = EXTRA_COLORS[look.x || 0]?.map(hex);
  const lensPick = LENSES[look.l || 0];
  const WHITE = hex("#f2f2f0"), LIGHT = hex("#b9b5c3"), NAVY = [hex("#30346d"), hex("#21244b")], GOLD = hex("#f3d040"), DARK = hex("#57546f");
  // the outfit, pixel by pixel on the body (x, row from the top of the head); null = the outfit color
  const arm = (x) => x <= 4 || x >= 11;
  const mid = (x) => x >= 7 && x <= 8;
  const pale = (shade) => (shade ? LIGHT : WHITE);
  function wearColor(x, r, shade) {
    switch (wear) {
      case "Striped": return r === 10 || r === 12 ? pale(shade) : null;
      case "Two-tone": return arm(x) ? pale(shade) : null;
      case "Tank top": return arm(x) && r <= 12 ? skin[shade] : null;
      case "Hoodie": return r === 12 && (x === 6 || x === 9) ? WHITE : r === 12 && !arm(x) ? cloth[1] : null;
      case "Jacket": return mid(x) && r <= 12 ? WHITE : null;
      case "Vest": return arm(x) || (mid(x) && r <= 11) ? pale(shade) : null;
      case "Suit": return mid(x) && r === 10 ? WHITE : mid(x) && r <= 12 ? cloth[shade] : r <= 13 ? NAVY[shade] : null;
      case "Overalls": return r === 10 && x !== 5 && x !== 10 ? WHITE : arm(x) && r <= 12 ? pale(shade) : null;
      case "Puffer": return r === 11 ? cloth[1] : r === 10 || r === 12 ? lighter(cloth[0]) : null;
      case "Kimono": return r === 10 && (x === 6 || x === 9) ? WHITE : r === 12 && !arm(x) ? DARK : null;
      case "Robe": return mid(x) ? GOLD : null;
      case "Cape": return r <= 12 ? (shade ? DARK : LIGHT) : null;
      default: return null;
    }
  }
  const img = ctx.getImageData(0, 0, canvas.width, H);
  const px = img.data;
  SHEET_FRAMES.forEach((n, i) => {
    const dir = DIR_OF(n);
    const x0 = i * 16;
    // the top of the head (walk frames bob up a row)
    let top = -1;
    for (let y = 0; y < H && top < 0; y++) {
      for (let x = 0; x < 16; x++) if (px[(y * canvas.width + x0 + x) * 4 + 3]) { top = y; break; }
    }
    top = Math.max(top, 0);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < 16; x++) {
        const at = (y * canvas.width + x0 + x) * 4;
        if (!px[at + 3]) continue;
        const rgb = `${px[at]},${px[at + 1]},${px[at + 2]}`;
        if (rgb !== SKIN && rgb !== SHADE) continue;
        const shade = rgb === SHADE ? 1 : 0;
        const r = y - top;
        const color = r >= 10 && r <= 14 ? wearColor(x, r, shade) || cloth[shade] : skin[shade];
        px[at] = color[0]; px[at + 1] = color[1]; px[at + 2] = color[2];
      }
    }
    const colors = {
      k: hex(INK), W: hex("#f2f2f0"), D: hex("#57546f"), s: hex("#b9b5c3"), c: cloth[0], C: cloth[1], y: hex("#f3d040"), p: hex("#d271a0"),
      g: hex("#cde8f4"), a: hex(INK), f: hex("#5d5a7c"), r: hex("#c0394a"), H: hair[0], S: hair[1], L: lighter(hair[0]),
    };
    // eye color: the dark column of each eye (the row above stays as the lid)
    const iris = EYES[look.e || 0].map(hex);
    for (const [ex, ey, shade] of EYE_PIXELS[dir] || []) {
      const at = ((top + ey) * canvas.width + x0 + ex) * 4;
      if (`${px[at]},${px[at + 1]},${px[at + 2]}` !== INK_RGB) continue;
      px[at] = iris[shade][0]; px[at + 1] = iris[shade][1]; px[at + 2] = iris[shade][2];
    }
    // eye shape, then what goes over the body, the hair, and the extra
    paint(EYE_ART[EYE_SHAPES[look.i || 0]]?.[dir], top, x0, { ...colors, I: iris[0], i: iris[1], K: skin[0] });
    paint(WEAR_ART[wear]?.[dir], top, x0, colors, WEAR_BEHIND.has(wear) && dir !== "up");
    const bare = px.slice(); // the frame before the hair, to take hair away under a hat
    const hairAt = [];
    paint(HAIR_ART[style]?.[dir], top, x0, colors, false, hairAt);
    const g = GLASSES_DEFAULTS[acc];
    const extra = g
      ? { ...colors, I: iris[0], F: accent?.[0] || hex(g[0]), G: lensPick === "clear" ? null : lensPick ? hex(lensPick) : g[1] && hex(g[1]) }
      : accent ? { ...colors, c: accent[0], C: accent[1], D: accent[1], s: accent[0], p: accent[0] } : colors;
    paint(ART[acc]?.[dir], top - (HATS.has(acc) ? HAT_LIFT[style] || 0 : 0), x0, extra);
    // the hat, lifted over big hair but kept inside the headroom
    const hat = HAT_STYLES[look.t || 0];
    const hatArt = ART[hat]?.[dir] || HAT_ART[hat]?.[dir] || (dir === "up" ? flipArt(HAT_ART[hat]?.down) : HAT_ART[hat]?.down);
    if (hatArt) {
      const own = HAT_DEFAULTS[hat]?.map(hex);
      const hc = EXTRA_COLORS[look.u || 0]?.map(hex) || own || (ART[hat] ? cloth : null);
      const hatColors = { ...colors, e: hex("#3f9a4f"), b: hex("#4a8be0") };
      if (hc) Object.assign(hatColors, { c: hc[0], C: hc[1], l: lighter(hc[0]), D: hc[1], s: ART[hat] ? hc[0] : colors.s });
      else hatColors.l = lighter(colors.c);
      // brimmed hats tuck the hair under them (hair above the brim goes); small toppers like a
      // crown sit on top of the hair, and only cut it if the headroom runs out
      const highest = Math.min(...hatArt.map(([row]) => row));
      const lowest = Math.max(...hatArt.map(([row]) => row));
      const fit = HAT_FIT[hat] ?? { cut: 1 };
      let lift = 0, cut = fit.cut;
      const under = new Map(); // a topper's lowest row in each of its columns
      if (fit.sit) {
        // rest on the hairline under the hat: the middle of each column's hair top, so one tuft
        // (a mohawk, a bun, a ponytail) doesn't lift it; tufts above the hat's bottom tuck under
        for (const [row, line] of hatArt) for (let x = 0; x < 16; x++) if (line[x] !== ".") under.set(x, Math.max(under.get(x) ?? row, row));
        const cols = new Set(under.keys());
        const tops = new Map();
        for (const at of hairAt) {
          const x = (at / 4) % canvas.width - x0, y = Math.floor(at / 4 / canvas.width);
          if (cols.has(x)) tops.set(x, Math.min(tops.get(x) ?? 0, y - top));
        }
        const line = [...cols].map((x) => tops.get(x) ?? 0).sort((p, q) => p - q);
        const hairTop = line[Math.floor(line.length / 2)];
        lift = Math.max(0, Math.min(-hairTop, top + highest));
        cut = fit.float ? -Infinity : lowest - lift;
      }
      for (const at of hairAt) {
        const r = Math.floor(at / 4 / canvas.width) - top;
        if (r >= cut) continue;
        if (fit.sit) { const x = (at / 4) % canvas.width - x0; if (!under.has(x) || r >= under.get(x) - lift) continue; }
        for (let k = 0; k < 4; k++) px[at + k] = bare[at + k];
      }
      paint(hatArt, top - lift, x0, hatColors);
    }
  });
  ctx.putImageData(img, 0, 0);
  return canvas;

  // behind: only where nothing is drawn yet (a cape behind the body)
  // marks: collects where it drew (the hair, so a hat can take it away)
  function paint(art, top, x0, colors, behind = false, marks = null) {
    if (!art) return;
    for (const [row, line] of art) {
      const y = top + row;
      if (y < 0 || y >= H) continue;
      for (let x = 0; x < 16; x++) {
        const c = colors[line[x]];
        if (!c) continue;
        const at = (y * canvas.width + x0 + x) * 4;
        if (behind && px[at + 3]) continue;
        px[at] = c[0]; px[at + 1] = c[1]; px[at + 2] = c[2]; px[at + 3] = 255;
        marks?.push(at);
      }
    }
  }
}

// each glasses style's own frame and lens colors
const GLASSES_DEFAULTS = {
  "Round glasses": ["#23213d", "#f2f2f0"], "Square glasses": ["#23213d", "#cde8f4"], "Cat-eye glasses": ["#c0394a", "#cde8f4"],
  "Browline glasses": ["#23213d", "#cde8f4"], Monocle: ["#f3d040", "#cde8f4"], "Heart glasses": ["#c0394a", "#d271a0"], Shades: ["#23213d", null],
};

// eye shapes over the eyes (the left eye is cols 5-6, the right 9-10); I/i = iris, K = skin
const EYE_ART = {
  "Lashes": { down: [[6, "....kkk..kkk...."]], side: [[5, "....kkk........."]] },
  "Sleepy": { down: [[6, ".....KK..KK....."], [7, ".....kk..kk....."], [8, ".....WI..IW....."]], side: [[5, ".....KK........."], [6, ".....kk........."], [7, ".....IW........."]] },
  "Dot": { down: [[6, ".....KK..KK....."], [7, ".....Kk..kK....."], [8, ".....Kk..kK....."]], side: [[5, ".....KK........."], [6, ".....kK........."], [7, ".....kK........."]] },
  "Closed": { down: [[6, ".....KK..KK....."], [7, ".....kk..kk....."], [8, ".....KK..KK....."]], side: [[5, ".....KK........."], [6, ".....kk........."], [7, ".....KK........."]] },
  "Wink": { down: [[6, ".........KK....."], [7, ".........kk....."], [8, ".........KK....."]] },
};

// outfits that add shapes: skirts, a scarf, a cape (drawn behind the body; over the back from behind)
const WEAR_ART = {
  "Dress": { down: [[12, "...kcccccccck..."], [13, "..kcccccccccck.."], [14, "..kCCCCCCCCCCk.."], [15, "...kkkkkkkkkk..."]], side: [[12, "....kcccccck...."], [13, "...kcccccccck..."], [14, "...kCCCCCCCCk..."], [15, "....kkkkkkkk...."]], up: [[12, "...kcccccccck..."], [13, "..kcccccccccck.."], [14, "..kCCCCCCCCCCk.."], [15, "...kkkkkkkkkk..."]] },
  "Robe": { down: [[12, "...kccccyycck..."], [13, "..kcccccyyccck.."], [14, "..kCCCCyyCCCCk.."], [15, "...kkkkkkkkkk..."]], side: [[12, "....kcccccck...."], [13, "...kcccccccck..."], [14, "...kCCCyyCCCk..."], [15, "....kkkkkkkk...."]], up: [[12, "...kcccccccck..."], [13, "..kcccccccccck.."], [14, "..kCCCCyyCCCCk.."], [15, "...kkkkkkkkkk..."]] },
  "Scarf": { down: [[10, "...kWsWsWsWsk..."], [11, "..........kWk..."], [12, "..........ksk..."]], side: [[10, "....kWsWsWk....."], [11, ".........kWk...."], [12, ".........ksk...."]], up: [[10, "...kWsWsWsWsk..."], [11, "......kWk......."]] },
  "Cape": { down: [[10, "kcccccccccccccck"], [11, "kcccccccccccccck"], [12, "kCccccccccccccCk"], [13, ".kCCCCCCCCCCCCk."], [14, "..kkkkkkkkkkkk.."]], side: [[10, "........kccck..."], [11, "........kcccck.."], [12, "........kccccck."], [13, "........kCCCCCk."], [14, "........kkkkkk.."]], up: [[10, "...kccyyyycck..."], [11, "..kcccccccccck.."], [12, "..kcccccccccck.."], [13, "..kCCCCCCCCCCk.."], [14, "...kkkkkkkkkk..."]] },
};
const WEAR_BEHIND = new Set(["Cape"]);

// how each hat meets the hair: cut = hair above this row (from the top of the head) goes under
// the hat; sit = the hat sits on top of the hair instead
const HAT_FIT = {
  Cap: { cut: 2 }, Beanie: { cut: 2 }, "Bucket hat": { cut: 2 }, Beret: { cut: 2 }, "Top hat": { cut: 0 }, "Cowboy hat": { cut: 1 },
  "Wizard hat": { cut: 1 }, "Chef hat": { cut: 1 }, "Pirate hat": { cut: 1 }, "Straw hat": { cut: 2 }, "Hard hat": { cut: 2 },
  "Propeller cap": { cut: 2 }, "Santa hat": { cut: 2 }, "Viking helmet": { cut: 1 }, Bandana: { cut: 1 }, Earmuffs: { cut: 0 },
  Crown: { sit: true }, Tiara: { sit: true }, "Party hat": { sit: true }, Halo: { sit: true, float: true }, Bow: { sit: true },
  "Flower crown": { sit: true }, "Cat ears": { sit: true }, Horns: { sit: true },
};
// caps and beanies worn as the extra (older looks) sit on top of big hair
const HATS = new Set(["Cap", "Beanie"]);
const HAT_LIFT = {
  Afro: 4, Curly: 3, Spiky: 2, Shaggy: 1, "Side part": 1, Bob: 1, Long: 1, Wavy: 1, Locs: 1,
  Ringlets: 2, "Long spiky": 3, Swoop: 1, Hime: 1, "Center part": 1, Waves: 1, "Side braid": 1, Headwrap: 3,
};

// the back view of a front drawing: left and right swap
const flipArt = (art) => art && art.map(([row, line]) => [row, [...line].reverse().join("")]);
const lighter = (rgb) => rgb.map((v) => Math.min(255, Math.round(v + (255 - v) * 0.35)));
