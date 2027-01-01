import { F } from "../world/tiles";
import { TILE, loop, painter, reducedMotion, stepToward, walkFrame, WALK_SPEED } from "./tile_scenes";

// The castle dungeon's rooms, each its own little animated scene on a canvas: the castle's own
// wall tiles, the traveler's walk frames, and pixel props drawn here (gates, torches, runes, a
// dragon, a brass scale, a shadow knight). Every scene returns { stop() } plus what its game
// needs (update(voices), flash(sequence), press(i, right), drop(side), ...). Scenes stop by
// themselves once their canvas leaves the page.

export const ROOM_COLS = 8;
export const ROOM_ROWS = 5;
const W = ROOM_COLS * TILE, H = ROOM_ROWS * TILE;
const FLOOR_Y = 2 * TILE;

const C = {
  ink: "#14121c", stone: "#4a4458", stoneDark: "#37324a", stoneLit: "#5d5770", mortar: "#2c2838",
  iron: "#2d2b36", ironLit: "#7a7790", rope: "#b08850", wood: "#6b4a2a", woodLit: "#9a6b3c",
  flameA: "#ffd34e", flameB: "#ff8a2a", flameC: "#fff3b0", gold: "#ffd34e", goldDark: "#b8892c",
  brass: "#c89a3a", brassLit: "#f0c75e", rune: "#8d88a0", runeFlash: "#7fe3ff", runeWrong: "#ff5a6a",
  dragon: "#4e9a3e", dragonDark: "#2f6b2a", dragonBelly: "#c9d46a", shadow: "#1b1426", shadowEdge: "#5a3380",
  eye: "#ff5a7a", light: "#fff6c8",
};

// ---------- shared drawing ----------

function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Back wall of castle stone (the map's castle wall tiles, dimmed) over a flagstone floor
function room(p, ctx, { dim = 0.25 } = {}) {
  for (let r = 0; r < 2; r++) for (let c = 0; c < ROOM_COLS; c++) p.rpg(F.castleWall[(r + c) & 1], c * TILE, r * TILE);
  rect(ctx, `rgba(20, 16, 40, ${dim})`, 0, 0, W, FLOOR_Y);
  rect(ctx, C.stone, 0, FLOOR_Y, W, H - FLOOR_Y);
  for (let row = 0; row < 6; row++) {
    const y = FLOOR_Y + row * 8;
    rect(ctx, C.mortar, 0, y, W, 1);
    for (let x = (row % 2) * 6; x < W; x += 12) {
      rect(ctx, C.mortar, x, y, 1, 8);
      rect(ctx, C.stoneLit, x + 1, y + 1, 4, 1);
    }
  }
  rect(ctx, C.ink, 0, FLOOR_Y - 1, W, 2); // where the wall meets the floor
}

// A pixel circle outline (integer points, so it stays crisp)
function ring(ctx, color, cx, cy, r) {
  ctx.fillStyle = color;
  for (let a = 0; a < Math.PI * 2; a += 0.35 / r) ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1);
}

// A 2px line made of pixels
function line(ctx, color, x0, y0, x1, y1, width = 1) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  ctx.fillStyle = color;
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), width, width);
}

function flame(ctx, x, y, t, seed = 0) {
  const f = Math.floor(t / 110 + seed) % 3;
  const tip = [0, 1, -1][f];
  rect(ctx, C.flameB, x - 2, y - 3, 5, 4);
  rect(ctx, C.flameA, x - 1, y - 5 + (f === 2 ? 1 : 0), 3, 5);
  rect(ctx, C.flameC, x, y - 3, 1, 2);
  rect(ctx, C.flameA, x + tip, y - 7, 1, 2);
}

// Sparks: [{ x, y, vx, vy, born, color }], drawn and aged each frame
function sparks(ctx, list, t, life = 700) {
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    const age = (t - s.born) / 1000;
    if (age * 1000 > life) { list.splice(i, 1); continue; }
    rect(ctx, s.color, s.x + s.vx * age, s.y + s.vy * age + 30 * age * age, 1, 1);
  }
}
function burst(list, x, y, t, n, colors, speed = 40) {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const v = speed * (0.5 + Math.random());
    list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.4, born: t, color: colors[i % colors.length] });
  }
}

