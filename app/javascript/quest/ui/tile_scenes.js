import { F, XF } from "../world/tiles";
import { buildSheet, lookKey, sheetIndex, HEAD } from "../look";
import sheetUrl from "../assets/classic_rpg.png";
import extraUrl from "../assets/classic_rpg_extra.png";

// Little animated scenes for the whole-room tiles, drawn on a canvas with the map's own tiles
// and the traveler's own walk frames, so a card looks like a piece of the map:
//   bridgeScene - a river; each voice drops a plank in, and once it's whole the traveler walks over
//   cliffScene  - a cliff; each voice sinks the hiking pick a foothold higher and the traveler
//                 climbs up to it, then over the top
// Each returns { update(count), stop() }. The scene stops by itself once its canvas leaves the page.

export const TILE = 16;
export const BRIDGE_COLS = 7; // a bank, five planks of river, a bank
export const CLIFF_COLS = 7;
export const CLIFF_ROWS = 8; // high ground, lip, five rows of rock face, the road below

const WATER_FRAME_MS = 550; // the map's two-frame shimmer
const WALK_FRAME_MS = 140;
export const WALK_SPEED = 30; // px per second at 1x
const DROP_MS = 260;

let sheetPromise = null;
export function sheets() {
  const load = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  sheetPromise ||= Promise.all([load(sheetUrl), load(extraUrl)]).then(([rpg, extra]) => ({ rpg, extra }));
  return sheetPromise;
}

export const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// A drawing loop on one canvas: calls draw(ctx, t, art) every frame until stopped
export function loop(canvas, draw) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  let raf = null, stopped = false, art = null;
  const frame = (t) => {
    if (stopped) return;
    if (!canvas.isConnected && art) return stop();
    if (art) draw(ctx, t, art);
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    stopped = true;
    if (raf) cancelAnimationFrame(raf);
  };
  sheets().then((loaded) => {
    art = loaded;
    if (!stopped) raf = requestAnimationFrame(frame);
  });
  return stop;
}

// Party play: the Guide's look for the traveler, and the first few party members, who stand or
// walk beside the traveler in these scenes (the Guide first). Set by QuestApp.
let sceneLooks = { traveler: null, party: [] };
const lookSheets = new Map();
export const SCENE_PARTY = 3;
export function setSceneLooks({ traveler = sceneLooks.traveler, party = sceneLooks.party } = {}) {
  sceneLooks = { traveler, party: (party || []).slice(0, SCENE_PARTY) };
}
// The bug test room's own looks win while it's open, so the journey's party check (every couple of
// seconds) can't swap its pretend party out from under a scene that's playing; null when it closes
let testLooks = null;
export function setTestLooks(looks) {
  testLooks = looks ? { traveler: looks.traveler || null, party: (looks.party || []).slice(0, SCENE_PARTY) } : null;
}
const looksNow = () => testLooks || sceneLooks;
const sheetFor = (rpg, look) => {
  if (!look || look.plain) return null;
  const k = lookKey(look);
  if (!lookSheets.has(k)) lookSheets.set(k, buildSheet(rpg, look));
  return lookSheets.get(k);
};

export function painter(ctx, { rpg, extra }) {
  return {
    // how many party members walk with the traveler in a scene
    partySize: () => looksNow().party.length,
    rpg(n, x, y) {
      ctx.drawImage(rpg, n * TILE, 0, TILE, TILE, Math.round(x), Math.round(y), TILE, TILE);
    },
    extra(name, x, y) {
      const n = XF(name);
      ctx.drawImage(extra, (n % 16) * TILE, Math.floor(n / 16) * TILE, TILE, TILE, Math.round(x), Math.round(y), TILE, TILE);
    },
    // the traveler's sheet frames face left; flip for walking right. who: -1 the traveler (in the
    // Guide's look), 0.. a party member
    sprite(n, x, y, flip = false, who = -1) {
      const looks = looksNow();
      const sheet = sheetFor(rpg, who < 0 ? looks.traveler : looks.party[who]);
      const src = sheet && sheetIndex(n) >= 0 ? sheet : rpg;
      const sx = src === rpg ? n * TILE : sheetIndex(n) * TILE;
      const head = src === rpg ? 0 : HEAD; // a look's frames have headroom for tall hair
      if (!flip) return ctx.drawImage(src, sx, 0, TILE, TILE + head, Math.round(x), Math.round(y) - head, TILE, TILE + head);
      ctx.save();
      ctx.translate(Math.round(x) + TILE, Math.round(y) - head);
      ctx.scale(-1, 1);
      ctx.drawImage(src, sx, 0, TILE, TILE + head, 0, 0, TILE, TILE + head);
      ctx.restore();
    },
    px(color, x, y, w = 1, h = 1) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    },
  };
}

