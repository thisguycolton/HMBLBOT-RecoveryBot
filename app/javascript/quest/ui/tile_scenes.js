import { F, XF } from "../world/tiles";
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

export function painter(ctx, { rpg, extra }) {
  return {
    rpg(n, x, y) {
      ctx.drawImage(rpg, n * TILE, 0, TILE, TILE, Math.round(x), Math.round(y), TILE, TILE);
    },
    extra(name, x, y) {
      const n = XF(name);
      ctx.drawImage(extra, (n % 16) * TILE, Math.floor(n / 16) * TILE, TILE, TILE, Math.round(x), Math.round(y), TILE, TILE);
    },
    // the traveler's sheet frames face left; flip for walking right
    sprite(n, x, y, flip = false) {
      if (!flip) return this.rpg(n, x, y);
      ctx.save();
      ctx.translate(Math.round(x) + TILE, Math.round(y));
      ctx.scale(-1, 1);
      ctx.drawImage(rpg, n * TILE, 0, TILE, TILE, 0, 0, TILE, TILE);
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
