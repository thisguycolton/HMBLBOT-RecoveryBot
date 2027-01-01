import { HAIR_STYLES, HAIR_ART, ACCESSORY_ART } from "./hair_art";

// A character's look for ACID QUEST party play: the traveler's own 16x16 walk frames, recolored
// (skin, hair, outfit) with an optional accessory drawn on in the sheet's palette, so every
// character matches the map's pixel art and walks with the same animation. Nothing is drawn
// freehand. The Guide's traveler and every party member use one of these.
//
// A look is { s: skin, h: hair color, y: hair style, o: outfit, a: accessory }, each an index into
// the lists below (QuestPartyMember::LOOK_PARTS on the server keeps the same counts).
// buildSheet(rpgImage, look) draws the nine walk frames into a 144x20 canvas in SHEET_FRAMES order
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
export const HEAD = 4;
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
export const LOOK_PARTS = { s: SKINS.length, h: HAIR_COLORS.length, y: HAIR_STYLES.length, o: OUTFITS.length, a: ACCESSORIES.length, e: EYES.length };

// The traveler as the game has always drawn it (bald, no outfit color)
export const DEFAULT_LOOK = { s: 0, h: 0, y: 0, o: 0, a: 0, plain: true };
// A few ready-made looks to pick in one tap
export const PRESET_LOOKS = [
  { s: 1, h: 3, y: 11, o: 1, a: 0 }, { s: 4, h: 0, y: 8, o: 0, a: 0 }, { s: 2, h: 1, y: 5, o: 9, a: 1 },
  { s: 5, h: 0, y: 15, o: 6, a: 6 }, { s: 3, h: 6, y: 9, o: 7, a: 3 }, { s: 0, h: 2, y: 7, o: 8, a: 2 },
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

export const lookKey = (look) => (!look || look.plain ? "plain" : `${look.s}-${look.h}-${look.y}-${look.o}-${look.a}-${look.e || 0}`);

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
  const style = HAIR_STYLES[look.y], acc = ACCESSORIES[look.a];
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
        const color = r >= 10 && r <= 14 ? cloth[shade] : skin[shade];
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
    paint(HAIR_ART[style]?.[dir], top, x0, colors);
    paint(ART[acc]?.[dir], top - (HATS.has(acc) ? HAT_LIFT[style] || 0 : 0), x0, colors);
  });
  ctx.putImageData(img, 0, 0);
  return canvas;

  function paint(art, top, x0, colors) {
    if (!art) return;
    for (const [row, line] of art) {
      const y = top + row;
      if (y < 0 || y >= H) continue;
      for (let x = 0; x < 16; x++) {
        const c = colors[line[x]];
        if (!c) continue;
        const at = (y * canvas.width + x0 + x) * 4;
        px[at] = c[0]; px[at + 1] = c[1]; px[at + 2] = c[2]; px[at + 3] = 255;
      }
    }
  }
}

// caps and beanies sit on top of big hair
const HATS = new Set(["Cap", "Beanie"]);
const HAT_LIFT = {
  Afro: 4, Curly: 3, Spiky: 2, Shaggy: 1, "Side part": 1, Bob: 1, Long: 1, Wavy: 1, Locs: 1,
  Ringlets: 2, "Long spiky": 3, Swoop: 1, Hime: 1, "Center part": 1, Waves: 1, "Side braid": 1, Headwrap: 3,
};

const lighter = (rgb) => rgb.map((v) => Math.min(255, Math.round(v + (255 - v) * 0.35)));
