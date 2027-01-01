# ACID QUEST

The Topicificator, presented as a top-down 16-bit journey the whole room takes together.
One person drives the device (the Guide); the room is the party. The game adds choice,
variety and continuity around the existing topic library; it never scores or judges sharing.

Play it at `/game/game`. Generated-world overview for tuning: `/game/world?seed=777`.

## Design rules (keep these)

- **The computer provides the adventure; the group provides the game.** Mechanics serve the loop:
  pick a topic → choose how to approach it → share (~3 min) → group choice → continue.
- **Passing is always fine.** Pass is on every topic screen ("Some paths aren't ours to walk
  today."). A pass still moves the journey on, still earns a trail coin, and is never counted,
  shown or logged in stats.
- **Risk is voluntary.** Risky choices can earn things; declining never costs anything.
- **No scores, rankings or judging.** Journey stats describe the trip (miles, stories, encounters).
- **Topics always come from the Topicificator library.** The live game never invents prompts.
- **Never more than one obstacle before any stop** (a locked gate counts as one), none near
  spawn or early in a journey.
- **Resources are group totals and flavour only.** Courage / Connection / Hope are never shown
  per person and never gate the core loop.
- Keep it light. This is not meant to become a full RPG.

## Core loop and features (Phase 1, done)

- **Journeys** use a Topicificator topic set (chosen at "New journey").
- **The road forks**: panel listing the nearest reachable stops with deterministic place names
  ("Willow Pasture · Gratitude"); pick with 1–4 or tap the map. Now Crossroads Chorus: two roads
  with call words (see Voice tiles).
- **Topic card** (`quest/ui/topic_flow.js`): the topic is the headline; "Choose your path" offers
  three sharing lenses (at least one gentle). "Different topic" stays in the topic's category.
  Quiet 3-minute timer ("The journey continues…", chime off by default). Keyboard: 1–3, P, Space, Enter.
- **Sharing modes** (`sharing_modes` table, seeded from `db/seeds/sharing_modes.rb`): reusable
  lenses (Story, Check-In, Lesson…) whose prompts say "this" under the topic heading, so no
  per-topic wording is needed.
- **Categories**: every stop shows its category (plate icon + pixel label on the map, header and
  lens icons on the card). Topics without a category are the **Open Road** (signpost icon;
  `category_id=none` in draws).
- **Encounters** (`quest/encounters.js`): topic stops, Mystery (random topic + random lens,
  gives a tool), Merchant (3 wares for 1 trail coin: a named topic, a topic from a category, a
  mystery topic that may hold a legendary tool; credit when broke), Campfire (gentle lenses,
  "just check in"), Ghost (a voluntary question; finishing earns a Spirit Lantern), Cannon (fly
  to any path/stop in view, over obstacles; one shot), town houses/wells/castles (castles lean
  12 Steps; wells give a tool).
- **Tools** (`quest/tools.js`): boat/pickaxe/axe/rope each have 1–5 uses (5 rarest); each
  obstacle crossed uses one (rivers and cliffs never need one: the room can build a Bridge or
  Climb of Voices, and a boat or rope is only the quick way over); duplicates merge (capped at 5); legendary tools never wear out.
  Spirit Lantern lights the fog farther for a few stops ("Someone else shares" is always offered). 9-slot toolbar with
  durability bars; legendaries glint.
- **Help**: when every reachable stop is blocked, "Ask for help" opens by itself — a wandering
  merchant (default) or call a friend (`?help=friend`) trades a tool for a story.
- **Journey log + Quest Complete**: `quest_log_entries` (structured facts only, no free text, no
  participant data). "End journey" shows stats and the topics explored, with a copy button.
  `GET /api/v1/quest_sessions/:id/journey` returns the summary Phase 3's story generator will read.
- **World generation** (`quest/world/*`, pure functions of the seed, no Phaser):
  big smooth plateaus/basins (3 levels), bending rivers 1–4 tiles wide, towns (well, 3–6 houses,
  gardens, connecting paths), castles far from towns, an 8-tile safe zone at spawn. Player paths
  are windy random walks (8–13 tiles), 2 tiles apart, stops 3+ tiles apart.
  **Terrain versions** (`game_state.terrain`, `TERRAIN` in `world/terrain.js`, `ROADS` in
  `world/paths.js`; missing = 1, so older journeys keep their map): new journeys use 2, with
  tighter landforms (more cliffs) and more rivers, roads of 13–19 tiles, stops 6+ tiles apart,
  rivers and cliffs on the way more often left for a Bridge / Climb of Voices, towns searched
  harder for flat ground.
  **Camera**: at every fork `GameScene#overview` pulls out (whole zoom steps, never below 2x) to
  fit the traveler and every road on offer; walking zooms back in (`closeUp`) to the play zoom
  (the start zoom or the last + / -). `?camera=follow` turns the overview off; the map tests
  that tap tiles by screen position use it. `TERRAIN=1` runs
  `world_invariants` / `path_rules` on the old terrain.
- **Art**: ClassicRPG sheet (`quest/assets/classic_rpg.png`) plus a generated supplement
  (`classic_rpg_extra.png/json`, tool/item icons in `quest/assets/icons/`) built by
  `python3 script/quest/build_extra_tiles.py` (stdlib only; rerun after editing it).

## Phase 2, part 1: gameplay (done)

Decisions made with the user: gameplay before content; the dial shows *before* the topic; HUD
counters for the resources; gates open by room vote only.

- **Choice vs. risk dial** (`APPROACHES` in `quest/encounters.js`, `showDial` in
  `topic_flow.js`): regular stops (`dial: true`: topic plates, houses, wells, castles) open on
  "Which way in? Ask the room:" SAFE (pick 1 of 3 from the category, "Three others") /
  CURIOUS (default, Enter) / RISKY (a topic from anywhere; no "Different topic", take it or
  pass) / CHAOS (random topic + random lens). Pass is on the dial too. Merchant, campfire,
  mystery, ghost and Memory Stone keep their own approach.
- **Courage / Connection / Hope** (`quest/resources.js`, mirrored in `JourneyStats`): derived
  from share log entries, which now carry `approach`. Courage = sharing after RISKY/CHAOS or at
  a ghost/mystery; Connection = Connection lens, campfire, house; Hope = Looking Forward /
  Gratitude / Change lenses or a revisit. Passes never count. Kept in `game_state.resources`
  for the HUD (older journeys pick theirs up once from `/journey` stats) and shown on Quest
  Complete (`hope_found`, `gates_opened` added to stats).
- **Revisit + Memory Stone**: "Revisit an earlier topic" on the dial and lens screens (only once
  something has been shared); the Memory Stone (`kind: "memory"`, ~6% of new stops, never
  before a first share) opens straight on that list. Picking a topic goes to a share with a
  lens not yet used on it (`game_state.topic_modes`), approach `revisit`. History entries now
  store `subtitle` and `topic_category_id` for this.
- **Locked gates** (`placeGate` in `world/paths.js`, grid types `gate` / `gate_open`): only on
  branches to rarer stops (`GATED_KINDS`, 35%), never on the first branch from a stop, never
  before stop 3, never alongside another obstacle. Routes avoid gates like obstacles; the fork
  row says "· locked gate". Choosing a gated road opens a vote card (1 open / 2 find another
  way); opening is always possible, so a gate never blocks for good. Logged as `gate`.
- **Fog** (`fogAt` in `world/terrain.js`, `world.cell().fog`): noise banks over ~17% of the map,
  none within 18 tiles of spawn. Unvisited stops inside show a grey closed-eye plate and read
  "??? · Hidden in the fog" in the fork; reaching one reveals it. Fog lifts around visited
  stops, the traveler and along carved roads. Drifting 2-frame tiles with dithered edges.
- **Art**: `gate_{v,h}`, `gate_open_{v,h}`, `memory_{0,1}`, `fog_{a,b}`, `fog_edge_{a,b}` in
  `build_extra_tiles.py`.
- Also fixed: the card's pop-in animation borrowed the toast's `translate(-50%)` and slid in
  from the left; `run_all.sh` now counts a script that crashes part way as a failure.

## Where things live

| Area | Files |
|---|---|
| Page + styles | `app/views/game/game.html.erb`, entry `app/javascript/entrypoints/quest.js` |
| App shell (screens, HUD, toolbar, saves, help, cannon) | `app/javascript/quest/quest_app.js` |
| Map (Phaser scene: drawing, movement, generation hooks) | `app/javascript/quest/game_scene.js` |
| World generation + movement rules (no Phaser) | `app/javascript/quest/world/{noise,terrain,settlements,world,paths,names,tiles}.js` |
| Card flow / fork panel / summary | `app/javascript/quest/ui/*.js` |
| API | `Api::V1::QuestSessionsController` (+ `journey`, `complete`), `QuestTopicsController` (`draw`, `categories`), `SharingModesController`, `QuestLogEntriesController` |
| Stats, journey timeline | `app/services/journey_stats.rb` (resource rules mirror `quest/resources.js`) |
| Topicificator admin (React) | `components/topicificator_admin/*`, `Api::Admin::*`, `AdminPanel::TopicificatorController` |
| Approaches, encounter kinds, gate odds | `app/javascript/quest/encounters.js` |
| Category backfill | `lib/tasks/topic_categories.rake` |

Game state lives in `QuestSession.game_state` (client-owned JSON: `version: 3`, `seed`, `grid`
of carved tiles/visits, `current_position`, `tools`, `coins`, `topic_modes`, `history`). Older
v2 journeys (no seed) load as a flat meadow; older item counts convert to tools.

## Testing

`script/quest/e2e/run_all.sh` runs everything (needs `bin/dev` on localhost:3000, Google Chrome,
and `npm i --no-save playwright-core`). Output and screenshots go to `tmp/quest-e2e/`.

- `world_invariants.mjs`, `path_rules.mjs`, `tools_unit.mjs`, `phase2_unit.mjs` — pure Node
  checks over 100 seeds (safe zone, castle/town spacing, town connectivity, determinism, one
  obstacle per branch, stop spacing, tool merging, fog placement, gates, resource rules).
- Browser suites (`core_loop`, `encounters`, `tools_merchant_ghost_cannon`,
  `obstacles_help_towns`, `categories`, `tool_merge`, `phase2`) drive the real game with
  handcrafted states. Tip: navigate away from a board *before* PATCHing a test state — the page
  saves on exit. Regular stops open on the dial: press Enter (curious) to reach the lenses.
- `topicificator_admin.mjs` signs in as a local test admin (`quest-e2e-admin@example.test`,
  created by `ensure_admin.rb`, which `run_all.sh` runs) and cleans up everything it creates.
- `soak.mjs [steps]` (not in `run_all.sh`): a long random journey on a real world; reports how
  often gates / fog / Memory Stones came up and any page errors.

## Loose ends

- **Vite live reload**: `config/vite.json` sets `host: 127.0.0.1` but the running dev server was
  started before that and listens on `::1`, so open tabs never get updates. Restart `bin/dev`.
- **Production data**: run `bin/rails topics:backfill_categories APPLY=1` after deploying
  (copies categories onto uncategorized topics by title; writes an undo file under `tmp/`).
- Migrations: `sharing_modes`, `quest_log_entries`, quest fields on `quest_sessions`; seed with
  `bin/rails db:seed` or `load "db/seeds/sharing_modes.rb"`.
- Journeys created before the backfill keep "Open Road" on stops already on their map.
- No auth on the quest API (as before this work): anyone with a screen name gets that player.

## Phase 2, part 2: content (done)

Decisions made with the user: difficulty is curated by hand (no bulk data changes); the old
Bootstrap Topicificator admin pages were replaced by one React app in the current styles
(shared `components/ui` + the `@theme` tokens, committed separately first).

- **Data** (migrations `20260927120000..120200`): `topics.difficulty` (gentle / standard /
  deep, nullable = standard), `topic_tags` (Topic ↔ the shared `Tag` vocabulary; declared on
  Topic only), `topic_sharing_prompts` (`topic`, `sharing_mode`, `text`, `status`
  draft/approved/rejected, `source` human/ai, `enabled`). Only **approved** rows reach the game.
- **Game**: draws return `difficulty` and approved `prompts`; `modesForTopic` (`quest/sharing.js`)
  swaps in per-topic wording and drops lenses switched off for the topic. `difficulty=` on
  `/api/v1/quest_topics/draw` is a preference (topped up from the rest, never empty): the ghost
  and RISKY lean deep, campfires lean gentle and avoid deep. Revisits fetch
  `GET /api/v1/quest_topics/:id` for current prompts.
- **Topicificator admin** at `/admin_panel/topicificator` (admins only; React,
  `entrypoints/topicificator_admin.jsx`, `components/topicificator_admin/*`, JSON under
  `/api/admin/*` in `Api::Admin::*`): topics list with search + filters (set, category,
  difficulty, tag, drafts) in the URL; topic editor (fields, difficulty, tags incl. new ones,
  "Ways to share": approve custom wording, save draft, reject, switch off, back to generic);
  topic sets and categories (create/edit/delete). Categories have a Lucide icon
  (`topic_categories.icon_name`, kebab-case like `tags.icon_name`), chosen with
  `components/ui/IconPicker.jsx` (suggestions + search over all Lucide icons) and drawn with
  `components/ui/LucideIcon.jsx` (loaded on demand via `lucide-react/dynamic`). The game keeps
  its pixel icons. Sets or topics used by a journey log can't be
  deleted; deleting a category moves its topics to the Open Road.
- **Old pages**: `/topic_sets`, `/topic_categories` (+ `/:id`, new, edit) and `/topics/new`,
  `/topics/:id/edit` redirect browsers to the React admin; their JSON stays (ACID QUEST reads
  `/topic_categories.json`, the older game `/topic_categories/:id`). Writes through the old
  controllers now require an admin (they had no auth). The public `/topics` search page is
  unchanged except its category badge is no longer a link.
- **Journey log viewer**: completed journeys get a "Log" button on the journeys screen: Quest
  Complete plus "The road, step by step" (`GET /api/v1/quest_sessions/:id/log`,
  `JourneyStats#timeline`). Passes, draws, forks and plain stop arrivals are left out so a pass
  can't be read off the log.
- Styling note: `reader.css` has unlayered `h1 { font-size }` and light-mode
  `button { background-color }` rules that beat Tailwind utilities; the admin uses `!` variants.
  The shared `SegmentedControl`'s active tint is affected by the same button rule.

## Next

- Phase 3 authoring can now write `topic_sharing_prompts` drafts (`source: "ai"`) and suggest
  difficulty; the admin's "Has drafts to review" filter is the review queue.
- Remaining Bootstrap pages (groups, meetings, polls, hostificators, books, icons, admin users,
  game server docs, Devise screens) are still to be moved to React + the current styles.
- Not built: gates opened by a condition or by spending Courage (the user chose room vote only).

## Voice tiles (Zoom screenshare)

Decisions made with the user (2026-12-31): the game is played over Zoom with the Guide sharing
their screen; the room plays by voice and the Guide taps what they hear. No narrator (no
text-to-speech) for now, and no speech recognition (on Zoom the Guide's browser only hears the
Guide's own mic). Audit and ideas doc: https://claude.ai/artifact/5eXgLFkPRCJhHj7DtGfYu1

- **The dial is optional.** Regular stops open straight on a Curious topic. "Not this one?
  Different topic" opens the Safe / Curious / Risky / Chaos dial (`showDial`), with "Back to the
  topic". Curious from the dial draws a different topic from the same category.
- **Crossroads Chorus** (`ui/fork_panel.js`, pure rules in `quest/chorus.js`): the fork puts two
  roads to the room (nearest open ones; a `featured` road, the opening Echo Canyon, always makes
  the cut), each with a big call word (`callWords`: first word of the place name, else another
  word of the name or hint; fog roads get MIST/HAZE...). "Tie" (T) takes the gentler road
  (`GENTLENESS` in `encounters.js`); "More roads" (M) shows all.
- **"Someone else shares"** is always on the share screen (say "Lantern", key L). The Spirit
  Lantern now lights the fog farther around the traveler (`LANTERN_LIFT`) and wears one use per stop.
- **Whole-room tiles** (`ui/voice_tiles.js`, mixed into `TopicFlow`; art in
  `build_extra_tiles.py`: `canyon`, `planks`, `lighthouse_*`, `vane_*`, white icons
  `icon_echo/bridge/lighthouse/vane/sun/cloud/rain/storm/fog`):
  - **Echo Canyon** (`echo`, always the first stop of a new journey, `OPENING_KIND`): everyone says
    one word; the Guide taps Echo (Space) per voice. Only a ripple shows; no words, no count stored.
  - **Bridge of Voices** (`bridge`) and its hiking twin **Climb of Voices** (`climb`): never
    rolled as stops. `GameScene.travelTo` opens one (`onCrossing`, `QuestApp#openCrossing`) when
    the chosen route crosses a river (`ford`) or a steep cliff (`climb`); `VOICE_CROSSINGS` in
    `world/paths.js`, and `needsFor` no longer counts boats or ropes. A gentle library topic;
    every voice, a pass included, lays a plank / moves the hiking pick a foothold up
    (`BRIDGE_PLANKS` = 5), drawn on a canvas with the map's own tiles and walk frames (`ui/tile_scenes.js`: planks drop
    in and the traveler walks over; the traveler climbs to each foothold under the pick). Built, the whole river
    crossing becomes `bridge` (the cliff step `ladder`) and the group walks on; "Row across with
    the boat" / "Climb with the rope" spends the tool instead; "Find another road" leaves it.
    Logged as a `round` plus an `obstacle` entry with `item: "voices"`. Older journeys may still
    hold a `bridge` stop, which plays as before (built: the river gives a tool).
  - **Lighthouse** (`lighthouse`, can be gated): a normal topic stop with a lamp meter; with
    `LIGHTHOUSE_VOICES` (3) shares it lights (`grid[k].lit`) and lifts the fog `LIGHTHOUSE_REACH` tiles.
  - **Weather Vane** (`vane`): the room calls a weather word, the Guide taps the most heard
    (`WEATHER`); `game_state.weather = { kind, left }` lasts `WEATHER_STOPS` stops, drawn as a CSS
    sky over the map (`.quest-sky-*`) and a HUD chip. Sunny also lifts the fog a little farther.
- **Logging**: a finished whole-room tile is one `round` log entry (new `QuestLogEntry` kind) with
  the tile and, for the vane, the weather picked / for the bridge whether it was built. Nothing
  about who spoke. Echo and Bridge rounds add Connection, the Vane adds Hope, shares at the
  lighthouse add Connection (`resources.js`, mirrored in `JourneyStats`, which also reports
  `rounds_together`). Tales describe rounds as the whole party acting together.
- Tests: `voice_unit.mjs` (Node) and `voice_tiles.mjs` (browser; `CHROME_PATH=` runs it with a
  Chromium build). Other suites were updated for the optional dial and two-road forks.

## The castle dungeon, pacing, intro and HostDeck (2026-12-31)

- **Pacing for a 30-45 minute meeting** (`quest/dungeon.js`, pure): `state.play_seconds` counts
  while the page is visible (`QuestApp#startClock`, every 5s; HUD shows `Nm`). From
  `CASTLE_CALL_MINUTES` (22) the fork always offers "The Castle" (`castleCalling`,
  `GameScene#castleOption`). The journey can run short or long: from `SHORT_RUN_AFTER_MINUTES` (32)
  the door suggests the short run (3 rooms) over the full run (6).
- **Skip to the castle** (Guide ▾ menu, Shift+C, or HostDeck): `GameScene#goToCastle` walks to the
  nearest castle gate if the road is short and open, else an eagle flies the party there; with no
  castle nearby the dungeon opens where they stand (`inPlace`).
- **Six rooms** (`ROOMS`; `ui/dungeon_flow.js` `DungeonRun`, scenes in `ui/dungeon_scenes.js`,
  8x5 tile canvases): Portcullis (voices raise the gate), Torches (voices light a mural), Rune
  Door (Simon-says: the room calls back the glowing runes, keys 1-4, R repeats), Sleeping Dragon
  (tiptoe past with a share each), Scales (would-you-rather: the room weighs two coins, W), the
  Knight (each voice weakens him until he turns into the treasure chest). N skips a room; the
  finale gives a legendary tool and 3 coins, then End journey or Keep exploring. A room is logged
  as a `round` with `encounter: "dungeon"` and `data.room`; `state.dungeon` keeps the run (resumes).
- **Intro** (`ui/tutorial.js`): five 10-second slides (welcome, fork, share, together, castle)
  open on a fresh journey (`state.intro_seen`; `localStorage.questIntro = "off"` turns it off,
  which the browser tests do) and from Guide ▾ > How to play. Space/→ next, ← back, Esc skips.
- **HostDeck**: the activity kind `acid_quest` (`HostingSession::ACTIVITY_KINDS`, `AcidQuest` in
  `hosting/Activity.jsx`). "Open the game to share" opens `/game/game?live=CODE` (the session's
  code). The game (`quest/live_link.js`) polls `GET /api/quest_links/:code?status=` every 1.5s
  (`Api::QuestLinksController`): it sends what it shows (screen, title, minutes, the labels of
  the visible buttons of the intro / card / summary / fork, `QuestApp#remoteStatus`), kept in
  `activity.quest_window` by one `jsonb_set` without a version bump (`HostingSession#quest_window!`)
  so the hosts' 3s ping brings it; and gets `activity.quest_commands` (last 20, ids), running those
  newer than when it opened (`QuestApp#remoteCommand`). The deck's buttons send act `quest` with
  `data.op` click (value = place, name = label; matched again by label) / voice / castle / intro / end.
  Test: `script/quest/e2e/hostdeck_remote.mjs` after `hostdeck_seed.rb` (dev database).

## Characters and party play (2027-01-01)

- **Looks** (`quest/look.js`, pure + canvas): a look is `{s,h,y,o,a}` (skin, hair color, hair
  style, outfit, accessory; `LOOK_PARTS` counts, mirrored in `QuestPartyMember::LOOK_PARTS`).
  `buildSheet(rpg, look)` recolors the traveler's 9 walk frames of classic_rpg.png row 0 into a
  144x16 canvas (hair rows / body rows found from the head's top) and draws the accessory.
  `ui/creator.js` is the picker (walking preview, Random, ready-made looks, swatches).
- **The Guide's character**: Guide ▾ > My character. Kept in `game_state.look`, localStorage
  `questLook`, and on the account (`users.quest_look`, `GET/PUT /api/quest_look`) when signed in
  and ticked. `GameScene#setTravelerLook` adds the sheet as a texture with its own anims; card
  scenes draw it through `setSceneLooks` in `ui/tile_scenes.js` (the Guide always first).
- **Party** (`quest_party_members`; polling, no Action Cable): people watching open `/q/CODE`
  (`GameController#join`, `entrypoints/quest_join.js` -> `quest/join_app.js`), make a character
  and a nickname and join (`Api::QuestPartiesController`: show/join/vote/leave by join code + a
  random token kept in localStorage `questParty:CODE`). The Guide's game (`quest/party.js`) POSTs
  `/api/v1/quest_sessions/:id/party` every 2s with open/names/the fork on screen (an id + its call
  words) and gets the members (`here`: seen in the last 2 minutes) and vote counts for that fork.
  The newest 8 (`PARTY_ON_MAP`) walk behind the traveler in a trail (`GameScene#setParty`,
  `stepParty`); up to 3 show in card scenes (bridge, echo, portcullis). Votes are advisory: counts
  show beside the roads (`ForkPanel#setVotes`). Guide ▾ > Invite the party shows the QR code
  (npm `qrcode`), who's in (Remove), Close joining and Name tags (off by default). The intro shows
  the QR code in its corner. HostDeck gets the code in `quest_window` and "Copy invite for chat".
  Members are deleted when the journey completes or after a day (`QuestSession#prune_party!`).
  Test: `script/quest/e2e/party.mjs`; `test/controllers/api/quest_parties_controller_test.rb`.
- **The creator** is a step-by-step wizard (Start, Face, Hair, Outfit, Hat, Extras). A look is now
  `{s,h,y,o,a,e,w,x,l,i,t,u}`: also eye color, outfit style, extra color, lenses, eye shape, hat
  and hat color. 25 hair styles (`hair_art.js`), 22 hats with their own row (`hat_art.js`; brimmed
  hats tuck the hair under them, toppers sit on the hairline, `HAT_FIT` in `look.js`), glasses
  with frame and lens colors. New options go at the end of each list so saved looks keep working.
- **Bug test room** (`ui/test_room.js`): Option/Alt+Shift+T, Guide ▾ > Test room, or
  `/game/game?testroom=1` (works before signing in, and on phones with the on-screen pad). Walk
  the character round a field in four directions, edit it or roll a random one, add a party of
  three, and play every card scene and dungeon room with buttons standing in for the voices.
  Touches no journey and nothing on the server.
- **Quit to home**: Guide ▾ > Quit to home saves the journey (it stays open; pick it up again from
  Journeys) and goes to the site's home page. The sign-in and journeys screens link home too.
- **Phones and iPads** (touch screens, `pointer: coarse`, end of `_styles.html.erb`): every button
  is at least 44 px, keyboard hints (wrap them in `keyHint("Space")` from `ui/topic_flow.js`, or
  class `quest-key`) and the numbered choice badges hide, and panels fit a 390 px screen. The
  800x800 Zoom window is unchanged.

## Phase 3: AI on free tiers (built; live once keys are set)

Decisions with the user: no paid Claude key. Use free tiers - Google Gemini and OpenRouter's
free models - through a provider-neutral client, with local Ollama as an option.

- **`LlmClient`** (`app/services/llm_client.rb`): stdlib `Net::HTTP` client for OpenAI-compatible
  `/chat/completions` with JSON-schema output. Each job has a **chain** of `provider:model`
  entries and moves down it when one is busy (503 / busy shared pool), out of quota, or
  unavailable; only the last entry retries, because every attempt spends free quota.
  - Keys: `GEMINI_API_KEY`, `OPENROUTER_API_KEY` (or credentials `gemini.api_key` /
    `openrouter.api_key`); entries without a key are skipped. `OLLAMA_URL` for local Ollama.
  - Tales, `QUEST_AI_STORY_CHAIN`: gemini-3.8-flash -> openrouter dots-3-note-preview:free ->
    gemini-3.5-flash -> openrouter nemotron-3-ultra:free.
  - Drafting, `QUEST_AI_DRAFT_CHAIN`: gemini-3.5-flash -> dots -> nemotron-ultra (leaves Gemini
    3.8's quota for tales).
  - Free quotas, measured 2026-09-27: Gemini 20 requests per day per model; OpenRouter 50 free
    requests per day per account (1,000 after a one-time $10 credit purchase), and popular free
    models (Qwen, Gemma) are often busy upstream. Free tiers may use what's sent to improve their
    models: only journey facts and topic titles are ever sent.
- **Tell our tale** (`QuestStoryGenerator`, `quest_stories`, `GET/POST
  /api/v1/quest_sessions/:id/stories`): opt-in on Quest Complete and the journey log; five
  styles; 250-450 words; labelled fiction. Facts come only from `JourneyStats`: short topic
  headlines, encounters, items, gates, miles and resources. Ways of sharing, share counts, passes
  and declined gates are never sent. The rules: the party always acts as one, nobody singled
  out, no invented or described shares, humour kept off the topics, 6-10 topics as landmarks.
  Max 5 tales per journey and `QUEST_AI_DAILY_TALES` (default 100) per day overall. The section
  is hidden when no provider is configured. A tale takes 5-70s, depending on how far down the
  chain it has to go.
- **Drafting per-topic wording** (`SharingPromptDrafter`, `bin/rails quest:draft_prompts`): one
  request per topic for all its missing ways of sharing, saved as `draft`/`ai`; never touches
  existing rows. Options: `SET=`, `TOPIC_IDS=`, `MODES=`, `LIMIT=` (25), `DELAY=` (5s),
  `CHAIN=`, `DRY_RUN=1`. It stops cleanly when the quota is used up; re-run to resume. It writes
  to the database of wherever it runs, so for production run it on the server (CapRover
  container). Free quotas allow about 70 topics a day. Review at
  `/admin_panel/topicificator?prompts=draft`.
- Checked live: Gemini writes the best tales and drafts. Dots 3 Note is the best free OpenRouter
  model for drafts; Nemotron Ultra is usable but templated, and its tale needed the "don't
  describe shares" rule. Also tested against local Ollama. `tale.mjs` checks the hidden state
  without AI, and writes and deletes a tale with `BASE=` pointing at a server that has AI.