// Shared bits of every scene: time step, a smoothly following progress value and the loop
function scene(canvas, draw) {
  const s = { count: 0, shown: { pos: 0 }, last: null, sparks: [], now: 0 };
  s.stop = loop(canvas, (ctx, t, art) => {
    s.dt = s.last == null ? 0 : Math.min(0.1, (t - s.last) / 1000);
    s.last = t;
    s.now = t;
    s.still = reducedMotion();
    if (s.still) s.shown.pos = s.count;
    else stepToward(s.shown, s.count, s.dt, 4);
    ctx.clearRect(0, 0, W, H);
    draw(ctx, painter(ctx, art), t, s);
    sparks(ctx, s.sparks, t);
  });
  return s;
}

// ---------- 1. The Portcullis: every voice winds the winch and the gate rises ----------

export function portcullisScene(canvas, total) {
  const walker = { pos: 56 };
  const s = scene(canvas, (ctx, p, t) => {
    room(p, ctx);
    const lift = s.shown.pos / total; // 0..1
    const door = { x: 48, y: 4, w: 32, h: 28 };
    // the arch and the dark passage behind it
    rect(ctx, C.stoneDark, door.x - 3, door.y - 3, door.w + 6, door.h + 3);
    rect(ctx, C.ink, door.x, door.y, door.w, door.h);
    rect(ctx, C.stoneLit, door.x - 3, door.y - 3, door.w + 6, 1);
    // the traveler walks in once the gate is up
    const done = s.count >= total;
    if (done && (s.still || lift > 0.99)) stepToward(walker, 14, s.dt, WALK_SPEED * 0.8);
    if (walker.pos > 14) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, door.y, W, H);
      ctx.clip();
      const moving = done && walker.pos > 14.5 && walker.pos < 55.9;
      // the party files in behind the traveler
      for (let k = p.partySize(); k >= 1; k--) {
        const fy = walker.pos + 13 * k;
        if (fy < H) p.sprite(moving ? walkFrame(F.walk.up, t + k * 90) : F.walk.up[1], door.x + 8 + [0, -9, 9, 0][k], fy, false, k - 1);
      }
      p.sprite(moving ? walkFrame(F.walk.up, t) : F.walk.up[1], door.x + 8, walker.pos);
      ctx.restore();
    }
    // the gate: iron bars sliding up into the wall
    ctx.save();
    ctx.beginPath();
    ctx.rect(door.x, door.y, door.w, door.h);
    ctx.clip();
    const gy = door.y - lift * (door.h - 3);
    for (let x = door.x + 2; x < door.x + door.w; x += 5) {
      rect(ctx, C.iron, x, gy, 2, door.h);
      rect(ctx, C.ironLit, x, gy, 1, door.h);
      rect(ctx, C.ironLit, x, gy + door.h - 3, 2, 3); // spikes
    }
    for (let y = gy + 4; y < gy + door.h - 3; y += 7) rect(ctx, C.iron, door.x, y, door.w, 2);
    ctx.restore();
    // the winch, its rope up to the gate
    const wx = 104, wy = 46, angle = lift * Math.PI * 6 + (s.still ? 0 : 0);
    line(ctx, C.rope, wx, wy - 8, door.x + door.w + 2, door.y, 1);
    rect(ctx, C.wood, wx - 2, wy, 4, 14);
    ring(ctx, C.woodLit, wx, wy, 8);
    for (let k = 0; k < 4; k++) {
      const a = angle + (k * Math.PI) / 2;
      line(ctx, C.wood, wx, wy, wx + Math.cos(a) * 8, wy + Math.sin(a) * 8);
    }
    rect(ctx, C.ironLit, wx - 1, wy - 1, 3, 3);
    // dust falls while the gate moves
    if (!s.still && Math.abs(s.shown.pos - s.count) > 0.02 && Math.random() < 0.4) {
      s.sparks.push({ x: door.x + Math.random() * door.w, y: gy + door.h, vx: 0, vy: 6, born: t, color: "#9a95aa" });
    }
  });
  return { update: (n) => { s.count = Math.min(n, total); }, stop: s.stop };
}

// ---------- 2. The Torch Hall: every voice lights a torch; the light finds a mural ----------