// Moves a value toward a target at a steady speed; reports whether it is still moving
export function stepToward(state, target, dt, speed) {
  const d = target - state.pos;
  if (Math.abs(d) < 0.01) {
    state.pos = target;
    return false;
  }
  state.pos += Math.sign(d) * Math.min(Math.abs(d), speed * dt);
  return true;
}

export const walkFrame = (frames, t) => frames[Math.floor(t / WALK_FRAME_MS) % frames.length];

export function bridgeScene(canvas, total) {
  let count = 0;
  let dropped = []; // when each plank started falling
  let builtAt = null;
  const walker = { pos: 0 };
  let last = null;
  const endX = (BRIDGE_COLS - 1) * TILE;
  const roadY = TILE - 3;

  const stop = loop(canvas, (ctx, t, art) => {
    const p = painter(ctx, art);
    const dt = last == null ? 0 : Math.min(0.1, (t - last) / 1000);
    last = t;
    const phase = Math.floor(t / WATER_FRAME_MS) % 2;
    const still = reducedMotion();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < BRIDGE_COLS; c++) {
        if (c === 0 || c === BRIDGE_COLS - 1) {
          p.rpg(F.grass[(r * 3 + c) % F.grass.length], c * TILE, r * TILE);
          if (r === 1) p.rpg(F.dirt.TB, c * TILE, r * TILE); // the road runs up to the water
          continue;
        }
        const mask = c === 1 ? 8 : c === BRIDGE_COLS - 2 ? 2 : 0; // shoreline on the bank side
        if (mask) p.extra(`shore_${mask}_${phase ? "b" : "a"}`, c * TILE, r * TILE);
        else p.rpg(phase ? F.waterB : F.waterA, c * TILE, r * TILE);
      }
    }
    // a reed and a flower on the banks
    p.rpg(F.flowers[0], 0, 2 * TILE);
    p.rpg(F.plants[0], (BRIDGE_COLS - 1) * TILE, 0);

    for (let i = 0; i < total; i++) {
      const x = (i + 1) * TILE;
      if (i >= count) {
        // where the next planks go: a dotted outline
        for (let d = 1; d < TILE - 1; d += 2) {
          p.px("rgba(242, 242, 240, .55)", x + d, TILE + 2);
          p.px("rgba(242, 242, 240, .55)", x + d, 2 * TILE - 3);
        }
        continue;
      }
      const age = still ? DROP_MS : t - (dropped[i] ?? -Infinity);
      const fall = Math.min(1, age / DROP_MS);
      const y = TILE - (1 - fall * fall) * 10; // drops in and lands with a splash
      p.extra("bridge_h", x, y);
      if (age > DROP_MS && age < DROP_MS + 260) {
        const s = (age - DROP_MS) / 260;
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          p.px("#f2f2f0", x + 8 + sx * (6 + s * 5), TILE + 8 + sy * (9 + s * 3) - s * 2, 1, 1);
        }
      }
    }

    // the traveler waits on the near bank, then walks over once the bridge is whole
    let moving = false;
    if (builtAt != null && (still || t - builtAt > DROP_MS + 250)) moving = still ? (walker.pos = endX, false) : stepToward(walker, endX, dt, WALK_SPEED);
    // the party waits on the bank beside the road, then follows the traveler over, a step apart
    for (let k = p.partySize(); k >= 1; k--) {
      const fx = Math.max(0, walker.pos - 13 * k);
      const fy = roadY + [0, -8, 8, 16][k];
      if (walker.pos <= 0.01) p.sprite(F.walk.side[1], fx, fy, true, k - 1);
      else if (moving && fx > 0) p.sprite(walkFrame(F.walk.side, t + k * 90), fx, fy, true, k - 1);
      else p.sprite(walker.pos >= endX ? F.walk.down[1] : F.walk.side[1], fx, fy, walker.pos < endX, k - 1);
    }
    if (moving) p.sprite(walkFrame(F.walk.side, t), walker.pos, roadY, true);
    else if (walker.pos >= endX) p.sprite(F.walk.down[1], walker.pos, roadY);
    else p.sprite(F.walk.side[1], walker.pos, roadY, true);
  });

  return {
    update(n) {
      const now = performance.now();
      for (let i = count; i < n; i++) dropped[i] = now + (i - count) * 80;
      count = n;
      if (count >= total && builtAt == null) builtAt = now;
    },
    stop,
  };
}

