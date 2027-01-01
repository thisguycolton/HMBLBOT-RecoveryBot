// The castle dungeon: the journey's finale. A run of rooms under a castle, each a different
// whole-room game with its own little animated scene (ui/dungeon_scenes.js), played by voice
// over Zoom while the Guide taps what they hear (ui/dungeon_flow.js).
//
// Pacing: a journey is meant to last 30-45 minutes. The map wanders for the first
// CASTLE_CALL_MINUTES, then the castle road joins every fork; the full run of six rooms takes
// roughly 15-20 minutes. Entering late offers the short run (three rooms). The Guide can skip
// straight to the dungeon at any time, and skip any room.
//
// Kept free of the DOM so Node can test it.

export const CASTLE_CALL_MINUTES = 22;
export const SHORT_RUN_AFTER_MINUTES = 32; // entering this late, the short run is suggested
export const JOURNEY_MINUTES = [30, 45];

//   kind share: a library topic goes round the room; every voice (a pass included) moves the scene
//   kind game:  a quick game with no topic, a breather between the shares
export const ROOMS = [
  {
    key: "portcullis", name: "The Portcullis", kind: "share", voices: 4, icon: "icon_key",
    intro: "An iron gate bars the way in. It takes every voice to wind the winch.",
    rule: "Every voice winds the winch a turn. Saying \u201cpass\u201d winds it too.",
    add: "Wind the winch", done: "The portcullis is up. In you go.",
  },
  {
    key: "torches", name: "The Torch Hall", kind: "share", voices: 4, icon: "icon_door",
    intro: "A long hall, pitch dark. There are torches on the walls and a flint in your pocket.",
    rule: "Every voice lights a torch. Saying \u201cpass\u201d lights one too.",
    add: "Light a torch", done: "The hall is lit, and there's a mural on the far wall: all of you, walking together.",
  },
  {
    key: "runes", name: "The Rune Lock", kind: "game", icon: "icon_key",
    intro: "A stone door with four glowing runes. Watch which ones flash, then call them back together.",
    rule: "On three, the room calls the runes back in order. The Guide taps them (1\u20134).",
    done: "The runes hum and the stone door grinds open.",
  },
  {
    key: "dragon", name: "The Sleeping Dragon", kind: "share", voices: 4, icon: "icon_skull",
    intro: "A dragon sleeps across the only way on. Soft voices only: every quiet share lulls it deeper.",
    rule: "A whisper round: every voice lulls the dragon. Saying \u201cpass\u201d counts too.",
    add: "A quiet voice", done: "The dragon is snoring. Everyone tiptoes past.",
  },
  {
    key: "scales", name: "The Treasure Scales", kind: "game", icon: "icon_chest",
    intro: "A great brass scale guards the treasury. It asks the room a question.",
    rule: "Everyone calls their side. The Guide drops a coin for each voice (\u2190 / \u2192).",
    done: "The scales settle and the treasury door swings wide.",
  },
  {
    key: "knight", name: "The Shadow Knight", kind: "share", voices: 5, icon: "icon_sword",
    intro: "The Shadow Knight guards the last door. Shadows can't stand being talked about out loud.",
    rule: "Every voice is a beam of light. Saying \u201cpass\u201d shines too.",
    add: "Shine a light", done: "The shadow breaks into sparks. Behind it: a chest.",
  },
];
export const FULL_RUN = ROOMS.map((r) => r.key);
export const SHORT_RUN = ["portcullis", "runes", "knight"];
export const roomByKey = (k) => ROOMS.find((r) => r.key === k);

// Would-you-rather questions for the Treasure Scales: light, quick to answer out loud
export const SCALES = [
  ["Mountains", "Ocean"], ["Sunrise", "Sunset"], ["Coffee", "Tea"], ["Dogs", "Cats"],
  ["Road trip", "Flight"], ["Big party", "Small dinner"], ["Rain on the roof", "Snow falling"],
  ["Cook", "Clean up"], ["Fly", "Be invisible"], ["Summer", "Winter"], ["Book", "Movie"],
  ["Early bird", "Night owl"], ["Camping", "Hotel"], ["Pancakes", "Waffles"],
  ["Past", "Future"], ["Forest walk", "Beach walk"], ["Sing", "Dance"], ["City", "Country"],
];

export const RUNE_COUNT = 4;
export const RUNE_LENGTHS = [3, 4]; // two locks: three runes, then four

export function runeSequence(rng, length) {
  const seq = [];
  while (seq.length < length) {
    const r = Math.floor(rng() * RUNE_COUNT);
    if (r !== seq[seq.length - 1]) seq.push(r); // never the same rune twice running
  }
  return seq;
}

export function scalesQuestion(rng) {
  return SCALES[Math.floor(rng() * SCALES.length)];
}

// Which run to offer at the door, from minutes played so far
export function suggestedRun(minutes) {
  return minutes >= SHORT_RUN_AFTER_MINUTES ? "short" : "full";
}

export const castleCalling = (minutes, dungeon) => minutes >= CASTLE_CALL_MINUTES && !dungeon?.done;