export function torchesScene(canvas, total) {
  const dark = document.createElement("canvas");
  dark.width = W; dark.height = H;
  const dctx = dark.getContext("2d");
  const xs = Array.from({ length: total }, (_, i) => Math.round(12 + (i * (W - 24)) / Math.max(1, total - 1)));
  const litAt = [];
  const s = scene(canvas, (ctx, p, t) => {
    room(p, ctx, { dim: 0.1 });
    // the mural: all of you, walking together (only the light shows it)
    for (let i = 0; i < 6; i++) {
      const x = 30 + i * 12, y = 9;
      rect(ctx, C.goldDark, x + 1, y, 3, 3);
      rect(ctx, C.goldDark, x, y + 3, 5, 6);
      rect(ctx, C.goldDark, x + (i % 2), y + 9, 1, 3);
      rect(ctx, C.goldDark, x + 3 - (i % 2), y + 9, 1, 3);
      if (i < 5) rect(ctx, C.goldDark, x + 5, y + 5, 7, 1); // holding hands
    }
    // sconces, and flames on the lit ones
    xs.forEach((x, i) => {
      rect(ctx, C.wood, x - 1, 16, 3, 6);
      rect(ctx, C.woodLit, x - 2, 14, 5, 2);
      if (i < s.count) flame(ctx, x, 14, t, i * 1.7);
    });
    p.sprite(F.walk.up[1], 56, 54);
    // the darkness, with a pool of light round every lit torch (and a glimmer round the traveler)
    const allLit = s.count >= total;
    dctx.globalCompositeOperation = "source-over";
    dctx.clearRect(0, 0, W, H);
    dctx.fillStyle = `rgba(6, 4, 14, ${allLit ? 0.35 : 0.9})`;
    dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = "destination-out";
    const hole = (x, y, r) => {
      const g = dctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(0.6, "rgba(0,0,0,.8)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      dctx.fillStyle = g;
      dctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    xs.forEach((x, i) => {
      if (i >= s.count) return;
      const grow = s.still ? 1 : Math.min(1, (t - (litAt[i] ?? -1e9)) / 500);
      hole(x, 14, (24 + Math.sin(t / 90 + i) * 1.5) * grow);
    });
    hole(64, 62, 12);
    ctx.drawImage(dark, 0, 0);
  });
  return {
    update(n) {
      for (let i = s.count; i < Math.min(n, total); i++) {
        litAt[i] = s.now;
        burst(s.sparks, xs[i], 10, s.now, 6, [C.flameA, C.flameB]);
      }
      s.count = Math.min(n, total);
    },
    stop: s.stop,
  };
}

// ---------- 3. The Rune Lock: watch the runes flash, call them back together ----------

const RUNES = [
  ["...#...", "..###..", ".#.#.#.", "...#...", "...#...", "...#...", "..#.#.."], // the arrow
  ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#"], // the cross
  ["..###..", ".#...#.", "#.....#", "#..#..#", "#.....#", ".#...#.", "..###.."], // the eye
  ["...#...", "..#.#..", ".#...#.", "#######", ".#...#.", "..#.#..", "...#..."], // the star
];
const DIGITS = { 1: [".#.", "##.", ".#.", ".#.", "###"], 2: ["##.", "..#", ".#.", "#..", "###"], 3: ["##.", "..#", ".#.", "..#", "##."], 4: ["#.#", "#.#", "###", "..#", "..#"] };

function glyph(ctx, rows, x, y, color, scale = 1) {
  ctx.fillStyle = color;
  rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "#") ctx.fillRect(x + c * scale, y + r * scale, scale, scale); }));
}