export function cliffScene(canvas, total) {
  let count = 0;
  let cutAt = -Infinity;
  let builtAt = null;
  const mid = Math.floor(CLIFF_COLS / 2);
  const top = 0, lip = 1, foot = CLIFF_ROWS - 1;
  const climber = { pos: foot * TILE - 3 };
  let last = null;
  // a fixed scatter of rock variants so the face isn't one tile repeated
  const faceAt = () => F.face;

  const footholdRow = (i) => foot - 1 - i; // the first cut is just above the road
  const targetY = () => {
    if (count >= total) return top * TILE - 3; // over the lip and onto the high ground
    return (count ? footholdRow(count - 1) : foot) * TILE - 3;
  };

  const stop = loop(canvas, (ctx, t, art) => {
    const p = painter(ctx, art);
    const dt = last == null ? 0 : Math.min(0.1, (t - last) / 1000);
    last = t;
    const still = reducedMotion();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < CLIFF_ROWS; r++) {
      for (let c = 0; c < CLIFF_COLS; c++) {
        const x = c * TILE, y = r * TILE;
        if (r === top || r === foot) {
          p.rpg(F.grass[(r * 3 + c) % F.grass.length], x, y);
          if (c === mid) p.rpg(F.dirt.RL, x, y); // the road, below and on past the top
        } else if (r === lip) {
          p.rpg(F.grass[c % F.grass.length], x, y);
          p.rpg(F.lip.M, x, y);
        } else {
          p.rpg(faceAt(c, r), x, y);
        }
      }
    }
    // the cliff's grassy rims at both ends of the lip, and some life on the ground
    p.extra("cliffedge_4", 0, lip * TILE);
    p.extra("cliffedge_2", (CLIFF_COLS - 1) * TILE, lip * TILE);
    p.rpg(F.bush, 0, top * TILE);
    p.rpg(F.flowers[1], (CLIFF_COLS - 2) * TILE, top * TILE);
    p.rpg(F.rocks[0], TILE, foot * TILE);
    p.rpg(F.rocks[1], (CLIFF_COLS - 1) * TILE, foot * TILE);
    p.rpg(F.plants[1], (CLIFF_COLS - 2) * TILE, foot * TILE);

    // footholds: two carved notches a row, staggered like hands and feet; dotted where still to come
    for (let i = 0; i < total; i++) {
      const y = footholdRow(i) * TILE;
      const x = mid * TILE;
      if (i < count) {
        for (const [nx, ny] of [[1, 3], [9, 10]]) {
          p.px("#2a170b", x + nx, y + ny, 6, 3); // the cut
          p.px("#f7d9a0", x + nx, y + ny + 3, 6, 1); // its lit ledge
          p.px("#5a3a20", x + nx - 1, y + ny + 1, 1, 2);
        }
      } else {
        for (let d = 1; d < TILE - 1; d += 3) {
          p.px("rgba(242, 242, 240, .5)", x + 1, y + d);
          p.px("rgba(242, 242, 240, .5)", x + TILE - 2, y + d);
        }
      }
    }

    // the traveler climbs to the highest foothold, then over the top
    const goal = targetY();
    const moving = still ? ((climber.pos = goal), false) : stepToward(climber, goal, dt, WALK_SPEED * 0.8);
    const atTop = climber.pos <= top * TILE - 3 + 0.01;

    // the hiking pick, sunk in the rock above the traveler's head, glints when it bites
    if (count > 0 && count < total) {
      const pickY = footholdRow(count - 1) * TILE - 11;
      const age = t - cutAt;
      const swing = still ? 0 : Math.max(0, 1 - age / 180) * -4;
      p.extra("tool_pickaxe", mid * TILE + 6, pickY + swing);
      if (!still && age < 320) {
        const s = age / 320;
        for (const [sx, sy] of [[-1, -1], [1, -2], [2, 0]]) {
          p.px("#c48a4a", mid * TILE + 12 + sx * s * 6, pickY + 12 + sy * s * 5 + s * s * 6, 1, 1);
        }
      }
    }

    if (atTop) p.sprite(F.walk.down[1], mid * TILE, climber.pos);
    else p.sprite(moving ? walkFrame(F.walk.up, t) : F.walk.up[1], mid * TILE, climber.pos);
  });

  return {
    update(n) {
      if (n > count) cutAt = performance.now();
      count = n;
      if (count >= total && builtAt == null) builtAt = performance.now();
    },
    stop,
  };
}

// Echo Canyon: the traveler stands on the road between two rock walls. Each voice sends a chunky
// pixel ring out; where it meets a wall it knocks a little dust loose and a fainter ring comes
// back off that wall (drawn from the traveler's mirror image behind it, the way a real echo
// travels), breaking up into a dither as it fades.
export const ECHO_COLS = 8;
export const ECHO_ROWS = 4;
const RING_SPEED = 46; // px per second
const RING_LIFE = 1.7; // seconds
const BLOCK = 2; // the rings' pixel size

