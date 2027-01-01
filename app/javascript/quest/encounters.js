// What the group can meet on the road. Each encounter frames a Topicificator topic
// differently; none of them change what the group is actually there to do: share.
//
//   approach   how much say the group has over the topic
//              curious - a random topic from the stop's category
//              safe    - choose from several topics (the merchant)
//              chaos   - random topic and random way of sharing (mystery)
//              gentle  - low-pressure ways of sharing only (campfire)
//              risky   - take the one topic the road offers (ghost, the dial's RISKY)
//              revisit - return to a topic from earlier in this journey (memory stone)
//   dial       regular stops let the room choose its approach first (see APPROACHES)
//   favor      sharing modes this place leans toward (offered first when available)
export const ENCOUNTERS = {
  topic: { label: null, approach: "curious", dial: true, hint: (cat) => cat?.title ?? "Open Road" },
  mystery: {
    label: "Mystery",
    approach: "chaos",
    hint: () => "? Something unknown",
    lines: ["Something unexpected waits here.", "The path shimmers. Who knows what's next?"],
  },
  merchant: {
    label: "Wandering merchant",
    approach: "safe",
    hint: () => "Merchant's cart",
    lines: ["“Fine topics, freshly gathered! One trail coin, take your pick.”"],
  },
  campfire: {
    label: "Campfire",
    approach: "gentle",
    gentleOnly: true,
    hint: () => "Campfire",
    lines: ["A warm fire. Pull up a log. No pressure here."],
  },
  ghost: {
    label: "A ghost",
    approach: "risky",
    hint: () => "A ghost waits",
    lines: [
      "A ghost drifts out of the mist. \u201cWill you take my question?\u201d",
      "A pale figure waits by the road, holding something out to you.",
    ],
  },
  memory: {
    label: "Memory Stone",
    approach: "revisit",
    hint: () => "Memory Stone",
    lines: ["An old standing stone hums as you draw near. It remembers the road you've walked."],
  },
  cannon: { label: "Cannon", approach: null, hint: () => "Cannon · fly anywhere you can see" },
  // Whole-room tiles: many voices for a few seconds each, nothing written down (voice_tiles.js)
  echo: {
    label: "Echo Canyon",
    approach: "gentle",
    round: true,
    hint: () => "Echo Canyon · everyone, one word",
    lines: ["Red canyon walls rise on both sides. Every sound comes back to you.", "The canyon is listening."],
  },
  bridge: {
    label: "Bridge of Voices",
    approach: "gentle",
    gentleOnly: true,
    round: true,
    hint: () => "Bridge of Voices · a plank per voice",
    lines: ["A river cuts across the road and there's no bridge. There are planks, though, and a lot of you."],
  },
  climb: {
    label: "Climb of Voices",
    approach: "gentle",
    gentleOnly: true,
    round: true,
    hint: () => "Climb of Voices · a foothold per voice",
    lines: ["The path turns into a steep cliff. No rope, but there's a hiking pick, and a lot of you."],
  },
  lighthouse: {
    label: "Lighthouse",
    approach: "curious",
    hint: () => "Lighthouse · light it together",
    lines: ["A dark lighthouse on the cliff. It lights when enough voices carry the same topic."],
  },
  vane: {
    label: "Weather Vane",
    approach: "gentle",
    round: true,
    hint: () => "Weather Vane · call the weather",
    lines: ["An old weather vane creaks on its post, waiting for the wind to tell it something."],
  },
  house: { label: "Village house", approach: "curious", dial: true, favor: ["connection", "story"], hint: () => "Village house" },
  well: { label: "Village well", approach: "curious", dial: true, favor: ["reflection", "gratitude"], hint: () => "Village well" },
  castle: { label: "Castle", approach: "curious", dial: true, favor: ["experience", "lesson"], hint: () => "Castle" },
  help: { label: null, approach: "curious", hint: () => "" },
};

// Topics without a category belong to the Open Road. It behaves like any other category:
// its own icon on the map and the card, and "Different topic" stays within it.
export const OPEN_ROAD = { id: "none", title: "Open Road", short: "Open Road", icon: "icon_open_road", color: 0x597dce };

// Choice vs. risk: how the room meets a regular stop. CURIOUS is the default (Enter).
// Choosing RISKY or CHAOS is voluntary and earns Courage when someone shares; the safer
// approaches never cost anything.
export const APPROACHES = [
  { key: "safe", name: "Safe", icon: "icon_card", detail: (cat) => `Choose from three ${cat} topics` },
  { key: "curious", name: "Curious", icon: "icon_magnifier", detail: (cat) => `A random ${cat} topic` },
  { key: "risky", name: "Risky", icon: "icon_target", detail: () => "Take whatever the road holds, from any category", courage: true },
  { key: "chaos", name: "Chaos", icon: "icon_dice", detail: () => "A random topic and a random way to share it", courage: true },
];
export const DEFAULT_APPROACH = "curious";

// Weighted pick for the stop at the end of a new branch
export function rollEncounterKind(r) {
  if (r < 0.11) return "mystery";
  if (r < 0.19) return "merchant";
  if (r < 0.28) return "campfire";
  if (r < 0.33) return "ghost";
  if (r < 0.36) return "cannon";
  if (r < 0.41) return "memory";
  // (the Bridge of Voices isn't rolled: it comes up only where the road crosses a river)
  if (r < 0.45) return "lighthouse";
  if (r < 0.49) return "vane";
  if (r < 0.51) return "echo";
  return "topic";
}

// A new journey's first road always leads to Echo Canyon, so every voice is in the room early
export const OPENING_KIND = "echo";

// Rare encounters keep at least this far (in tiles) from another of their kind
export const SPACING_BY_KIND = { merchant: 12, ghost: 16, cannon: 22, memory: 16, lighthouse: 18, vane: 16, echo: 30 };

// Bridge / Climb of Voices: planks (footholds) to cross. Saying "pass" lays one too.
export const BRIDGE_PLANKS = 5;
// Lighthouse: voices on one topic (the first share plus anyone who says "Lantern") to light it
export const LIGHTHOUSE_VOICES = 3;
// How far (tiles) a lit lighthouse clears the fog
export const LIGHTHOUSE_REACH = 12;

// Weather Vane: the room calls out a weather word for its week; the most-heard one sets the
// sky for the next few stops. Purely the look of the map.
export const WEATHER = [
  { key: "sunny", name: "Sunny", icon: "icon_sun", line: "The sun breaks through. The fog thins around you." },
  { key: "cloudy", name: "Cloudy", icon: "icon_cloud", line: "Soft grey clouds roll over. Steady going." },
  { key: "rainy", name: "Rainy", icon: "icon_rain", line: "A gentle rain starts. The road smells like spring." },
  { key: "stormy", name: "Stormy", icon: "icon_storm", line: "Thunder rumbles. We walk it together." },
  { key: "foggy", name: "Foggy", icon: "icon_fog", line: "Mist settles in. One step at a time." },
];
export const WEATHER_STOPS = 3;

// Gentlest first: a tie at Crossroads Chorus takes the gentler road
export const GENTLENESS = ["campfire", "memory", "echo", "well", "house", "topic", "castle", "bridge", "climb", "lighthouse", "vane", "merchant", "mystery", "cannon", "ghost"];
// Stops behind a locked gate: the rarer encounters, so a gate always guards something
export const GATED_KINDS = ["ghost", "merchant", "cannon", "memory", "mystery", "lighthouse"];
export const GATE_CHANCE = 0.35;
export const MERCHANT_PRICE = 1;
// Chance the merchant's mystery topic turns out to hold a legendary tool
export const LEGENDARY_CHANCE = 0.4;
