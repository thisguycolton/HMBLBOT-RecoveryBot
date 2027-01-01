// Crossroads Chorus, the pure part (no DOM, so Node tests can load it): which two roads go to
// the room, the gentler road for a tie, and one call word per road.
import { GENTLENESS } from "./encounters.js";

export const CHORUS_ROADS = 2;

// The two roads put to the room: the nearest open ones (a blocked road only fills a gap). A
// featured road (Echo Canyon at the start of a journey) always makes the cut.
export function chorusRoads(options, count = CHORUS_ROADS) {
  const open = options.filter((o) => !o.blockedBy).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  return [...open, ...options.filter((o) => o.blockedBy)].slice(0, count).sort((a, b) => options.indexOf(a) - options.indexOf(b));
}

export const gentleness = (o) => {
  if (o.fog) return GENTLENESS.length / 2;
  const i = GENTLENESS.indexOf(o.kind);
  return i < 0 ? GENTLENESS.length : i;
};

// One short word per road, different from the others, to shout over Zoom: usually the first
// word of the place name ("WILLOW" for Willow Pasture), else another word from the name or hint
const SKIP = new Set(["a", "an", "the", "of", "and", "to", "village", "waits", "with", "your", "you", "can", "fly", "anywhere", "see", "something", "unknown", "light", "it", "together", "everyone", "one", "word", "per", "voice", "call", "hidden", "in", "fog", "locked", "gate", "needs"]);
const FOG_WORDS = ["MIST", "HAZE", "CLOUD", "SMOKE"];

export function callWords(options) {
  const used = new Set();
  return options.map((o, i) => {
    const pool = o.fog ? FOG_WORDS : wordsOf(o.name).concat(wordsOf(o.hint));
    const word = pool.find((w) => !used.has(w)) || `ROAD ${i + 1}`;
    used.add(word);
    return word;
  });
}

function wordsOf(text = "") {
  return text.split(/[^A-Za-z']+/).filter((w) => w.length > 2 && !SKIP.has(w.toLowerCase())).map((w) => w.toUpperCase());
}