// the blocks of a ring of radius r around (cx, cy), snapped to the pixel grid
function ringBlocks(cx, cy, r) {
  const out = new Map();
  const steps = Math.max(12, Math.ceil((2 * Math.PI * r) / BLOCK));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = Math.round((cx + Math.cos(a) * r) / BLOCK) * BLOCK;
    const y = Math.round((cy + Math.sin(a) * r) / BLOCK) * BLOCK;
    out.set(`${x},${y}`, [x, y]);
  }
  return [...out.values()];
}

// fading by dropping blocks in a fixed pattern (all, then every other, then one in four)
const keepBlock = (x, y, fade) => (fade < 0.45 ? true : fade < 0.75 ? ((x + y) / BLOCK) % 2 === 0 : (x / BLOCK) % 2 === 0 && (y / BLOCK) % 2 === 0);

export function echoScene(canvas) {
  const left = 2 * TILE, right = (ECHO_COLS - 2) * TILE; // the walls' inner faces
  const road = 3; // the road's column
  const cx = road * TILE + TILE / 2, cy = 2 * TILE + 4; // the traveler's head
  let waves = []; // when each voice rang out
  let dust = [];

  const stop = loop(canvas, (ctx, t, art) => {
    const p = painter(ctx, art);
    const still = reducedMotion();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < ECHO_ROWS; r++) {
      for (let c = 0; c < ECHO_COLS; c++) {
        const x = c * TILE, y = r * TILE;
        const wall = c < 2 || c >= ECHO_COLS - 2;
        if (wall && r === 0) {
          p.rpg(F.grass[c % F.grass.length], x, y);
          p.rpg(F.lip.M, x, y);
        } else if (wall) {
          p.rpg(F.face, x, y);
        } else {
          p.rpg(F.grass[(r * 3 + c) % F.grass.length], x, y);
          if (c === road) p.rpg(F.dirt.TB, x, y);
        }
      }
    }
    // shade along the foot of each wall, and a few stones on the canyon floor
    for (let y = TILE; y < ECHO_ROWS * TILE; y += 2) {
      p.px("rgba(20, 12, 28, .35)", left, y, 2, 1);
      p.px("rgba(20, 12, 28, .35)", right - 2, y, 2, 1);
    }
    p.rpg(F.rocks[0], (road + 2) * TILE, 3 * TILE);
    p.rpg(F.plants[1], (road + 1) * TILE, 0);

    const now = performance.now();
    waves = waves.filter((w0) => (now - w0) / 1000 < RING_LIFE);
    for (const w0 of waves) {
      const age = (now - w0) / 1000;
      const r = still ? 10 : age * RING_SPEED;
      const fade = age / RING_LIFE;
      // going out: the part of the ring still inside the canyon
      for (const [x, y] of ringBlocks(cx, cy, r)) {
        if (x < left || x >= right || y < 0 || y >= ECHO_ROWS * TILE) continue;
        if (keepBlock(x, y, fade)) p.px(fade < 0.5 ? "#f2f2f0" : "#f7d9a0", x, y, BLOCK, BLOCK);
      }
      if (still) continue;
      // coming back off each wall it has reached: fainter, a step further along the fade
      for (const [wall, mirror] of [[left, 2 * left - cx], [right, 2 * right - cx]]) {
        if (r < Math.abs(wall - cx)) continue;
        for (const [x, y] of ringBlocks(mirror, cy, r)) {
          if (x < left || x >= right || y < 0 || y >= ECHO_ROWS * TILE) continue;
          if (keepBlock(x, y, Math.min(1, fade + 0.3))) p.px("#c7b8ff", x, y, BLOCK, BLOCK);
        }
        // the wall sheds a little dust the moment the sound hits it
        const key = `${w0}:${wall}`;
        if (!dust.some((d) => d.key === key)) {
          for (let i = 0; i < 3; i++) dust.push({ key, x: wall === left ? left + 1 + i * 2 : right - 3 - i * 2, y: TILE + ((w0 / 7 + i * 11) % 30), t0: now + i * 60 });
        }
      }
    }
    dust = dust.filter((d) => now - d.t0 < 700);
    for (const d of dust) {
      const s = Math.max(0, now - d.t0) / 1000;
      p.px("#a0785a", d.x, d.y + s * s * 60, 1, 1);
    }

    // the party stands beside the traveler
    for (let k = Math.min(p.partySize(), 2); k >= 1; k--) p.sprite(F.walk.down[1], road * TILE + 14 * k, 2 * TILE - 2 + (k % 2) * 3, false, k - 1);
    // the traveler faces the room, with a little lift on each call
    const lift = waves.some((w0) => now - w0 < 140) && !still ? -1 : 0;
    p.sprite(F.walk.down[1], road * TILE, 2 * TILE - 4 + lift);
  });

  return {
    voice() {
      waves.push(performance.now());
    },
    stop,
  };
}
