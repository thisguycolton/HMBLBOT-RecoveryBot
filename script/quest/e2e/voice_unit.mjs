// Part of the ACID QUEST test scripts - see docs/acid_quest.md. Pure Node checks for the voice
// tiles: Crossroads Chorus roads and call words, and what the whole-room rounds add.
import { chorusRoads, callWords } from "../../../app/javascript/quest/chorus.js";
import { resourcesFor } from "../../../app/javascript/quest/resources.js";
import { rollEncounterKind } from "../../../app/javascript/quest/encounters.js";
import { findRoute } from "../../../app/javascript/quest/world/paths.js";
const ok = (c, m) => console.log(c ? "  ✓" : "  ✗ FAIL:", m);

const road = (name, hint, extra = {}) => ({ name, hint, ...extra });
const four = [road("Willow Pasture", "Gratitude"), road("Willow Pasture", "Fear", { blockedBy: "boat" }), road("Cedar Ridge", "Campfire"), road("Honey Dell", "A ghost waits")];
const two = chorusRoads(four);
ok(two.length === 2 && !two.some((o) => o.blockedBy), "Chorus puts the two nearest open roads to the room");
ok(chorusRoads([four[1], four[0]]).length === 2, "a blocked road fills the gap when there's nothing else");
const withEcho = chorusRoads([...four, road("Juniper Pines", "Echo Canyon", { featured: true })]);
ok(withEcho.some((o) => o.featured), "a featured road (the opening Echo Canyon) always makes the cut");

const words = callWords(four);
ok(new Set(words).size === 4, `call words are all different: ${words.join(", ")}`);
ok(words[0] === "WILLOW" && words[1] !== "WILLOW", "same place name: the second road gets another word");
const fog = callWords([road("???", "Hidden in the fog", { fog: true }), road("???", "Hidden in the fog", { fog: true })]);
ok(fog[0] !== fog[1] && !fog.includes("???"), `fogged roads get misty words: ${fog.join(", ")}`);
const town = callWords([road("Millbrook", "North house · Gratitude"), road("Millbrook", "Village well · Fear"), road("Millbrook", "Castle")]);
ok(new Set(town).size === 3, `buildings of one town are told apart: ${town.join(", ")}`);

ok(resourcesFor({ kind: "round", encounter: "echo" }).connection === 1, "Echo Canyon adds Connection");
ok(resourcesFor({ kind: "round", encounter: "bridge" }).connection === 1, "Bridge of Voices adds Connection");
ok(resourcesFor({ kind: "round", encounter: "vane" }).hope === 1, "Weather Vane adds Hope");
ok(resourcesFor({ kind: "share", encounter: "lighthouse" }).connection === 1, "a share at the lighthouse adds Connection");
ok(Object.keys(resourcesFor({ kind: "pass", encounter: "bridge" })).length === 0, "passing never adds anything");

const counts = {};
for (let i = 0; i < 1000; i++) { const k = rollEncounterKind(i / 1000); counts[k] = (counts[k] || 0) + 1; }
ok(counts.topic >= 400 && ["lighthouse", "vane", "echo"].every((k) => counts[k] > 0), `topics stay most common: ${JSON.stringify(counts)}`);
ok(!counts.bridge, "the Bridge of Voices is never rolled: it comes up only at a river");

const { default: World } = await import("../../../app/javascript/quest/world/world.js");
const world = new World(null);
const grid = {
  "0,0": { type: "start" }, "1,0": { type: "ford", axis: "h", crossing: "1,0" }, "2,0": { type: "ford", axis: "h", crossing: "1,0" },
  "3,0": { type: "topic", category_id: 1 },
};
const over = findRoute(world, grid, { x: 0, y: 0 }, { x: 3, y: 0 });
ok(over && over.needs.boat === 0, "a river needs no boat (the room can build a bridge)");
ok(over && over.crossings.length === 1 && over.crossings[0] === "1,0", "a 2-wide river is one crossing");