export function runesScene(canvas) {
  const slots = [0, 1, 2, 3].map((i) => 30 + i * 18);
  let flashing = []; // [{ rune, from, to }]
  let entered = []; // [{ rune, right }]
  let wrongAt = -1e9, openAt = null;
  const walker = { pos: 58 };
  const s = scene(canvas, (ctx, p, t) => {
    room(p, ctx);
    // the stone door, sliding down into the floor once it opens
    const sink = openAt == null ? 0 : s.still ? 40 : Math.min(40, (t - openAt) / 25);
    const shake = t - wrongAt < 350 ? Math.round(Math.sin((t - wrongAt) / 25) * 2) : 0;
    rect(ctx, C.ink, 24, 2, 80, 44);
    if (openAt != null && sink > 30) {
      stepToward(walker, 22, s.dt, WALK_SPEED * 0.8);
      p.sprite(walker.pos > 22.5 ? walkFrame(F.walk.up, t) : F.walk.up[1], 56, walker.pos);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(24, 2, 80, 44);
    ctx.clip();
    const dx = 24 + shake, dy = 2 + sink;
    rect(ctx, "#6f6a7c", dx, dy, 80, 44);
    rect(ctx, "#8c879a", dx, dy, 80, 2);
    rect(ctx, "#4f4a5e", dx, dy + 42, 80, 2);
    slots.forEach((x, i) => {
      const lit = flashing.find((f) => f.rune === i && t >= f.from && t < f.to);
      const last = entered.length && entered[entered.length - 1].rune === i && t - (entered[entered.length - 1].at || 0) < 400;
      const wrong = t - wrongAt < 350 && last;
      const color = wrong ? C.runeWrong : lit ? C.runeFlash : last ? C.gold : C.rune;
      rect(ctx, lit || last ? "#2b3a4a" : "#3a3646", x + shake - 2, dy + 10, 15, 15);
      glyph(ctx, RUNES[i], x + shake + 2, dy + 14, color, 1);
      glyph(ctx, DIGITS[i + 1], x + shake + 4, dy + 30, "#c8c3d6", 1);
    });
    // runes already called back correctly, as gold pips along the top
    entered.filter((e) => e.right).forEach((e, k) => rect(ctx, C.gold, dx + 6 + k * 5, dy + 5, 3, 3));
    ctx.restore();
    if (walker.pos > 46 || openAt == null) p.sprite(F.walk.up[1], 56, walker.pos);
  });
  return {
    // show a sequence; calls back when it has finished playing
    flash(seq, done) {
      const start = s.now + 300, on = s.still ? 700 : 550, gap = 200;
      entered = [];
      flashing = seq.map((rune, i) => ({ rune, from: start + i * (on + gap), to: start + i * (on + gap) + on }));
      setTimeout(done || (() => {}), 300 + seq.length * (on + gap));
    },
    press(rune, right) {
      entered.push({ rune, right, at: s.now });
      if (!right) { wrongAt = s.now; entered = entered.slice(-1); entered[0].right = false; }
      else burst(s.sparks, slots[rune] + 5, 16, s.now, 5, [C.gold, C.runeFlash]);
    },
    clear() { entered = []; },
    open() { openAt = s.now; burst(s.sparks, 64, 20, s.now, 14, [C.gold, C.runeFlash, "#ffffff"]); },
    stop: s.stop,
  };
}

// ---------- 4. The Sleeping Dragon: quiet voices lull it deeper ----------

function dragon(ctx, x, y, breathe, calm) {
  const b = Math.round(breathe);
  // tail, tapering off to the left
  for (let i = 0; i < 5; i++) rect(ctx, C.dragon, x + i * 3, y + 14 - Math.round(i / 2) + (i === 0 ? 1 : 0), 4, 3 - (i < 2 ? 1 : 0));
  // body
  rect(ctx, C.dragonDark, x + 12, y + 4 - b, 22, 14 + b);
  rect(ctx, C.dragon, x + 13, y + 5 - b, 20, 12 + b);
  rect(ctx, C.dragonBelly, x + 15, y + 14, 16, 3);
  // folded wing
  rect(ctx, C.dragonDark, x + 16, y + 3 - b, 11, 6);
  rect(ctx, "#3f8534", x + 17, y + 4 - b, 9, 4);
  // spikes
  for (let i = 0; i < 5; i++) rect(ctx, C.dragonDark, x + 14 + i * 4, y + 2 - b, 2, 2);
  // head resting on the floor
  rect(ctx, C.dragonDark, x + 33, y + 9, 12, 9);
  rect(ctx, C.dragon, x + 34, y + 10, 10, 7);
  rect(ctx, C.dragon, x + 43, y + 12, 4, 5); // snout
  rect(ctx, C.dragonDark, x + 38, y + 12, 3, 1); // closed eye
  rect(ctx, C.dragonDark, x + 45, y + 13, 1, 1); // nostril
  rect(ctx, C.dragonDark, x + 36, y + 7, 2, 3); // horn
  // a deep sleeper's smile
  if (calm > 0.5) rect(ctx, C.dragonDark, x + 41, y + 15, 3, 1);
}

export function dragonScene(canvas, total) {
  const walker = { pos: 4 };
  let lastZ = 0;
  const zs = []; // floating Zs: { born, size }
  const s = scene(canvas, (ctx, p, t) => {
    room(p, ctx, { dim: 0.35 });
    const calm = s.shown.pos / total;
    const period = 1300 + calm * 1400; // slower breaths as it sinks deeper
    const breathe = s.still ? 0 : (Math.sin((t / period) * Math.PI * 2) + 1) * 1.2;
    const dx = 36, dy = 32;
    dragon(ctx, dx, dy, breathe, calm);
    // snores: a Z every breath, bigger as it sleeps deeper; puffs from the nostrils
    if (!s.still && t - lastZ > period) {
      lastZ = t;
      zs.push({ born: t, size: 1 + Math.round(calm * 2) });
    }
    for (let i = zs.length - 1; i >= 0; i--) {
      const z = zs[i], age = (t - z.born) / 1000;
      if (age > 2.4) { zs.splice(i, 1); continue; }
      const zx = dx + 46 + age * 8 + Math.sin(age * 4) * 2, zy = dy + 6 - age * 12;
      const n = z.size + 4;
      ctx.globalAlpha = Math.max(0, 1 - age / 2.4);
      rect(ctx, "#ffffff", zx, zy, n, 1);
      for (let k = 1; k < n - 1; k++) rect(ctx, "#ffffff", zx + n - 1 - k, zy + k, 1, 1);
      rect(ctx, "#ffffff", zx, zy + n - 1, n, 1);
      ctx.globalAlpha = 1;
    }
    // the traveler waits, then tiptoes past along the front
    const done = s.count >= total;
    let moving = false;
    if (done && (s.still || calm > 0.99)) moving = s.still ? ((walker.pos = 112), false) : stepToward(walker, 112, s.dt, WALK_SPEED * 0.45);
    const bob = moving ? Math.round(Math.sin(t / 120)) : 0;
    p.sprite(moving ? walkFrame(F.walk.side, t * 0.6) : walker.pos >= 112 ? F.walk.down[1] : F.walk.side[1], walker.pos, 60 + bob, true);
  });
  return { update: (n) => { s.count = Math.min(n, total); }, stop: s.stop };
}

// ---------- 5. The Treasure Scales: every voice drops a coin on its side ----------

export function scalesScene(canvas) {
  const coins = { left: [], right: [] }; // drop times
  const tilt = { pos: 0 };
  const s = scene(canvas, (ctx, p, t) => {
    room(p, ctx, { dim: 0.2 });
    const diff = coins.right.length - coins.left.length;
    const target = Math.max(-0.38, Math.min(0.38, diff * 0.09));
    if (s.still) tilt.pos = target;
    else stepToward(tilt, target, s.dt, 0.6);
    const cx = 64, cy = 14, half = 30;
    // post and base
    rect(ctx, C.goldDark, cx - 1, cy, 3, 48);
    rect(ctx, C.brassLit, cx - 1, cy, 1, 48);
    rect(ctx, C.goldDark, cx - 10, 62, 21, 4);
    rect(ctx, C.brass, cx - 8, 60, 17, 2);
    // beam
    const ax = Math.cos(tilt.pos) * half, ay = Math.sin(tilt.pos) * half;
    line(ctx, C.goldDark, cx - ax, cy - ay + 1, cx + ax, cy + ay + 1, 2);
    line(ctx, C.brassLit, cx - ax, cy - ay, cx + ax, cy + ay, 1);
    rect(ctx, C.brassLit, cx - 2, cy - 2, 5, 5);
    // pans, with their coins stacked
    const pan = (side, ex, ey) => {
      line(ctx, C.goldDark, ex, ey, ex - 7, ey + 18);
      line(ctx, C.goldDark, ex, ey, ex + 7, ey + 18);
      rect(ctx, C.brass, ex - 9, ey + 18, 19, 3);
      rect(ctx, C.goldDark, ex - 7, ey + 21, 15, 1);
      coins[side].forEach((born, i) => {
        const fall = s.still ? 1 : Math.min(1, (t - born) / 320);
        const row = Math.floor(i / 3), col = i % 3;
        const y = ey + 15 - row * 2 - (1 - fall * fall) * 40;
        rect(ctx, C.gold, ex - 7 + col * 5 + (row % 2) * 2, y, 4, 2);
        rect(ctx, "#fff3b0", ex - 7 + col * 5 + (row % 2) * 2, y, 1, 1);
      });
    };
    pan("left", cx - ax, cy - ay);
    pan("right", cx + ax, cy + ay);
  });
  return {
    drop(side) {
      coins[side].push(s.now);
      burst(s.sparks, side === "left" ? 34 : 94, 30, s.now + 300, 4, [C.gold, "#fff3b0"], 25);
    },
    counts: () => ({ left: coins.left.length, right: coins.right.length }),
    stop: s.stop,
  };
}

// ---------- 6. The Shadow Knight: every voice is a beam of light ----------

function knight(ctx, x, y, scale, t, flicker) {
  // drawn about its feet (x, y) so it shrinks toward the floor
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const j = () => (flicker ? Math.round(Math.random() * 2 - 1) : 0);
  const part = (color, px, py, w, h) => rect(ctx, color, px + j(), py, w, h);
  part(C.shadowEdge, -9, -34, 18, 12); // helmet
  part(C.shadow, -8, -33, 16, 10);
  part(C.shadowEdge, -11, -22, 22, 16); // body
  part(C.shadow, -10, -21, 20, 14);
  part(C.shadow, -8, -7, 6, 7); // legs
  part(C.shadow, 2, -7, 6, 7);
  part(C.shadowEdge, 12, -40, 2, 30); // sword
  part("#8a6ab0", 12, -40, 1, 28);
  part(C.shadowEdge, 9, -12, 8, 2); // hilt
  const blink = Math.floor(t / 1800) % 6 === 0 && t % 1800 < 160;
  if (!blink) {
    rect(ctx, C.eye, -5, -28, 3, 1);
    rect(ctx, C.eye, 2, -28, 3, 1);
  }
  ctx.restore();
}

function chest(ctx, x, y, open) {
  rect(ctx, C.wood, x, y + 4, 16, 10);
  rect(ctx, C.gold, x, y + 7, 16, 2);
  rect(ctx, C.gold, x + 7, y + 6, 2, 5);
  if (open) {
    rect(ctx, "#2a1a0c", x + 1, y + 1, 14, 4);
    rect(ctx, C.woodLit, x, y - 4, 16, 5); // lid up
    rect(ctx, C.gold, x, y - 2, 16, 1);
    rect(ctx, "#fff3b0", x + 4, y + 2, 8, 2); // treasure shining
  } else {
    rect(ctx, C.woodLit, x, y, 16, 5);
    rect(ctx, C.gold, x, y + 2, 16, 1);
  }
}

export function knightScene(canvas, total) {
  const beams = []; // times
  let brokeAt = null;
  const s = scene(canvas, (ctx, p, t) => {
    room(p, ctx, { dim: 0.45 });
    rect(ctx, "rgba(10, 6, 20, .35)", 0, 0, W, H);
    const hits = s.shown.pos / total;
    const kx = 92, ky = 66;
    const recent = beams.length && t - beams[beams.length - 1] < 300;
    if (brokeAt == null) {
      knight(ctx, kx, ky, 1.5 * (1 - hits * 0.6), t, recent);
      // what's left of the shadow, as pips over its head
      for (let i = 0; i < total - s.count; i++) rect(ctx, C.shadowEdge, kx - (total * 4) / 2 + i * 4, 6, 3, 3);
    } else {
      const age = t - brokeAt;
      chest(ctx, kx - 8, ky - 14, s.still || age > 900);
      if (!s.still && age > 900 && age < 1100) burst(s.sparks, kx, ky - 12, t, 3, [C.gold, "#fff3b0"], 20);
    }
    // beams of light from the traveler
    for (const b of beams) {
      const age = t - b;
      if (age > 350) continue;
      ctx.globalAlpha = 1 - age / 350;
      line(ctx, C.light, 30, 54, kx, ky - 18, 2);
      line(ctx, "#ffffff", 30, 54, kx, ky - 18, 1);
      ctx.globalAlpha = 1;
    }
    p.sprite(F.walk.side[1], 16, 50, true);
  });
  return {
    update(n) {
      for (let i = s.count; i < Math.min(n, total); i++) {
        beams.push(s.now);
        burst(s.sparks, 92, 46, s.now, 6, [C.light, C.shadowEdge]);
      }
      s.count = Math.min(n, total);
      if (s.count >= total && brokeAt == null) {
        brokeAt = s.now + 250;
        setTimeout(() => burst(s.sparks, 92, 46, s.now, 24, [C.shadowEdge, C.light, "#8a6ab0", C.eye], 55), 250);
      }
    },
    stop: s.stop,
  };
}

export const SCENES = {
  portcullis: portcullisScene,
  torches: torchesScene,
  runes: runesScene,
  dragon: dragonScene,
  scales: scalesScene,
  knight: knightScene,
};
