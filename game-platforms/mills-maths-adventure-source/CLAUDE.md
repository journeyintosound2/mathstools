# Mills Maths Adventure — source project brief

> **STANDING RULE (Jeff, 2026-12-14): Claude NEVER pushes to `main` (that deploys
> the live site, millsmathstools.au). Claude pushes to a BRANCH and Jeff merges and
> pushes `main` himself.** Why: Jeff and Claude were both pushing `main`, which kept
> producing merge conflicts in `precache-manifest.js` (a generated file both sides
> rewrite). What Claude does, every time:
> 1. `git fetch`, then start from `origin/main`: `git checkout -B claude/<short-name> origin/main`.
> 2. Do the work and commit it (as Jeff). Do **not** commit `precache-manifest.js`:
>    after building, run `git restore precache-manifest.js` (or `git checkout origin/main -- precache-manifest.js`)
>    so the branch never touches it. Everything else, including the rebuilt site folder, is committed.
> 3. Push only the branch: `git push origin claude/<short-name>`. Never `HEAD:main`, never `--force`
>    to `main`, even if Jeff says "push" — "push" means push the branch; the live push is his
>    (Branch > Merge into current branch, then Push origin, in GitHub Desktop).
>    Only an explicit "push it to main / deploy it live" in that message overrides this.
> 4. Tell Jeff the branch name and the commit summary, and that after he merges and pushes he
>    should run `node tools/build-pwa.mjs` (it regenerates the offline file list) and commit
>    the result — or ask Claude to put that refresh on a `claude/refresh-offline-list` branch.
> 5. Never leave the working copy mid-merge or leave `.lock` files; abort and tell Jeff instead.
> Merge conflict in `precache-manifest.js`? It is generated, so never hand-merge it: take either
> side ("Use the modified file from origin/main"), finish the merge, then re-run build-pwa.

> **STANDING RULE (Jeff, 2026-10-11): every new challenge, world, screen or
> update MUST work on iPhone, iPad and small screens as well as a computer.**
> It is part of "done", not a follow-up. See "Phone / iPad / small-screen
> compatibility" under Rules of thumb at the end of this file for the checklist.

> **STANDING RULE (Jeff, 2026-10-24): every challenge teaches its rules with a
> LIVE DEMO, never written instructions.** A new challenge ships with a demo
> script (two worked examples on the real stage + card, the host explaining
> each step, ▶ Demo on its round header, Skip any time) registered in
> `src/game/demo/registry.js` — DM1–DM5 fail without it. It is part of
> "done". See "Challenge demos" under Rules of thumb for the checklist.

> **NEW (built 2026-12-14): MISS ORTON.** A new staff character (`orton.glb`, 683 KB,
> from Meshy, trimmed with the Pete pipeline: one 1024px webp colour map, no normal /
> metal-rough maps, meshopt; 10k tris, 52 joints, clips Idle_4 / Walking / Running /
> Stand_Talking_Angry / Wave_One_Hand). `CHARACTER_MODELS.orton`: modelScale 1.34 (she is
> ~1.9u tall, the others ~1.65u), idle pinned to Idle_4, greet pinned to Wave_One_Hand
> (her only "talk" clip is the angry one). Portrait `public/portraits/orton.webp`
> (192px, rendered from her model); speaker "Miss Orton" (Teacher); Persian/Arabic names
> added. She replaces ONE cartoon host in each of three worlds: Steve in Magma Multiples
> (Cart Tables), Trevor in the Emerald Jungle (Waterfall Barrels) and Trevor in the
> Quotient Temple (the Big Facts trial). Robot, Steve and Trevor all still host elsewhere
> (the farm is unchanged). The Schoolyard has no cartoon host to swap, so she is not there.
> **ALSO MR. FERGUSON (2026-12-14, `marty.glb`, 472 KB, same pipeline; modelScale 1.29,
> idle Idle_3, greet Talk_with_Hands_Open, portrait `ferguson.webp`).** He replaces
> Trevor in Magma Multiples (Flower Combos), Robot in the Emerald Jungle (Temple of
> Truth) and Steve in the Quotient Temple (Remainder Run). Robot, Steve and Trevor all
> still host in the farm; Robot also still hosts in Magma and the Quotient Temple.
> Check UX5b covers both new characters.
> Check UX5b. If she is ever re-exported from Meshy, re-run the slim step (drop normal +
> metal-rough maps, emissive = colour map, then resample, prune, weld, resize 1024, webp,
> meshopt high).
>
> **NEW (built 2026-12-13, night): MUSIC FOR EVERY WORLD.** Eight more original
> tunes, one per world, each its own genre and instruments, all quoting the
> Island Holiday hook (the game's motif): Snowflake Waltz (snow), Cocoa by the
> Fire (Lodge), Molten Stomp (Magma), Hay Bale Hoedown (farm), Canopy Calls
> (jungle), Recess Rush (Playground), Caravan of Times (Timestable Temple),
> Hall of the Seal (Quotient Temple). Same gapless pipeline; the player now
> keeps at most two decoded tracks. See "DONE (2026-12-13, night) — MUSIC FOR
> EVERY WORLD". **715 checks (MU2 now: every world has its own track).**

> **NEW (built 2026-12-13, evening): MUSIC — Number Island has its own theme.**
> "Island Holiday": an original tropical loop (steel pan, ukulele, marimba,
> congas; F major, 100 BPM, 76.8 s) composed + synthesised from scratch, so no
> licence. Gapless (circular render + self-padded files), 0.79 MB Opus with a
> 1.2 MB MP3 fallback, downloaded only after the first tap and only where a
> world has music; it dips under conversations and challenge rounds. Music
> on/off + volume in ⚙ and title Options. Composer in `tools/music/`. See
> "DONE (2026-12-13, evening) — MUSIC". **710 → 715 checks.**

> **NEW (built 2026-12-13): THE QUOTIENT TEMPLE CHALLENGES** — the temple
> now teaches DIVISION-FACT FLUENCY to the 12s (late Stage 3 → Stage 4). Alby's
> Seal of Inverses (a 3-minute lesson: "every division fact hides inside a
> times-table fact") opens fifteen stations in the same order as the
> Timestable Temple (÷10, ÷5, ÷11, Anchor Mix … ÷7, Grand Mix), then the
> SEALED SANCTUM swings open on four trials (missing factors, remainders, big
> facts, the finale). Practice ladder, focus sets, a blended ÷/× warm-up, the
> 144-cell quotient square, strategy scrolls, teacher settings. See "DONE
> (2026-12-13) — THE QUOTIENT TEMPLE CHALLENGES". **695 → 710 checks.**

> **NEW (built 2026-11-09): THE QUOTIENT TEMPLE** — the NINTH region, the
> inside of the desert's old Sun Temple. Its bronze door (15 sockets lit by
> medal) stays sealed until EVERY Timestable Temple station holds at least a
> 🥉; then a Grand Descent leads 18 m down into a Great Hall + six wings.
> Exploration only — no maths yet. The 7s moved to the top of Sundial Rise.
> See "DONE (2026-11-09) — THE QUOTIENT TEMPLE". **685 → 699 checks.**

> **NEW (built 2026-11-08, later the same day): THE TIMESTABLE TEMPLE** —
> the desert world (built that morning as the "Sunstone Desert") is now a
> times-table FLUENCY world: fifteen stations (the 10s, 5s, 11s, Anchor Mix,
> 2s, 4s, 8s, Doubling Mix, 3s, 6s, 9s, 12s, Threes Mix, 7s, Grand Mix) in
> 90-second rounds, opening one at a time. Its golden gate opens WITH Magma
> Multiples once Snowball Sums holds 7 trophies — a BRANCH that holds nothing
> up. See "DONE (2026-11-08) — TIMESTABLE TEMPLE". **671 → 682 checks.**

> This folder is the **game source** (and the Cloud Functions). As of
> **2026-08-17** it lives INSIDE the website repo at
> `game-platforms/mills-maths-adventure-source/` (repo
> `github.com/journeyintosound2/mathstools` — moved from `jeffmills2-rgb` on
> 2026-10-08, the old URL redirects — cloned locally at
> `~/Documents/GitHub/Mills Maths Tools/`, deployed to millsmathstools.au by
> GitHub Pages on push to `main`; Netlify is retired). There is no separate `mathstools-main 2` / `Mills
> Maths Adventure` folder any more. The BUILT/deployed game is the sibling
> `game-platforms/mills-maths-adventure/`. **Deploy:** `npm run build` here →
> copy `dist/.` into `../mills-maths-adventure/` and delete the previous
> build's hashed bundles there → run `node tools/build-pwa.mjs` from the repo
> root (refreshes `precache-manifest.js`, the service worker's offline list)
> → commit + push (GitHub Pages deploys in ~1 min). Pushing the SOURCE alone
> changes nothing students see — the game is the built copy. Older references below to a separate website folder
> are superseded by this. See the repo-root `CLAUDE.md` for the whole-site view.
> Last reviewed: 2026-07-22 (newest work in the DONE 2026-07-22 section below). **All LIVE** (deployed 2026-07-08, commit `aad2142`):
> W3–W6, the Phase 3A–3G question-bank expansion (6 topics) + Linear teacher UI
> fixes, and the NEW topics Angle Relationships (3G), Properties of Geometrical
> Figures (3H) and Data Classification & Visualisation (3I) — so Stage 4 now has
> **14 topics** (see the per-phase sections below). Also live: schoolyard NPCs
> default to a RANDOM Stage 4 topic (Phase 3J) and Bacon's idle-clip fix. Nothing
> is pending deploy. **387 → 391 headless checks, all passing.**
>
> **NEW (built 2026-07-15 → 18): FRACTION FARM (F1–F10 + W7)** — a third
> region (large late-afternoon farming world, portal BEHIND the island
> spawn) with EIGHT in-world challenges, all 15 rounds, local bests + the
> trophy.glb stand: **Fence Challenge** (fraction of a length; locked
> side-on camera, banded points + BULLSEYE, bird marker), **The Round-Up**
> (f/d/% OF AN AMOUNT; equal-groups reveal), **Order the Parts** (order
> f/d/%; carrot swaps + confetti), **Crate Packing** (HCF via animated
> group-splitting; host Peck), **The Milk Splitter** (terminating vs
> recurring; the division performed live; host Milkman Pearce + Meshy
> milk-truck.glb), **The Weigh Station** (rounding + ≈ on a zoomed
> number-line beam; money to 5c; exact-vs-estimate judgement rounds),
> **The Trading Post** (FDP conversions across three stalls; ×10 trap tags;
> bulk deals with improper fractions/mixed numbers).
> Player = rigged main1.glb (Space jump / Shift run);
> welcome screen lets you PICK one of THREE rigged characters (Explorer /
> Cool Cat / DJ Goat). A build through Crate Packing v4 was
> deployed 2026-07-18; the Milk Splitter, Weigh Station, Trading Post + truck are NOT yet deployed
> (build → copy dist → push website).
> **391 → 438 headless checks, all passing.** See the farm sections below.
>
> **NEW (built + DEPLOYED 2026-07-22): EALD BILINGUAL SUPPORT + a 6-item teacher
> feedback batch + a stuck-key fix.** Offline bilingual layer (English + Farsi
> فارسی / Arabic العربية, both RTL) lives in `src/i18n/`: a hand dictionary
> (`translations.js`), a `<Bi>` component + `t()` helper (`i18n.jsx`), and an
> auto-`BilingualLayer.jsx` that translates matching on-screen text IN PLACE
> (only edits text-node values + parent attrs, never adds/removes DOM nodes, so
> it's safe alongside React + react-three-fiber). Picker is a LANGUAGE DROPDOWN
> (`LanguageSelector`, shows each language's own name + English in brackets, e.g.
> "فارسی (Farsi)") on the load screen and in the ⚙ menu; it blurs itself after a
> choice. Also in this batch: entering a student code on the LOAD screen now
> SIGNS IN online right there (`CharacterCreator.handleStart` → async
> `useCloud.registerWithCode`; wrong code holds + shows why, unreachable cloud
> falls through to local play); the Retrieval Practice Playground portal is now a
> LOCKED wooden gate + padlock until integers+fdp+algebra each have a best score
> ≥80% (`isPlaygroundUnlocked` in `results/resultUtils.js`, travel blocked in
> `Player.jsx`, locked visual in `Portal.jsx`/`World.jsx`); the Fraction Farm
> haybale portal MOVED to the western coastline `[-32,16]` (well clear of Integer
> Dunes) and its swirl is now bright YELLOW (`HAY_SWIRL` palette in `Portal.jsx`);
> a random FARM treasure chest (`farm-chest`, `FARM_CHEST_POS` in
> `interactables.js`, handled in `interaction.js`); island Mills mentions Fraction
> Farm and the farm Mills explains collecting all 10 trophies (gold 100% / silver
> 75% / bronze 50%) — both in `data/encounters.js`. STUCK-KEY FIX in
> `game/useKeyboard.js`: movement keys ignored while a `<select>` is focused +
> ALL keys cleared on window blur / tab hide (a focused native dropdown was
> swallowing keyup, leaving a key "stuck on"). This same deploy also carries all
> previously-pending farm work (Milk Splitter, Weigh Station, Trading Post +
> truck, Trade v2 / Weigh v3 / jumpable fences) — so those are now **LIVE** too.
>
> **NEW (built 2026-07-28, NOT yet deployed): SNOWBALL SUMS COMPLETE + THE
> LODGE INTERIOR.** All TEN snow challenges now exist (additive-strategies
> pedagogy, one strategy per reserved area — see the ten ###-sections below):
> Snowball Range (bridging to ten, Pip) · Ice Rink (jump by tens, Fern) ·
> Christmas Tree Grove (compensation, Alby) · Snowman Meadow (levelling,
> "Frosty") · Sledding Slope (constant difference, "Flake" — plus the snow
> world's FIRST TERRAIN, a real hill in the NE corner) · Igloo Village
> (partitioning, "Bloc") · Penguin Colony (near-doubles, "Pippin") · Ice Cave
> (think-addition, "Glim") · Lodge Yard (friends of 100, "Cocoa") · Aurora
> Lookout (the strategy-picker capstone, "Nova"). Quoted hosts are
> PLACEHOLDERS (no glbs → primitive bodies). PLUS a FIFTH region: **The Lodge
> Interior** (log-cabin great room + bedroom + animated woodfire) behind an
> AJAR, swing-open door on the ski lodge — door-to-door travel via the new
> portal `arrive` points; Pip hosts Fireside Addition (stage3 addSubTo20)
> by the hearth. The full headless suite went **449 → 482 over the session**
> (the documented "453" had drifted), all passing; every batch also
> vite-built clean. Everything wants a live `npm run dev` visual pass and a
> deploy (build → copy `dist` → push website) when troubleshooting is done.
>
> **NEW (built 2026-10-02/03, NOT yet deployed): MAGMA MULTIPLES** — the
> sixth region (volcano/lava world, red portal on the island at [17, 31]) and
> its TEN multiplicative-thinking challenges (arrays, split arrays/area model,
> the ×10 terraces, halve & double, factor forge, for-each combos, ratio
> tables, division by chunking, scaling dragons, the strategy summit), each
> hosted by a teacher glb, with a trophy stand on the plaza. See the two
> "DONE (2026-10-0x) — MAGMA MULTIPLES" sections. **535 checks, all passing.**
>
> **NEW (built 2026-10-07, NOT yet deployed): EMERALD JUNGLE** — the
> SEVENTH region (a lush jungle valley, GREEN mossy-arch portal on the island
> at [-17, 31], mirroring the volcano gate). Land only — no characters, no
> maths yet: a 2.07× Magma-sized valley of big tree-covered hills, a river
> from a waterfall to a lily lagoon, a 16 m plateau, and many ways UP (hills,
> Waterfall Stairs, the ridge crest, vine walls you climb, leaf-pole hops,
> bouncy mushrooms, the Great Tree's spiral stair → treehouse → rope bridge).
> TEN open clearings are reserved for future challenges. See "DONE
> (2026-10-07) — EMERALD JUNGLE". **535 → 543 checks, all passing.**
>
> **NEW (built 2026-10-07/08, NOT yet deployed): FRACTION FARM REBUILT** —
> the old flat 120×96 farm is now a big, ROLLING, explorable farm the size
> of the Emerald Jungle (1.02× its walkable land; 290 × 258 m inside the
> boundary fence, −4…16 m of relief). Big hills separate TEN themed areas,
> each home to one of the ten fraction challenges (unchanged maths), placed
> to be DISCOVERED along graded farm tracks, a creek with bridges, a duck
> pond and Windmill Hill. See "DONE (2026-10-08) — FRACTION FARM REBUILT".
> **543 → 552 checks, all passing; vite build clean.**
>
> **NEW (built 2026-10-08, NOT yet deployed): SNOWBALL SUMS REBUILT** — the
> old flat 120×96 snowfield is now a big alpine VALLEY the size of Fraction
> Farm (same 290 × 258 m inside the rim): rising snowfields + pine forests,
> big hills you SLIDE down (two toboggan chutes, a chairlift back up), a
> frozen river + pond to SKATE on, an icy glacier lake (bounce back out)
> with snowy islands, floes + plank bridges, the lodge village with glowing
> windows + smoking chimneys, a giant snowman, an ice cave and frozen falls
> under the escarpment, jagged peaks + the aurora. The ten snow challenges
> are unchanged (stages on level pads, cameras pad-relative). See "DONE
> (2026-10-08) — SNOWBALL SUMS REBUILT". **552 → 562 checks; vite build
> clean.**
>
> **NEW (built 2026-10-09, NOT yet deployed): NUMBER ISLAND REBUILT + A
> GAME TITLE SCREEN + THE ACHIEVEMENTS WALL.** The flat 76 m hub island is
> now a sunny 229 × 205 m tropical island (2.7× across, 7.4× the land) to
> the rebuilt worlds' standard, every world gate in a little landscape that
> previews its world; the old welcome card is a full title screen over a
> live flyover of the island; an Achievements Wall by the arrival arch shows
> every world's progress, with an Enter-to-look first-person view. Built
> over two sessions (the first ran out of usage before syncing; its work was
> recovered from its transcript). See "DONE (2026-10-09) — NUMBER ISLAND
> REBUILT". **562 → 566 checks; vite build clean.**
>
> **NEW (2026-10-09 evening): four fixes from Jeff's first look** —
> invisible player (shared GLTF scene stolen by the title turntable),
> farm/snow trophy stands turned to face the arrivals, snow Mills moved off
> the welcome board, the Playground's 80% lock removed. See "DONE
> (2026-10-09, evening)".
>
> **NEW (built 2026-10-09 night, NOT yet deployed): THE RETRIEVAL PRACTICE
> PLAYGROUND REBUILT** as a big hillside HIGH SCHOOL after Coffs Harbour
> High (Jeff's aerial + photos): red-brick blocks under terracotta roofs on
> three storeys, open concrete corridors + stair towers, the fig quad, the
> garden courtyard, the red-roofed school hall (the Head Teacher behind
> padlocked doors — one padlock opens per staff key), the canteen, oval,
> courts + COLA, ag plot, a bush track up to the Sky Pier — and the town,
> Jetty Beach, the jetty, the harbour + Muttonbird Island beyond the fence.
> Snowball Sums-sized (280 × 255). See "DONE (2026-10-09, night) — THE
> RETRIEVAL PRACTICE PLAYGROUND REBUILT". **566 → 576 checks; vite build
> clean.**
>
> **NEW (built 2026-10-10, NOT yet deployed): EMERALD JUNGLE — THE
> PROPORTIONAL-REASONING PILOT.** The jungle's first maths: the shared VINE
> LADDER (a double number line — two vines tied at 0, rungs you build with
> moves and finish by typing the partner), **Monkey Swap** (Palm Grove, Mr.
> Morgan) and **Sunny Market** (Sunny Knoll, Mr. Pearce), a jungle trophy
> stand + grid on the arrival glade, the Achievements Wall's jungle board as
> a trophy panel, and Mills' welcome. The other eight challenges are
> designed (project doc `claude/emerald-jungle-challenges-plan.md`, also
> `docs/emerald-jungle-challenges-plan.md`) and show as "coming soon".
> Jeff's calls: pilot first · metric only · no trick rounds · reuse the staff
> glbs. See "DONE (2026-10-10) — EMERALD JUNGLE PILOT". **576 → 587 checks;
> vite build clean.**
>
> **NEW (built 2026-10-10 afternoon, NOT yet deployed): WORLD MAPS +
> WAYPOINTS, and ONE ROUND-OUTCOME RULE for every challenge.** Every world
> (island, farm, snow, magma, jungle, Playground) has a painted map board by
> its arrival; it (or the M key, or the waypoint chip) opens a full-screen
> map — hover places, scroll/pinch to zoom, drag, click a place or any spot
> to set a WAYPOINT (a beam of light in the world + an arrow at the top of
> the screen). A right final answer after a slip now CELEBRATES (confetti +
> "a slip along the way" + the XP the round earned); XP banks as points
> land. Jungle signposts fixed (they pointed the wrong way; Sunny Knoll now
> signed). See "DONE (2026-10-10, afternoon)". **587 → 594 checks; vite
> build clean.**
>
> **NEW (built 2026-10-10 evening, NOT yet deployed): EMERALD JUNGLE —
> ALL TEN PROPORTIONAL-REASONING CHALLENGES + THE ACCURACY RULE.** The
> other eight jungle challenges are built (Lagoon Race, Tall Tree Tape,
> Mushroom Potions, Waterfall Barrels, Treasure Map, Firefly Graphs, Temple
> of Truth, Pathfinder) on one generalised vine-ladder store + card, and
> Jeff's rule now governs the whole world: **reward ACCURACY, not speed** —
> any route up the ladder scores the same (25 a round), only wrong numbers
> cost (−4 each, floor 9); no efficiency bonus, no "it can be done in 2",
> nobody steered to "go through one" (the teacher names the unitary method
> later). Monkey Swap + Sunny Market reworked to it; Pathfinder redesigned
> as chained expeditions. See "DONE (2026-10-10, evening)". **594 → 619
> checks; vite build clean.**
>
> **NEW (built 2026-10-11, NOT yet deployed): PHONE + iPad.** Jeff: on a
> phone / iPad "you can't run, or interact (talk) with characters" — full
> audit + fix of the whole game incl. every challenge. A floating JOYSTICK
> (push to the rim = RUN), drag-to-look, tap a character / its name to go and
> talk, a big TALK / OPEN button whenever you're by something, a compact
> phone HUD (🗺️ + ☰), every card fitted to the screen (sideways = docked
> right), challenge cameras that frame the stage into the free screen area,
> card buttons for the tiny 3D tap targets, touch wording instead of keyboard
> hints. STANDING RULE: everything new must work on iPhone / iPad / small
> screens (top of this file). See "DONE (2026-10-11) — PHONE + iPad".
> **619 → 624 checks; vite build clean.**
>
> **NEW (built 2026-10-13, staged for deploy): THE JOURNEY — the worlds open
> in order.** First visit = an 8-step training on Harbour Green (walk, look,
> run, jump, first-person view, Mills, the Achievements Wall, the map); Pip,
> Fern + Alby's warm-ups open the igloo; then 7 bronze-or-better trophies in
> each world open the next (snow → magma → farm → jungle → Playground).
> Locked gates are drawn shut + solid; "gate open!" celebrations; a journey
> tracker + Quest Log page; Snowball Sums gets a guided tour; old saves keep
> what they reached; no teacher override. See "DONE (2026-10-13) — THE
> JOURNEY". **624 → 635 checks; vite build clean.**
>
> **NEW (built 2026-10-13, staged for deploy): CLOUD PROGRESS — a signed-in
> student picks up where they left off on any device.** One Firestore doc
> per student (`adventureProgress/{studentCode}`): read once at sign-in,
> merged with the device's save (the best of both — never loses anything),
> saved back at most every ~30 s (milestones within ~8 s). Shared iPads keep
> each student's save apart. **Needs ONE rule pasted into the Firestore
> console** (in `firestore.phase3d.claims.rules`) — until then the game
> saves on the device exactly as before. See "DONE (2026-10-13) — CLOUD
> PROGRESS". **635 → 644 checks; vite build clean.**
>
> **NEW (built 2026-10-13 afternoon, staged for deploy): JEFF'S FEEDBACK
> BATCH** — the plaza Trophy Stand removed (the Achievements Wall does that
> job), a NEW DIALOGUE BOX for every conversation (character portraits
> rendered from their models, name plate, bold key words, back / skip),
> the training made BIG and clear (a centre prompt with keycaps that light
> up, a ring + pointing hand on the real touch control) and NOT skippable,
> "Start new game" on the title menu, and a password-locked ADMIN MODE
> (every gate open, jump to any world — progress untouched). See "DONE
> (2026-10-13, afternoon)". **644 → 650 checks; vite build clean.**
>
> **NEW (built 2026-10-13 evening, staged for deploy): FEEDBACK BATCH 2** —
> falling into deep water now plays a "WIPED OUT!" sequence and puts you
> back at the world's spawn (the old bounce could loop forever); lava's hop
> lands exactly on solid ground; ENTER is the interaction key everywhere;
> the first-person training step needs all four arrow keys; a big "NEXT
> STOP" banner + beam + NEW! gate when a world opens; a new player card +
> top bar; a new challenge card + a slimmed finish screen; a proper
> treasure chest that opens. See "DONE (2026-10-13, evening)". **650 → 659
> checks; vite build clean.**
>
> **NEW (built 2026-10-24, staged for deploy): CHALLENGE DEMOS — every
> challenge teaches itself.** All 40 in-world challenges (Snowball Sums,
> Magma Multiples, Fraction Farm, Emerald Jungle — not Pip / Fern / Alby's
> fluency warm-ups) lost their written "how to play" cards: the challenge
> PLAYS ITSELF through two worked examples on the real stage and card — a
> cartoon hand taps the real buttons, drags the real pole / marker / bed
> edge, walks the real fence; the host explains each step (think-aloud in
> example 1, "🤔 have a think…" before each move in example 2). It
> auto-plays the first time a student opens a challenge (Skip any time);
> afterwards the challenge opens on a ready card (▶ Watch how to play /
> Let's go!), and ▶ Demo on every round header replays it mid-game and puts
> the game back exactly. See "DONE (2026-10-24) — CHALLENGE DEMOS".
> **659 → 664 checks (DM1–DM5); vite build clean.**
>
> **NEXT UP options:** live visual pass + deploy of the snow world + cabin ·
> teacher glbs for the six placeholder snow/cabin hosts (add each
> characterId to characterModels.js) · a snow/cabin cloud-completion path
> (all ten snow bests are LOCAL-ONLY — reportFarmCompletion is
> farm-specific) · Farsi/Arabic strings for all new snow/cabin text ·
> interactive plot-a-point input mode (tap the Cartesian grid) · Stage 5
> depth (still only 2 sample skills) · more Stage 4 topics (Area extension)
> · a DevPanel gallery to eyeball every new diagram/chart at once.

## DONE (2026-12-13, night) — MUSIC FOR EVERY WORLD

Jeff: "carefully look at the theme of each world and design tunes for each of
them. Playful, fun and … professionally polished. Take your time to research
the theme, design each tune and implement."

**Design.** Each world's tune comes from its own brief (this file's world
sections) and the platformers Jeff named for them (Banjo-Kazooie, SM64, Zelda):
its own genre, key, tempo and instrument family, a form with a contrasting
bridge and a breakdown that turns back into bar 1, and — like Banjo-Kazooie's
one melody re-dressed per world — a CAMEO of the Island Holiday hook (5-1-3-2-1-3
of the key) in every tune, so the soundtrack sounds like one game.

| World | Track (file slug) | Genre / instruments | Key · tempo · loop |
|---|---|---|---|
| snow-sums | Snowflake Waltz (`snowflake-waltz`) | skating waltz for the frozen pond: celesta + glock tune, pizzicato oom-pah-pah, sleigh bells, flute bridge, harp glissandos, music-box breakdown | G, 3/4, 150 · 57.6 s |
| cabin | Cocoa by the Fire (`cocoa-by-the-fire`) | cosy brushed swing: vibraphone, electric piano comping, walking bass, brushes; the bridge quotes the hook verbatim (same key) | F, swing, 90 · 64 s · -17 LUFS |
| magma-multiples | Molten Stomp (`molten-stomp`) | bouncy volcano romp: brass-stab hook, tuba oom-pah, marimba "bubbling lava" 16ths, taiko, claps, heroic horn bridge in F, log-drum breakdown, timpani roll | D minor, 120 · 64 s |
| farm-parts-whole | Hay Bale Hoedown (`hay-bale-hoedown`) | bluegrass: whistled tune, banjo forward rolls, guitar boom-chick, upright bass, mandolin chops, washboard; banjo-led B part | G, 120 · 64 s |
| emerald-jungle | Canopy Calls (`canopy-calls`) | jungle groove: pan flute over kalimba ostinato, congas + bongos, log drums, marimba bridge over an "oo" choir, birdsong, rain-stick sweeps | E Dorian, 96 · 80 s |
| schoolyard | Recess Rush (`recess-rush`) | sunny indie-pop: glockenspiel hook (whistled 2nd time), chorused clean guitar, electric piano, kit + claps; the bridge opens on a "ding-dong" school chime and builds with a snare roll | D, 120 · 64 s |
| sunstone-desert | Caravan of Times (`caravan-of-times`) | maqam Hijaz (authentic, not cartoon): ney + oud (tremolo) tunes, qanun runs, darbuka MAQSUM / baladi, riq, frame drum, D/A drone, finger cymbals | D Hijaz, 100 · 76.8 s |
| quotient-temple | Hall of the Seal (`hall-of-the-seal`) | mysterious puzzle temple: harp ostinato, sneaky pizzicato motif, Phrygian Eb, flute over an "aah" choir, temple bell, heartbeat frame drum, glock "solved" sparkles | D minor, 80 · 72 s · -17 LUFS |

**Engine (`tools/music/`).** `engine.py` is the island pipeline made generic:
circular render (tails fold onto bar 1; filters / compressor / limiter run
with wrap-around pre-roll; reverb + echo are circular convolutions), per-part
EQ + target levels, a numpy EBU R128 meter (checked against ffmpeg: -16.04 vs
-16.0) driving the final gain, limiter at -1.2 dB, a seam check, a harmony
audit (out-of-key notes, long / strong-beat notes a semitone off the chord)
and the padded Opus + MP3 + preview. `instruments2.py` adds ~30 instruments
(all tuned within 0.4 cents, the qanun's paired strings excepted);
`theory.py` voices chords with smooth voice leading. Every tune: seamless,
audit clean, -16 (or -17) LUFS. Deterministic — a clean copy re-renders the
same audio. `./build_worlds.sh [module]`.

**Sizes.** Opus 0.56–0.80 MB, MP3 0.80–1.27 MB per world (public/music: 6.3 MB
Opus + 8.7 MB MP3 in all; a device downloads only the worlds it visits, in one
format, after the first tap).

**Player change (`ui/effects/music.js`).** Decoded audio is ~30 MB a track, so
switching worlds now keeps only the new track and the one just left (instant
if you hop straight back through the gate) and frees that one after 45 s; a
track that finishes loading after the student moved on is freed too. Verified
in a browser tour of all nine worlds (incl. snow → Lodge → snow and the desert
↔ Quotient Temple): each plays its own tune with the right loop window, one
download each (a long-left track is re-read from the cache on return), never
more than two decoded.

**Registry (`data/music/musicTracks.js`).** Eight new `MUSIC_TRACKS` entries
(with `beatsPerBar` — the waltz is 3) and a `REGION_MUSIC` line for every
world. MU1 uses `beatsPerBar`; MU2 now fails if any world is silent or a
track unused; MU3 checks the farm plays its hoedown.

**Next:** Jeff listens (sampler: `Claude outputs/World Music Sampler.mp3`) and
plays; any tune can be re-voiced, re-tempoed or re-mixed in its module.

## DONE (2026-12-13, evening) — MUSIC: a looping theme for Number Island (the prototype)

Jeff: "music for each level … option B" (compose it, render it to audio files)
"with a beach type holiday theme … as polished as you can, especially with the
looping and consider size of audio track and loading issues … just the
opening world for now."

**The track — "Island Holiday"** (`public/music/island-holiday.webm` 0.79 MB
Opus ~64 kbps, `.mp3` 1.21 MB ~120 kbps). F major, 100 BPM, 32 bars = 76.8 s,
mastered to -16 LUFS / -1.7 dBTP. Form so a long stay doesn't wear thin:
A 1–8 the steel-pan hook over a calypso groove (uke strum, bass, kick, shaker,
conga tumbao) · A' 9–16 the hook varied, marimba fills · B 17–24 the marimba
sings over a warm pad, the pan rests · C 25–32 breakdown (reggae off-beat uke,
echoing pan fragments, no kick) then the groove rebuilds and turns around into
bar 1. Every instrument is synthesised (additive steel pan, modal marimba,
Karplus-Strong uke + bass in C, noise/membrane percussion, saw pad) — no
samples, so no licence. Composer + renderer: `tools/music/` (README there;
`./build.sh` re-renders identically — the audio is deterministic).

**Gapless looping (the hard part).** (1) Rendered into a CIRCULAR buffer:
every tail, echo and reverb past bar 32 is folded onto bar 1 and every
filter/compressor runs with a wrap-around pre-roll, so the loop is continuous
by construction. (2) Each file holds the loop with 0.5 s of its own END before
it and 0.5 s of its own START after it; the player loops the decoded buffer
between `loopStart` 0.5 and `loopEnd` 77.3. Browsers pad/trim MP3 + Opus
differently (shifts up to ~50 ms), but any shifted one-loop window of that
file is still seamless. (3) The loop length is whole samples at BOTH 44.1 and
48 kHz (any length in 1/300 s), so resampling to the device's rate never
leaves a fractional sample at the join. Verified: the step at the join is
smaller than an ordinary sample step for decoder offsets of −1105…+2112
samples, and through Chrome's own decoders (OfflineAudioContext, Opus + MP3,
48 k + 44.1 k).

**The player — `src/ui/effects/music.js`** (pure rules in
`src/data/music/musicTracks.js`: `MUSIC_TRACKS`, `REGION_MUSIC` (only
`island-1` today), `MUSIC_DEFAULTS` {on, 0.6}, `MUSIC_MASTER_TRIM` 0.5,
`MUSIC_DUCK` {challenge 0.28, dialogue 0.5}, `MUSIC_FADE`, `musicTarget()`).
Shares sound.js's AudioContext (`getAudioContext()` — one tap unlocks both on
iPad). Nothing downloads until the first tap/key AND music is on AND the world
has a track; fetched at low priority, decoded once, looped from memory with an
AudioBufferSource (an `<audio loop>` leaves a gap on Safari). Opus where
`canPlayType` allows, MP3 otherwise or if the Opus decode fails. Fades in on
arrival (3 s), out on leaving a world (1.8 s), dips under conversations /
quiz cards and further under challenge rounds (`isAnyChallengeActive`), silent
in a hidden tab; a world without music frees the decoded buffer after 45 s
(~30 MB decoded). The site's service worker keeps the file after the first
play (stale-while-revalidate) — instant + offline next time. build-pwa does
NOT precache it (.webm/.mp3 aren't in its list). Volume taper: slider² × 0.5
× duck (full slider ≈ -22 LUFS; the default 0.6 ≈ -31 LUFS, a few dB under the
game's soft effect blips). To CHANGE a track later, give the file a new name
(or `?v=`) — the service worker serves a cached copy first.

**Settings** (per device, not synced): `useUI.musicEnabled` / `musicVolume`,
`toggleMusic()` / `setMusicVolume(v)` (clamped), keys
`mills-maths-adventure:music` + `:musicVolume`. Default ON at 0.6, OFF on a
data-saver connection. Controls: "Music" On/Off + a volume slider
(`ui/MusicVolume.jsx`, shown while on) in the ⚙ / ☰ menu and the title Options
card; `styles/music.css` (short screens drop the Options helper lines so the
card fits a sideways phone). Farsi + Arabic for the new strings.

**Checks** MU1–MU5 (`dev/musicChecks.js`): tracks well-formed + gapless maths,
world → track map, the play/duck/hidden rules, saved + clamped settings,
translations. **710 → 715** (the 5 known failures unchanged). Browser harness
(not shipped, `/home/claude/harness/music_test.py`, `music_ui.py`): no request
before a key press, one download, loop points, fade-in, talk duck, leave +
return without re-downloading, toggle + volume, forced MP3, a corrupt Opus
falling back to MP3, the production build from its sub-folder; the controls on
desktop, iPhone both ways and iPad.

**Next:** Jeff listens + plays (level, mood, default on/off for classrooms);
then a theme per world — add a score in `tools/music/`, the files, a
`MUSIC_TRACKS` entry and a `REGION_MUSIC` line.

## DONE (2026-12-13) — THE QUOTIENT TEMPLE CHALLENGES: division-fact fluency to the 12s

Jeff asked for a sequence like the Timestable Temple's, built on the best
pedagogy and differentiation, for late Stage 3 → Stage 4 (or any student ready
to master division facts). Mills welcomes, as in every world. Hosts use the
glb characters (no placeholders needed). The plan is the Claude Doc "Quotient
Temple — division fact fluency plan" (also in the claude.ai project as
`claude/quotient-temple-division-plan.md`).

**Pedagogy (why it is built this way).** Division facts are retrieved through
their multiplication partner ("think multiplication": Campbell 1999; Rickard &
Bourne 1996; Robinson et al. 2006), so every station teaches the INVERSE, not
counting up: no counting-run decks, fact-family triangles on every slip, and a
ladder that starts unfamiliar facts as missing factors (7 × ▢ = 56). Accuracy
before speed (the instructional hierarchy): results advice says "practise
first" under 90 % right. New facts are learnt a few at a time (incremental
rehearsal, ~4 unknowns: Burns 2016) in focus sets; known facts are spaced
(Leitner days) in a blended warm-up that mixes in ~20 % × facts. Every slip is
diagnosed as an INVERSE gap (knows ×, not ÷ → "think multiplication") or a
MULTIPLICATION gap (the × fact itself is weak → practised as a fact family).
÷1 and n ÷ n are taught as rules, never flagged as × gaps.

**The flow.** The Quotient Seal in the Great Hall → Alby's Seal of Inverses
(7 slides, 3 we-do items with a hint, 12 you-do missing factors from the
Anchors as an untimed baseline, saved to `mma-quotient-baseline`) → station
1 (÷10) opens. Bronze opens the next station; a SILVER on a family's mix opens
that whole family (fast track for students who already know them). Stations
(`data/quotient/quotientTables.js` STATIONS): `d10 d5 d11 dmix1` (the Anchors,
round the Seal, Ms. Ewings) · `d2 d4 d8 dmix2` (Halving, Hall of Heads,
Mr. Heywood) · `d3 d6 d9 d12 dmix3` (Threes, down the Sunken Pit, Mr. Dawson) ·
`d7` (Cobra Throne, Mr. Pearce) · `dgrand` (Guardians' Court, Ms. Bacon). A
bronze on all fifteen opens the SANCTUM door (its 15 sockets light by medal;
the leaves swing; a gate collider `qtLockColliders` + `setSanctumOpen` keep
player and camera out until then) → trials `tmissing` (Robot), `tremainder`
(Steve), `tbig` (Trevor), `tfinale` (Mr. Morgan).

**Rounds.** 90-second timed rounds like the Timestable Temple. Targets come from
the think-time model `floor(90 / round2(think + 0.3 + mix 0.2 + 0.4 × digits))`
→ tables 20/30/45, mixes 20/28/40 (range 10: 21/30/46); trials 18/25/35,
15/19/24, 17/22/30, 18/25/34. Auto-submit: a 1–12 answer submits on its
digits, a lone "1" waits 450 ms. Practice (no clock) runs the scaffold ladder
(fact family → divide with hint → divide) with re-insertion after 2, 4 and 7
others, and the partner fact comes back. "Calm clock" (timeScale 1.5/2) keeps
the targets but gives more time. Slip card: the answer, the fact triangle, the
student's own quick way (chosen from their × records), an error line (one
group out, the divisor, the product) and the partner.

**Teacher settings** (admin only; `mma-quotient-settings`): fact range 10 or
12, timeScale 1/1.5/2, openFamilies (unlock families for a class). Synced.

**Panels.** Hub (Alby): the next station + Show me the way, warm-up, quotient
square, scrolls, the path of stones. Square: 144 cells (rows = divisor),
fluent / getting there / missed / not tried / due, × overlay. Scrolls
(Ms. Mahoney, the Scribes' Library): the Seal + Anchors, Halving, Threes
(incl. the 9s pattern), Sevens — slides + three tries each. The QUOTIENT WALL
in the hall mirrors the square on a canvas.

**Files.** NEW `data/quotient/` (quotientTables.js — the pure engine,
quotientLessons.js, quotientLayout.js), `game/quotient/` (quotientStore.js,
quotientWorld.js, quotientNav.js), `ui/quotient/` (QuotientPanels.jsx,
QuotientTeach.jsx), `game/qtemple/QtStations.jsx` (stones, wall, Sanctum
leaves + sockets + dressing), `game/demo/scripts/quotientDemos.js`,
`i18n/quotientTranslations.js` (fa/ar, maths in LRI/PDI isolates),
`styles/quotient.css`, `dev/quotientChecks.js`. CHANGED: qtempleWorld.js
(Sanctum cells + lights + camera break at the sealed gate), QtHall.jsx (door
leaves moved to QtStations), QTempleScenery.jsx, App.jsx, main.jsx, Player.jsx
(busy freeze + lock collider), farmChallengeActive.js, worldColliders.js,
interactables.js, encounters.js (Mills' welcome), training.js, interaction.js,
interactableStatus.js, regionMaps.js, demoRunner.js (`autoplayWhen`),
registry.js, progressMerge.js + progressSync.js (quotient facts, settings,
bests, flags; cleared for the next student), translations.js, systemChecks.js.

**Storage.** Facts `mma-quotient-facts` (keys "56/7"), bests
`mma-quotient-<key>-best`, flags `mma-quotient-done:seal|scroll-<id>`,
settings `mma-quotient-settings`, attempts `mma-quotient-attempts:<key>`.

**Checks.** QQ1–QQ14 + QQ16 (sync) and QQ15 (async: the demo plays to a right
answer on every station kind). 695 → 710; the 5 known failures (NPC warm-up
chain, Schoolyard topics, SY4/SY5/SY9 Playground work in progress) are
unchanged. Visual pass in headless Chrome on desktop, iPhone portrait (390 ×
664), iPhone landscape (844 × 390) and iPad (1080 × 810); in-world photos of
the stones, the Wall, the Sanctum door (closed + open) and the Sanctum room.

**Not yet deployed.** Deploy as usual (build → copy `dist/.` → build-pwa →
commit + push) once Jeff has played it. **Next up options:** classroom trial
+ tune targets from real data · a teacher view of the quotient square per
student · remainder/fraction scrolls · Stage 5 extension (÷ by 13–20, decimals).

## DONE (2026-11-09) — THE QUOTIENT TEMPLE: the ninth region, under the desert (EXPLORE ONLY)

Jeff asked for the Sun Temple to become the **Quotient Temple** with a locked
door that opens only with at least a bronze on every Timestable Temple
station, leading into a brand-new temple-interior world (half the desert's
size, a long staircase down, inspired by Temple of Time / Mario RPG / SM64's
pyramid / Gobi's Valley / a cobra throne room). No challenges yet.

**The desert side.** `data/temple/templeTables.js` `quotientDoorProgress()` /
`quotientDoorOpen(bests, admin)`. The portal `desert-to-qtemple` at
[0, −117.3] (regions.js) + `portalLocked(id)` (checked in Player.jsx; a locked
portal shows `portalLockedHint` in the 🔒 prompt). `DesertTempleStations.jsx`
`QuotientDoor`: bronze leaves with a ÷ seal, 15 sockets in an arch (one per
station, lit bronze/silver/gold), the name plate; the leaves swing out and
torchlight shows when open. Interactable `quotient-door` ("Read the temple
door") reports `🥉 have / 15`. The 7s stone moved to the TOP OF SUNDIAL RISE
`[54, −12.5]`; FAMILY sevens `where` + Mills' desert lines + the desert intro
updated; the spot + signposts say "Quotient Temple".

**The world** (`QT_REGION_ID = "quotient-temple"`, rect 236 × 180 m, ~52% of
the desert's plan, 18,152 m² of floor). Everything is CARVED FROM ROCK in
`data/qtemple/qtempleWorld.js`: `CELLS` (rooms/passages: floor + ceiling, each
may be a function), `BLOCKS` (galleries, daises, ledges, terraces, stairs,
ramps), `DECKS` (the grate bridge — layered ground), `SAND_POOLS` (sinking
sand — the wipe-out pattern). Rooms: Temple Doors (vestibule, y 0) → the
Grand Descent (3 flights, 0 → −8 → −16 → −18, red carpet, owl statues) → the
Great Hall (60 × 63.5 m, 30 m high: marble checker, the Quotient Seal, 14
fluted columns, star-blue vault with gold ribs, rose windows + light shafts,
raised galleries, two seated + two standing colossi, the SEALED SANCTUM door
on a dais — the hook for future challenges) → the Hall of Heads (golden faces,
sunken floor) → the Scribes' Library → the Sunken Pit (−32 floor, ledges,
ramps, a stair, the hanging grate bridge, sinking sand + a sandfall) → the
Cobra Throne (cobra pillars, glowing glyph walls, the coiled cobra on a
4-tier dais) → the Treasury → the Guardians' Court (two terraces, 8 guardian
heads, a light well, the chest, sinking sand).

**Visuals** (`game/QTempleScenery.jsx` + `game/qtemple/`): `qtGeometry.js`
turns the plan into boxes — walls are AUTO-GENERATED along every room edge
that meets rock, with lintels/risers where a neighbouring room's ceiling is
lower / floor higher — so what you see is what you walk on (QT6 checks it).
`QtStructure` (floors, walls, ceilings, blocks, grate; tap-to-move on floors),
`QtHall`, `QtRooms` (arches, balustrades, sconces, every room's dressing),
`QtFigures` (heads, guardians, colossi, cobra, owls, treasure, furniture),
`QtAtmosphere` (a POOL of 6/3 point lights that hops to the fires nearest
you, flames, dust, sand pools + sandfalls, the light well), `qtMaterials.js`
(canvas textures, no downloads). ~160 draws / 155k tris in the hall.

**SCALABILITY (adding rooms later):** add a `CELLS` entry (+ a doorway cell
touching an existing room) — the walls, lintels, floor, ceiling, map colour
and the QT2 walk check all follow automatically. Unused rock is left on every
side (north beyond the Sanctum door is the obvious next wing).

**Integration:** interactables (Mills `qt-welcome-host`, `qt-sanctum`,
`qt-chest` — 15 coins once a session, the map board), encounters, the intro
card (`noMedals: true`), map spec + paint (`MAP_REGION_IDS`), `REGION_WORLD`
→ "temple", Admin panel stop, colliders, Farsi + Arabic for every new string.
Checks **QT1–QT10** (`dev/qtempleChecks.js`): hooks; a 0.5 m walk of the
whole plan from the doors (every room, gallery, pit floor, bridge, terrace,
throne — and climbing back out from each); sand only in the pools; the door
shut at 0/15 and 14/15, open at 15/15 or admin; interactables reachable;
floors/walls match the physics; the camera stays inside; the size; the 7s'
move; translations. CP6's reset step now clears the farm best too (a stray
best re-seeded the journey as an "old save"). **699 checks pass.**

## DONE (2026-11-09) — ONE STUDENT PER SAVE: the explorer travels, signing out clears the computer
Jeff: "when I change my login it keeps the old person" (the HUD said Benji —
his son's explorer — on Jeff's account) and "if a student signs out
mid-game, then it should take them back to the start/load screen". **682 →
685 checks (CP10–CP12 in `src/dev/cloudProgressChecks.js`), all passing.**
- **The explorer belongs to the student.** The name + character are now part
  of the cloud save (`progress.explorer = { name, character, at }`, newest
  wins a merge — `explorerOf` / `cleanExplorer` in cloud/progressMerge.js;
  `applyCloudProgress(…, { owner })` puts it on the profile). The profile
  carries `owner` (whose it is) + `explorerAt`; an explorer only uploads when
  `profile.owner` is the signed-in student, so one student's name can never
  reach another's account.
- **Signing in (`beginLoad` → `claimProfile` in cloud/progressSync.js):**
  another student's save on the computer → their name + character are reset
  to the new student's account first name + the default character (their own
  explorer from the cloud / this computer replaces it a moment later). An
  older save that was already theirs (no owner stamp yet) takes the
  account's first name once and keeps its character. `profile.studentCode`
  always becomes the signed-in code.
- **The character card** (`confirmExplorer`, cloud/explorerProfile.js): if a
  DIFFERENT student's code is typed and the name / character weren't touched,
  the new student's own are kept (the fields were still showing the previous
  student's); a confirmed explorer is stamped as theirs.
- **Signing out** (☁ chip → Sign out, or the title's "Sign out" item) =
  `useCloud.signOutAndLeave()`: the last save goes up, they're signed out,
  their save is put aside on this computer (`mma-local-save:<code>`, used if
  the cloud couldn't be reached), the computer is left CLEAN (no progress,
  name, results, owner, times-table facts) and the page reloads at the title
  (a `?code=` is dropped so they aren't signed straight back in). Signing in
  again brings the stashed save back even offline (beginLoad now takes the
  stash in the merge case too).
- **The times-table square travels too** (`progress.tablesFacts`, merged fact
  by fact — the record with more answers wins; `mergeFacts`). Its per-device
  note in the Timestable Temple section is now out of date.

## DONE (2026-11-08) — TIMESTABLE TEMPLE: times-table fluency in the desert
Jeff: "make sure that it is unlocked after completing the snowball sums …
its name will be 'Timestable Temple'. It will be a timestable fluency world
… open at the same time as magma multiples", the eleven tables in the order
10, 5, 11, 2, 4, 8, 3, 6, 9, 12, 7, "a timed game based on fast fluency …
90 seconds … bronze/silver/gold based on the number of correct … but I want
to consider the time it takes to type an answer". His answers to the design
questions: tables open ONE AT A TIME; the Temple holds nothing up (Fraction
Farm still needs only Magma's trophies); targets based on digits + an untimed
practice; gold = just the number correct; MIXED milestones after each family
(Anchors 10/5/11, Doubling 2/4/8, Threes 3/6/9/12, then the 7s and a Grand
Mix); NO division (a separate world later); stations spread out in their
family groups; "build the best version you can think of". **671 → 682
checks (TT1–TT11 in `src/dev/templeChecks.js`), all passing; vite build clean.**
- **The engine — `src/data/temple/templeTables.js` (pure).** STATIONS (15),
  FAMILIES, every tuning number at the top: ROUND_SECONDS 90, WARMUP_SECONDS
  60, TYPE_S_PER_DIGIT 0.4, THINK_S { gold 1.2, silver 2.2, bronze 3.5 },
  MIX_EXTRA_S 0.2, FAST_MS 3000 + 400/digit, REVIEW_DAYS [0,1,3,7,14,30],
  MEDAL_COINS. **Targets** = floor(90 ÷ (think + mix extra + 0.4 × the
  station's mean answer digits)) → e.g. 2s 21/31/48, 10s 20/29/42, 12s
  20/28/42, mixes ~20/28/41. **Decks:** a table = its 12 facts reshuffled
  every cycle (never the same fact twice running, never three in a row up
  or down the table — no skip-counting), BOTH orders asked (7 × 4 and 4 × 7);
  a mix = weighted draws, 60 % the new family / 40 % earlier families, never
  a fact in the last few, leaning to the student's weak facts; the Grand Mix
  = all 78 facts, weighted to weak ones. `strategyFor(a, b)` — the quick way
  for any fact, built on the earliest family factor (8 × 7 → "double the
  4s"). **Fact records** (`mma-tables-facts`, per device): every answer
  (right / wrong / ms) → FLUENT = fast on two different days (a slip resets
  it); Leitner review boxes (a fast answer pushes the review out 1 → 3 → 7 →
  14 → 30 days, one box a day at most; a slip brings it back today). Bests
  `mma-tables-<key>-best` (cloud-synced — `SYNCED_KEY` in
  cloud/progressMerge.js now includes `tables`); `stationOpen` (a 🥉 on the
  one before), `nextStation`, `tablesTrophyRows` (the journey's counts).
- **The store — `src/game/temple/templeStore.js`** (one challenge store for
  all 15 + the warm-up; each QUESTION is a "round" so the demo runner, the
  round-outcome XP rule and the DM checks work unchanged): menu → countdown
  → play / celebrate / fix → results; modes timed / practice / warmup. The
  answer goes in by itself once it has the right number of digits (Enter /
  ✓ for a shorter one); typing on during the right-answer blink moves on (no
  digit lost); a slip → "fix" (the answer + the quick way; type it to go on —
  costs time, never points) and the fact comes back (+3 timed; +2, +4, +7 in
  practice = incremental rehearsal). The clock is frozen during a demo and
  nothing is recorded. Coins: 1 per 5 right + 10 / 20 / 40 the first time a
  station reaches bronze / silver / gold; the first warm-up each day pays 1
  coin a right answer (max 15). `useTempleUI` = the hub + square cards and a
  `version` that repaints the 3D wall + stones. `isTempleBusy()` freezes the
  walker (Player.jsx).
- **The cards — `src/ui/temple/TemplePanels.jsx` + `src/styles/temple.css`**
  (bottom-docked like every challenge card; phones full width; a sideways
  phone puts the question beside the keypad): the STATION card (Dash, the
  family, station n/15, 🥉/🥈/🥇 targets "right in 90 seconds", your best +
  "n more for 🥈", the 12 facts of the table as chips coloured by fluency —
  per-table bars for a mix — 🧘 Practise (no clock) / ⏱️ Go for gold, ▶ Demo,
  🔢 My square; a LOCKED station says which to beat + 📍 Show me the way);
  3·2·1; the ROUND (big question, a big 3 × 4 keypad — pointer-down so it's
  quick on an iPad — clock bar, the live medal track, the slip box; practice
  shows the facts going green + "Looks like you're ready — go for gold?");
  RESULTS (right, medal, new best, n more for the next medal, coins, "🔓 The
  5s is open! 📍 Show me the way", the facts ❌ missed / 🐢 slow / ⚡ fast);
  DASH'S HUB (next station + the way, ⚡ Temple Warm-up with facts due, the
  square summary, all 15 stations by family — tap one for a waypoint); the
  SQUARE (12 × 12, fluent gold / getting there / missed / not tried, a blue
  edge = due for review, tap a cell for its record).
- **In the world:** fifteen carved stones (`TEMPLE_STONES` in desertLayout:
  the Anchors round Bazaar Square, the Doubling family on the oasis shore,
  the Threes family on the Red Mesa top, the 7s before the Sun Temple, the
  Grand Mix beside the Sunstone) — `game/desert/DesertTempleStations.jsx`:
  each stone's crown gem shows locked / open / 🥉🥈🥇 and the NEXT station's
  gem floats under a spinning gold ring; locked stones hang a padlock. The
  TIMES-TABLE WALL by the arrival (the 12 × 12 square, repainted live) and
  DASH the camel (fez; "Dash" speaker 🐫) beside it. Interactables
  `temple-stone-<key>` (→ the station card), `temple-wall` (→ the square),
  `temple-dash` (→ the hub); status badges show 🔒 / medal / best. Family
  labels float over each group; the map numbers the 15 stations 1–15 with
  their medals. Props keep clear of every stone (`clearAt`).
- **The journey (`data/journey.js`):** `temple` is in JOURNEY_WORLDS (at the
  END, so every index stays put) with `after: "snow", branch: true`;
  `JOURNEY_PATH` draws it straight after Snowball Sums; `worldsOpenedBy(key)`
  = the next world + any branch. A branch's requirement is its `after`
  world's 7 trophies; it never pushes the "keep what they've reached"
  frontier; the travel goal visits an EARNED branch (path order) before
  Magma. Mills, the journey strip ("+ 🏜️ Timestable Temple"), the
  celebration and the course line all know it. The Island Achievements Wall
  still has its six boards (the Temple keeps its own wall + medals).
- **Demo:** one shared demo (`game/demo/scripts/templeDemos.js`, key
  "tables", host Dash) — two questions from the station opened: the keypad
  + auto-submit, the clock + medal track, then "say it in your head", slips
  and Practise.
- **(2026-11-09, Jeff)** The temple's cards are CENTRED on the screen over a
  dark, softly blurred veil (less to look at while answering) — the override
  block at the end of `styles/temple.css` beats the shared bottom dock and
  the phone dock; during a demo the card drops to the bottom so the captions
  sit above it (`.tt-panel.is-demo`). The Sun Temple's dark doorway was
  level with the facade wall (z-fighting = flickering pixels) — it now
  stands 6 cm proud (DesertLandmarks.jsx, SunTemple).
- **Not yet:** division (Jeff: a separate world); teacher view of the square.
  (The fact records travel with the student since 2026-11-09.)

## DONE (2026-11-08) — SUNSTONE DESERT: the EIGHTH region, a desert to explore (LAND ONLY)
Jeff: "build another world, where there is a golden portal from the main that
goes to a desert terrain … about twice the size as the volcano world … sand
dunes with a pyramid and cacti around as well as sinking sand (quicksand)
where the player will 'die' much like when they enter water in the main world
… it isn't flat like other terrains but include some scalability of areas.
Don't consider any mathematics challenges as yet." Inspiration images:
Banjo-Kazooie Gobi's Valley, SM64 Shifting Sand Land, Odyssey Tostarena
(dunes + town), Skyward Sword Lanayru (mesas, rails), BotW Gerudo (plaster
arches). **664 → 671 checks (DS1–DS10 in `src/dev/desertChecks.js`), all
passing; vite build clean.** Build copied into `../mills-maths-adventure/` (old bundles removed); `node tools/build-pwa.mjs` + commit/push still to do.
- **Region `sunstone-desert`** (`DESERT_REGION_ID`, name `DESERT_NAME` =
  "Sunstone Desert" — rename there). Ground 300 × 272 m inside a rim of
  layered cliffs + giant dunes; ~66,000 m² walkable = **1.95× Magma**;
  heights −5 … 31 m. Same pattern as the jungle: 1 m height grid (render +
  physics share the triangle split), pads, graded trails, structures (solid
  vs thin decks), climbable ladders, all via region hooks in
  `src/data/desert/desertTerrain.js`.
- **Places (DESERT_SPOTS, all on the map board + M map):** Caravan Gate +
  the Bazaar town (pastel plaster buildings, Gerudo-style arch, market
  stalls, well, a tower stair + rooftop bridge, little ziggurat) · the
  Great Pyramid (six stepped tiers, a 60-step front stair, the glowing
  Sunstone on top, obelisk avenue) · Sun Temple + cliff behind · the floating
  Sky Pyramid · the sunken Oasis (pool, palms, lilies, two stairs, carved
  hieroglyph wall, spouts) · the Red Mesas (stair flights, ladders, rope
  bridge, mine rails + cart) · the Sun Arch · the Sundial Rise (spiral ramp
  to a gnomon) · the Dune Sea (big wind-shaped dunes, a stranded Dune Ship,
  the half-buried Sand Sphinx head) · the Quicksand Flats (an island ringed
  by a quicksand moat, boardwalk + stepping stones) · Crystal Hollow · the
  Fossil Dig (giant skeleton, tents) · caravan camels, saguaro/barrel/pear
  cacti, tumbleweeds, dust devils, vultures, butterflies at the oasis.
- **Quicksand = deep water.** `hazardInfo` kind `"quicksand"` → Player.jsx
  sinks + wipes you out to the spawn exactly like the island's deep water
  (overlay ⏳ `wipe--sand`, sound `"sink"`). A 1.6 m wadeable soft edge
  (`QS_EDGE`) slows you first; every lone pit has a warning sign. The oasis
  pool is shallow (slows you, never wipes).
- **Island side:** `GATES.desert` at [57.5, 31] in a little patch of sand
  (`DESERT_SANDS`, mini pyramid, cacti, date palms, path "desert-path",
  signpost "sands"). `DesertPortal` in `game/Portal.jsx` = sandstone pylons,
  gold bands + cornice, winged sun disc, GOLD swirl. `portalLock()` in
  `data/journey.js` shows it padlocked "coming soon" unless admin mode or
  `DESERT_OPEN_TO_STUDENTS`. It is NOT on the journey path yet — when the
  challenges come, give it a journey slot (standing rule).
- **Files:** `src/data/desert/` (desertLayout, desertTerrain, desertProps,
  desertColliders), `src/game/DesertScenery.jsx`, `src/game/desert/`
  (materials incl. ripple/sparkle sand shader + spiral quicksand + oasis
  water, geometry, kit, Terrain, Water, Flora, Landmarks, Town, Wonders,
  Atmosphere), plus edits to regions, worldColliders, island
  layout/terrain/props/landmarks, journey, Player, Portal, World,
  encounters (welcome host Mills + a treasure chest), interactables,
  interaction, regionMaps + paintRegionMap, AdminPanel (desert stop),
  translations (fa + ar), WipeoutOverlay, sound, polish.css.
- **Tested:** headless checks (flood-fill reachability of every spot,
  trails/stairs/ladders walkable, quicksand + pool levels, colliders clear
  of paths); real-browser screenshots of every landmark; walked the real
  player into a pit (sinks → "You sank in the quicksand!" → spawn); phone
  390×664 + 844×390 and iPad 1080×810 + 810×1080 layouts; Low graphics
  ≈ 110–260 draw calls.
- **Next:** the desert's challenges (+ demos, journey slot, open the gate).

## DONE (2026-10-24) — CHALLENGE DEMOS: every challenge teaches itself
Jeff: "currently the students receive 'text-based' explanations of what to
do. Instead, I want for each challenge to have a demonstration animation …
the student sees a live demonstration of the task, completing each step.
There should be two examples for each challenge as well as an option mid
game to watch the demo again at any point, with also the option to skip
the demo. This will replace all of the 'text-based' instructions … for all
existing challenges" — every challenge in the worlds (he clarified: not
Pip / Fern / Alby, they're fluency questions) — "with all the polish and
professional touch and pedagogical choices for young learners", and a
CLAUDE.md rule so every future challenge has one. **659 → 664 checks
(DM1–DM5 in `src/dev/demoChecks.js`), all passing; vite build clean.**
Staged for deploy.
- **The idea — the real game plays itself.** A demo is not a video or a
  separate drawing: the challenge's REAL store runs two hand-picked rounds,
  the REAL 3D stage animates them and the REAL card shows them, while a
  cartoon glove (ui/demo/DemoOverlay.jsx) glides to the actual button and
  presses it (a ripple + a gold ring on what it's about to touch), types
  answers into the actual box one digit at a time, drags the pole / marker
  / bed edge / crack, walks the avatar along the fence and herds the cows.
  So what students watch is EXACTLY what they'll do, and a demo can never
  drift out of date silently (DM3 replays them all every check run).
- **Pedagogy (for young learners):** two worked examples, gradual release —
  example 1 is "I do": the host thinks aloud through every step ("8 and 2
  more make 10 — so 2 empty spaces to fill"); example 2 is "you think, then
  watch": before each decision a 🤔 caption + a purple thinking bar asks the
  watcher to predict ("How many snowballs will fill the crate to 50?"), then
  the demo answers. One idea per caption (~15 words), the numbers that
  matter in **bold**, named on-screen things ("the red pole", "the fish
  bucket"), a numbered step chip ("Step 2 · Say the total") so the round's
  structure is visible, the host's own portrait + name, reading time scaled
  to the words (1.5 s + 0.34 s a word, 2.3–7.6 s), 🔊 read-aloud
  (speechSynthesis, en-AU voice when there is one; off by default, per
  device), Pause (Space) and Skip (Esc). Examples are REAL rounds from each
  challenge's own generator, picked by predicate for friendly numbers and
  no traps (`roundWhere` in demoKit.js — deterministic seeds). Every demo
  ends on "Your turn!" (Watch again / Let's go!). The jungle demos keep
  Jeff's rules: any route is a good route, and no demo route goes "through
  one" (`noOne` predicates + `commonPlan` lines two ladders up at their
  lowest common amount, never at 1); the key idea is said every time —
  "whatever you do to one vine, do to the other".
- **When it plays:** the FIRST time a student opens a challenge on a device
  (`mma-demo-seen:<key>`, per device, cleared by Start new game) the demo
  starts by itself (`installDemoAutoplay`); Skip is always there. After that
  the challenge opens on the READY CARD (ui/demo/DemoStartCard.jsx — the
  host's portrait, the challenge name, ▶ Watch how to play · 2 quick
  examples / Let's go!) — it replaced EVERY written intro: `SnowIntro` (all
  snow, magma + jungle cards) and the farm cards' own intros (crate, milk,
  weigh, trade, veggie, plank, shop). Fence / Round-Up / Order the Parts
  never had an intro and still start straight in. **▶ Demo** sits on every
  round header (SnowRoundHead — snow, magma, jungle — and all ten farm
  heads, `DemoButton`): it snapshots the store (+ the round-outcome mark),
  plays the demo, and "Back to my game" puts everything back exactly (DM5).
  While a demo plays the round header reads "Demo · Example 1 of 2"
  (`DemoRound` on the farm heads).
- **Also removed (the demo teaches them now):** in-card "how to" lines —
  Snowball Range "Drag the red pole…", Sledding Slope "Slide both sleds…",
  Factor Forge "Tap ONE ingot…", Cart Tables "Tap a column…" (the column
  count stays), Order the Parts "Tap two carrots…", the Weigh Station /
  Veggie Plot strips' "drag the marker… (← → to nudge)" (now "where is
  2.5 kg?" / "plant 1/3 wide × 1/2 long"), the vine ladder's default "Tap a
  rung (or two), then a move" (a round's own `hint` still shows), the
  `steps` / `example` props of every SnowIntro, MagmaPanels' `intro` objects
  and `JUNGLE_INTROS`. Task prompts, live counters, feedback + worked
  solutions are unchanged.
- **While a demo plays:** the student's keys + taps are held back (a
  capture-phase key listener + a full-screen blocker; synthetic events the
  demo makes pass), Esc = Skip, Space = Pause, a tap anywhere nudges the
  Skip button; the HUD, touch controls, prompts + toasts step aside
  (`body.demo-on`); XP is never banked (`roundOutcome.js` asks
  `isDemoActive()`) and the set never reaches "done" (no bests, coins or
  teacher results — DM4); the last example's celebrate card holds under the
  "Your turn!" card (`useDemo.hold` — RoundCelebrate and Crate Packing's own
  auto-next respect it); a text box that grabs focus on a phone is blurred
  (no keyboard popping up). When the hand works on the 3D stage BEHIND the
  card, the card ghosts to 14% (`body.demo-ghost-card`). The console sits in
  the corner away from the card (top-left when the card is docked at the
  bottom, bottom-left for the top-docked farm cards); on phones / iPads it's
  a full-width strip and `stageViewport.js` frames the stage around it.
- **Files.** Engine `src/game/demo/`: `demoStore.js` (overlay state, seen
  flags, read-aloud pref), `demoRunner.js` (start / finish / watch again /
  skip / pause, the helpers `say think step point tap tapTimes type drag
  until act cleanup frame`, dry mode for the checks, autoplay),
  `demoAnchors.js` + `DemoPoint.jsx` + `DemoProjector.jsx` (named invisible
  points on a stage — `<DemoPoint name="range-gap-3" …/>` or
  `ref={demoAnchor("range-pole")}` — projected through the live camera),
  `demoKit.js` (`roundWhere`, `seeded`), `registry.js` (DEMOS),
  `scripts/snowDemos.js`, `magmaDemos.js`, `farmDemos.js`, `jungleDemos.js`
  (one generic vine-ladder player for all ten jungle challenges: it plays a
  round phase by phase — build / common / call / type / smallest — from the
  round's own plan, `r.solve`, with per-challenge words). UI
  `src/ui/demo/`: `DemoOverlay.jsx` (console, hand, ring, blocker, Your
  turn!), `DemoStartCard.jsx`, `DemoButton.jsx` (+ `DemoRound`). Styles
  `src/styles/demo.css` (loaded last). Anchors added to the stages: range
  (frame, cells, gaps, pole), rink (start, target), grove (tree, box),
  meadow (both towers), sled (both sleds), colony (rows, odd one), farm
  cows / carrots / crates + piles / milk chutes + jugs / weigh beam +
  marker + goal / trade tags / veggie partition lines. The vine-ladder card
  tags its buttons (`data-li data-i data-op data-n data-call`);
  `MagmaButton` passes extra props through; `createMagmaStore` gained
  `demoStart(rounds)` (magma + jungle).
- **Checks (`src/dev/demoChecks.js`):** DM1 every challenge store has a
  demo · DM2 well-formed (host with a face in speakers.js, exactly two
  examples, two real, different rounds) · DM3 every demo PLAYS headlessly
  (dry mode: each tap runs its store action instantly) and both examples
  end on a right answer with full marks (`endsOn: "feedback"` for the
  one-answer farm challenges, `maxPoints` for the Round-Up) · DM4 no XP /
  coins · DM5 the mid-game replay restores rounds, round, score + status.
  DM3–DM5 are async: `runAsyncSystemChecks()` (the harness awaits it after
  `runSystemChecks()`).
- **Verified in a headless browser** (SwiftShader, harness
  `/home/claude/harness/demo2.mjs` + `all.sh <device> [list]`, not
  shipped): the player is walked up to each challenge first (stages only
  mount nearby, as in real play), then every one of the 40 demos played
  start to finish at 1024×640 — captions logged from INSIDE the page (a
  MutationObserver; polling misses lines when SwiftShader frames take
  1–5 s), "no target" warnings checked, screenshots mid-demo + of the Your
  turn! card, Let's go! landing on a fresh Round 1. Then a 12-challenge
  cross-section (range, sled, columns, cinder, lake, fence, order, weigh,
  veggie, swap, tape, fireflies) on iPhone 390×664 and iPad 1080×810.
- **Hardening from those runs:** waits for a 3D animation (`until`) only
  count time in which the page actually DREW frames, so a slow iPad plays
  the same demo slower instead of timing out; `type()` re-finds a box the
  card re-rendered mid-typing and never drops a digit; targets include the
  Veggie Plot's pinned answer bar (`.veggie-answer-bar`, a sibling of the
  panel) and the console moves to the top when that bar sits at the bottom;
  the Fence's walk line says "joystick" on touch / "← →" on keys
  (`useUI.touchMode`); Halve & Double's example 2 says which number to
  halve after the 🤔; the vine-ladder player waits for the store to move
  on after each phase (a slow iPad replayed a finished phase in Firefly
  Graphs and broke off). DEV-only console warnings: `[demo] no target: …`
  (a button / anchor a demo couldn't find — it falls back to the store
  action), `[demo] finished early` / `challenge closed under the demo`
  (with a stack). A demo that errors goes straight to "Your turn!".
- **Round 2 — UNMISSABLE (same day, after Jeff deployed it):** "The demo
  is way too small … the demo character in the corner can be centred on the
  screen to say that it is a demo mode, then it can morph to where it is
  now … 'Demo Mode' clearly displayed at the top centre … due to the pace,
  it is slow and feels like the screen has frozen." Now (all in
  DemoOverlay.jsx + demo.css):
  - **The OPENING:** every demo starts on a big centred title card (dimmed
    screen): a red "● DEMO MODE" ribbon, the host's portrait (waves),
    "Fern will show you how to play", the challenge name, chips "👀 Watch 2
    examples · 🤔 Think along · 🎮 Then it's your turn!", a filling bar,
    ▶ Start now (Enter) / Skip the demo (Esc). After ~2.6 s (4.2 s at
    normal speed; shorter for ▶ Demo mid-game and Watch again) it SHRINKS
    AND GLIDES into the console's corner — a FLIP from the card's box to
    the console's measured box (`Opening`; verified to land on the console
    to the pixel). The runner waits for it: `useDemo.opening` (set by
    `startDemo`, cleared by the overlay; a 9 s fallback in `play()`).
  - **The BANNER + FRAME:** "● DEMO MODE · Watch Fern show you how to play ·
    Example 1 of 2" fixed at the top centre for the whole demo (says
    "Paused" when paused), and a softly pulsing red frame round the screen.
    On phones / small windows the banner is hidden (it would sit on the
    console strip or the top-docked farm cards) and the strip's badge reads
    "DEMO MODE" instead; on computers the console sits BELOW the banner.
  - **Sized off the screen:** the console, banner, opening, interlude and
    Your turn! card are all in em off `--dz: clamp(15px, 7px + 0.95vw,
    27px)` — a 2000 px classroom display gets a ~27 px base (the old box was
    a fixed 430 px); the hand scales 1.25× → 1.8× with the width.
  - **Never looks frozen:** a TIME BAR under every caption fills over the
    line's reading time (`caption.ms`), or shimmers while the hand works
    (fire-and-forget lines); the step chip pops in; captions fade from 0.2
    (never invisible); `readingMs` ~10% brisker (2.1–7 s, 1.3 s + 0.31 s a
    word); the hand tucks away when the card button it pressed is gone
    (`tidyHand`), instead of pointing at empty space.
  - **The INTERLUDE:** between the examples a centred purple card —
    "Example 2 of 2 · 🤔 Now YOU think first! Fern will ask a question —
    work it out in your head before the hand shows you" (2.6 s,
    `useDemo.interlude`).
  - Pause now also freezes every bar (`body.demo-paused-on`).
  - `until()` also LATCHES store states via a subscription, so a state that
    comes and goes between two checks (a celebrate card auto-advancing
    during one long frame on a slow device) still counts.
- **TODO:** Jeff watches a few on a real computer + iPad (pacing — speed is
  one constant, `readingMs`; `window.__demoSpeed` speeds every demo up for
  testing); Farsi/Arabic for the demo captions (they're built from the
  round's numbers, so they need a template-level translation, not the
  dictionary); a teacher might want a "turn demos off" class setting.

## DONE (2026-10-13, evening) — FEEDBACK BATCH 2: wiped out, Enter, four-way look, next stop, HUD, challenge card, chest
Jeff's second batch (7 screenshots), in his order: (1) when Pip, Fern and
Alby are done "the notification is just a small thing in the top left" —
make the next step (Snowball Sums) unmissable; (2) the top-left level/XP
panel + the top-right buttons are first-version — match the polish;
(3) upgrade the treasure chest and make it look open once opened;
(4) interact with ENTER, not E, everywhere; (5) the training's "looking
around" step was just / then / — make them use all the arrow keys for a
bit; (6) the challenge question card is first-version; (7) the challenge-
complete screen has too much on it (and too many buttons); (8) IMPORTANT:
falling into the water looped forever (fall → pushed back → fall…). Mid-way
he changed (8): "if they fall into the water, play a 'you died' type
animation and then send them back to the starting spawn point".
**650 → 659 checks (PL1–PL9 in `src/dev/polishChecks.js`), all passing;
vite build clean.** Styles for all of it: `src/styles/polish.css` (new,
loaded after journey.css, before mobile.css).
- **(8) Falling in (`game/hazardRescue.js` + Player.jsx's hazard block).**
  The loop: the old "hot-foot" bounce was a ballistic arc to the last safe
  spot; when that spot was higher than the arc's apex the arc fell short,
  the player was snapped onto the cliff/bank slope, `slideAt` slid them
  back into the water, and the same spot was chosen again — forever.
  Now: **deep WATER = WIPED OUT** — the island's sea (`islandHazardInfo`
  says `kind: "water"`) and Snowball Sums' lake (`hazardKind: "water"`).
  It triggers when you stand in deep water OR drop more than 0.3 m below
  the surface (`waterLevelAt` hook: `islandWaterAt` / `snowWaterLevelAt`),
  so a fall off the rope bridge goes under at the surface, not on the sea
  floor. You sink (`WIPE.sinkMs`/`sinkDepth`, controls frozen), the
  `ui/effects/WipeoutOverlay.jsx` irises shut (a blue wash, then a ring
  closing — a huge-bordered shrinking circle, works everywhere) onto a
  card "Wiped out! / You fell into the deep water! (or the freezing lake)
  / Back to the start…" with bubbles + a filling bar and a "wah-wah-wahhh"
  (`sound.js` "wipeout"); while dark (`WIPE.teleportAt` 2.2 s) the player
  is teleported to the region's `spawn`; the iris opens (done at 3.3 s)
  and the region's hazard hint shows ("stay in the shallows…").
  **LAVA keeps its hop** (Magma Multiples, Ember Peak) but it's GUIDED:
  safe spots are remembered along your path every 0.6 m (grounded, not
  sliding, `isSafe`, and flagged `edge` when hazard is within 1 m); a touch
  hops (scripted arc, `planHop`/`hopPoint`, physics off) to the newest
  non-edge spot ≥ 2.2 m back — landing EXACTLY on it — and drops the spots
  nearer the lava, so a second touch goes further back; a third touch
  within 10 s goes to the spawn. The camera swings round behind you
  mid-hop and walking pauses 0.35 s on landing. (`lastSafe` / `lavaFlight`
  / `LAVA_BOUNCE_VY` are gone.)
- **(4) Enter interacts (`game/interaction.js` `isInteractKey` /
  `isTypingTarget`, App.jsx).** E still works quietly. Enter only interacts
  when nothing else owns it: not on auto-repeat or with Ctrl/Alt/⌘, not
  while typing (incl. `math-field`), not when another handler already
  used the press (`defaultPrevented` — the dialogue's Next), not from a
  focused button inside a card/dialog, not in a challenge / the map / the
  wall look / a modal / the wipe-out, not in the Achievements Wall's zone
  (its own Enter wins), and not within 0.5 s of a conversation closing (a
  quick double-press can't reopen it). Every label says Enter: the new
  prompt, the HUD hint bar, Help, the training (the talk keycap is "Enter
  ↵"), the snow tour texts — Farsi/Arabic added. **The prompt itself**
  (`ui/InteractionPrompt.jsx`) is now a navy pill with a gold rim: the
  character's portrait (or 🪙 / 🪧 / 🗺️ / 💬), the label and a gold
  "Enter ↵" keycap; clicking it does the same.
- **(5) Four-way look (`journeyTrack.fpvLook` / `fpvTours`,
  `noteFpvExit`).** In first-person, Player.jsx adds how far you look each
  way (arrows or a drag); leaving first-person counts as the step only once
  all four reach `FPV_LOOK_NEED` (0.8 rad ≈ half a second of each arrow) —
  a part-look carries over. The training prompt shows the four arrow keys
  filling up and turning green with ✓ (touch: a cross of four dials round a
  👆), saying "Look around with all four arrow keys!" → "Now press / again
  to come back." (`fpvLook` / `fpvBack` / `fpvAgain` phases).
- **(1) NEXT STOP (`ui/journey/NextStopBanner.jsx`).** While a world is open
  but unvisited (the journey's `travel` goal) a big banner in the world's
  colour sits top-centre (phones: under the top row): "NEXT STOP · ❄️
  Snowball Sums is open! · Go through the igloo gate — Igloo Hollow, under
  Frosty Peak." with a live arrow + distance (off the island it points to
  the gate home first). The first time it shows on the island it drops the
  waypoint (the golden beam) on the gate; click it to point the way again.
  The gate's sign shouts "NEW! ✦ Snowball Sums 👉 Step inside" from 95 m
  (`freshPortal`, a `fresh` prop on every portal style). The small journey
  tracker steps aside meanwhile (the celebration card is unchanged).
- **(2) The player card + top bar (HUD.jsx).** Top-left: navy glass with a
  gold rim — a LEVEL MEDALLION whose gold ring fills with your XP, your
  name, a gold XP bar, a coin purse (phones: one slim pill + the journey
  chip). Top-right: one navy bar of icon-over-label tiles (Map ᴍ, Quests ǫ,
  Results, Help | Sign in, Options) with shortcut keycaps; phones: round
  navy buttons. The options / ☰ menu, the hint bar along the bottom and the
  admin chip are restyled to match. Both sit above the world's name badges
  (z 27).
- **(6) The challenge card (MathsEncounter's answering view, `.qcard`).**
  A header strip in the host's colour with their PORTRAIT (from the mission
  title "Pip's Number Warm-up", else whoever you just talked to —
  `playerState.lastHost`, set in triggerInteraction; else 🎯), the topic +
  title; result pips (✓ green / amber / gold now; a bar for long
  missions), "Question 3 / 8", difficulty stars + XP; the question big in a
  white box; a big centred answer box (green / amber when marked); feedback
  as a card with an icon; Leave + one main button (Check → Next ▸ / Finish,
  with an Enter keycap). Leaving asks INSIDE the card ("Leave this
  challenge? … Keep going / Leave"; Esc toggles it) — no more
  `window.confirm`, and the plain Leave link now asks too.
- **(7) The finish screen (`encounters/CompletionScreen.jsx`, `.fincard`).**
  A medal (🏆 90%+, ⭐ pass, 💪 not yet) with rays + confetti on a pass,
  "Challenge complete!" / "Nearly there!", a score ring + "7 / 8 correct" +
  the praise band, XP + coin chips that count up (a finished mission's
  bonus folded in), a level-up pill, a badge/teacher-mission box only when
  there's a badge or it was a teacher task, ONE short save line
  (`cloudSaveShort`), and ONE button — Continue (or Try again + Not now).
  Removed: quest progress, "Show teacher / Copy result", "View Results",
  "Back to Mission Board", the long saved-where sentences. Enter = the main
  button after 0.7 s (the press that finished can't skip it), Esc closes.
- **(3) The treasure chest (`game/TreasureChest.jsx`, `game/chestStore.js`).**
  A planked chest with iron straps, brass corners, feet, a ROUNDED lid with
  straps and a brass lock plate + keyhole (a glint winks on it while shut).
  Open chests live in `useChests` (reactive — the four once-per-visit
  module flags in interaction.js are gone): the lid springs open on its
  hinge, a heap of coins + two gems glow inside under a warm light, sparkles
  drift up, and the badge says "🪙 Opened". Every chest (island, farm,
  snow, school) uses it.
- **Verified (headless, desktop / phone / iPad):** the wipe-out (off the
  rope bridge → under at the surface → card → spawn + hint), the Magma lava
  hop (one touch → 2.8 m back on the path, idle, no repeat), the four-way
  look keycaps + step completion, the Enter prompt by Mills/Pip, the next-
  stop banner + waypoint, the new HUD + menu, the challenge card (right,
  wrong, leave?), the finish screen (pass + not yet), the chest shut/open.

## DONE (2026-10-13, afternoon) — FEEDBACK BATCH: dialogue box, big training, no skipping, new game, admin mode
Jeff's feedback after playing the live journey + cloud progress build:
(1) remove the trophy stand in the middle area — the Achievements Wall does
it now; (2) upgrade the look, feel and contents of the dialogue boxes (still
the first-version format); (3) the training "wasn't overly clear … tucked
away in the corner" — make it prominent and highlight the keys, the way
games teach even very young players; (4) "Start new game" on the main menu
(to test); (5) a small admin option on the main screen, password
"BenjiCharlie", to test future worlds without doing the challenges; then
(6) remove "skip tutorial" — "knowing my students they will skip it". Late
on he said to skip (4) + (5) "for now" — both were already built and
passed a desktop run-through, so they went into the build; once that was
live he asked for them again, and they got their phone / iPad pass (the
admin panel was compacted so its buttons fit a phone — see Verified). **644 → 650 checks (UX1–UX6 in `src/dev/uxChecks.js`),
all passing; vite build clean.** Staged for deploy.
- **(1) Plaza Trophy Stand removed:** the `trophy-stand` interactable,
  `TrophyPiece` (IslandBuildings), its footprint/collider, the zone npcId,
  the interaction intercept and the map pin's "Trophy Stand" wording.
  `TROPHY_STAND_POS` is gone from islandLayout (comment left). The
  `trophy-board` encounter + `ui/TrophyRoom.jsx` are kept (nothing in the
  world opens them now). Checks that listed it updated (UX1 guards it).
- **(2) The dialogue box (`ui/dialogue/DialogueBox.jsx`, styles at the end
  of journey.css):** every conversation — `DialogueEncounter` (scripted)
  and `DynamicDialogue` (Mills / friends / teachers / chests) — now docks
  along the BOTTOM (`.modal-overlay.dlg-overlay`, a soft gradient instead
  of the dark centred card) so the character stays in view: a round
  PORTRAIT ringed in the speaker's colour, a name plate with their role
  ("Your guide", "Times tables", "Teacher"…), the line easing in with the
  key words in bold (worlds, friends, medals, trophies, numbers —
  `emphasisParts` in `ui/dialogue/speakers.js`; English only so a
  translated line still matches its translation), dots for progress,
  ‹ Back, Skip ›› (jumps to the LAST line, where any choice is), a bouncing
  ▸ Next with an Enter keycap; click / tap anywhere on the box, Enter,
  Space or → to go on, ← back, Esc closes. Phones: the portrait sits on the
  box's corner; sideways phones get a short box. **Portraits:**
  `public/portraits/*.webp` (17, 192 px, 112 KB total) rendered head-and-
  shoulders from each character's own glb in the headless harness
  (`/home/claude/snap/portraits.html` + `tools/portraits.mjs` — not
  shipped; re-render if a model changes). `speakerInfo(name)` maps speaker
  names → portrait / colour / role; speakers without a model (snow
  placeholder hosts, chests, the map, Mrs. Kellahan — kellahan.glb is
  missing) get an emoji.
- **(3) The training prompt (`ui/journey/TrainingPrompt.jsx`):** while the
  Harbour Green training runs ONE big panel owns the screen (bottom-centre
  on keyboard computers; under the top row on touch / small screens): step
  pips + "3 / 8", a big icon + title, a PICTURE of what to press — real
  keycaps (W A S D + arrows, Z / X, Shift + W, Space, /, E, Enter, M) that
  light up green the instant they're pressed, or on touch a drawing of the
  control plus a pulsing ring + pointing hand ON the real joystick / Jump /
  👁️ / Talk / 🗺️ button (`Spotlight` measures the element) and a dashed
  "drag here" zone for looking — a fill bar (or 3 jump circles), then a big
  green ✓ + a cheer ("Wow, that's fast!", `done` in training.js) and "Next:
  …" for 1.5 s. It changes as you go (`TRAINING_PROMPTS`): in first person
  → "press / again"; next to Mills → "Press E to talk to Mills!" (gold);
  at the wall → "Press Enter…"; otherwise its own live ARROW + metres to
  the place. Meanwhile `body.training-on` hides the journey tracker, hint
  bar, waypoint chip, guidance line + the old touch coach (and the arrival
  toast for the coach's own waypoints); "Press E" / wall prompts sit above
  it (`--tp-h`). The old corner `CoachStep` now only runs world tours.
- **(6) No skipping:** the "Skip training" button + the welcome card's
  "Skip — I know how to play" are gone (`skipTraining` removed); training
  is needed until `trainingDone` — an old save's `trainingSkipped` no
  longer counts (journey.js `trainingActive`, `currentCoach`, TouchControls,
  JourneyPanel). Returning players' welcome card says everyone does a quick
  training lap. Safety valve: "Stuck? Skip this step" after a full minute
  on one step (`TRAINING_STUCK_AFTER_MS` 60 s). World tours keep their
  "End tour" / "I'll explore".
- **(4) Start new game** (title menu, for anyone with a save): a confirm
  card, then sign out (flushing first, so a signed-in student's cloud save
  is untouched), clear this device's progress, results, every world's
  bests / visits / farm markers, the progress owner + the touch-coach
  count, and reload clean (dropping any `?code=`) straight onto the
  character card (`mma-new-game` sessionStorage flag, read once at module
  load). Settings + admin mode are kept.
- **(5) Admin mode** (`data/adminMode.js`, `game/adminStore.js`,
  `ui/admin/AdminPanel.jsx`): a small "🔒 Admin" link in the title screen's
  footer → password card (stored only as its SHA-256 — a convenience lock,
  not security). On: `localStorage mma-admin-mode` = "1" (never synced);
  `journeySnapshot` adds `admin`, and `journeyState` draws every world open
  (`adminOpen` marks the ones only admin opened) while the GOAL is still
  worked out from the real save; `uncelebrated` + first-run seeding ignore
  admin-opened gates, so nothing is celebrated or written. Every lock,
  collider, sign, map pin and wall board follows automatically. A 🛠️ Admin
  chip on the HUD (☰ menu on phones) opens a panel: jump to any world
  (`setRegion`), finish the training (no reward), turn admin off. The
  title footer shows "🛠️ Admin on".
- **Verified:** UX1–UX6 headless; screenshots at 960×560, iPhone 390×664
  and iPad 1080×810 of the welcome card (no skip), the walk step with W
  held (lit), Meet Mills far (arrow) / near (gold "Press E", the raised
  Press-E chip), the jump step's spotlight on the Jump button, the
  dialogue box with Mills' portrait; a desktop title run: menu → Start new
  game → wrong password → right password → new game reload → character
  card → welcome → 🛠️ panel → all five gates open (flagged admin) → jump
  to Magma Multiples (its intro card, no celebration).
- **Phone / iPad pass of (4) + (5) (same afternoon):** the title flow
  (menu → Start new game confirm → wrong / right admin password → "🛠️
  Admin on" → new game reload → character card → welcome) at iPhone
  390×664 and iPad 1080×810; the in-game panel from the ☰ menu (phone) and
  the HUD chip (iPad), at 390×664, 844×390 and 1080×810: every gate open,
  Finish the training (no XP), jump to Fraction Farm (its intro, nothing
  celebrated). Fix: on a phone the panel's "Turn admin mode off" sat below
  the fold — the panel now compacts on small screens and its buttons are
  pinned to the bottom (`.admin-actions` sticky).
- **TODO:** a live look
  at the training prompt on a real iPad (the spotlight ring over the
  joystick while the thumb is down); Farsi/Arabic native check of the new
  lines.

## DONE (2026-10-13) — CLOUD PROGRESS: sign in anywhere, carry on
Jeff: "I want student progress to save to the cloud, so that with each sign
in, it picks up where they left off? Or will this be expensive on the
firebase side?" (He's on the Blaze plan.) Cost: one small doc per student —
1 read per sign-in, ~1–2 writes a minute while playing — well inside
Firestore's free daily quota (50k reads / 20k writes) for a class or three,
and cents a month beyond it. **635 → 644 checks (CP1–CP9 in
`src/dev/cloudProgressChecks.js`), all passing; vite build clean.** Staged
for deploy; **live only once the rule below is in the Firebase console.**
- **What travels** (`src/cloud/progressMerge.js`, pure): the progress store's
  xp, coins, completedEncounters / Quests / Missions (warm-ups, Playground
  keys, teacher tasks), earnedBadges, skillProfiles (adaptive levels), the
  story flags, seenUnlocks and the journey beats (`PROGRESS_FIELDS`) + every
  localStorage key matching `SYNCED_KEY`: all four worlds' `-best`s,
  `mma-visited:*`, `mma-farm-task-done:*` and the `mma-farm-synced:*`
  high-water marks (so a new device doesn't re-send every farm best as a new
  achievement). NOT: the profile/avatar (the avatar already travels via
  `setStudentAvatar`), the active mission, settings, journey `guideTo` (a
  one-off hint for this device), the results history (local only; ~200 full
  attempt records is too big — the teacher has them in `achievements`).
- **The merge** (`mergeProgress`): max of xp / coins / bests, union of lists
  (badges by id, earliest earnedAt), OR of one-way flags, the skill profile
  with more attempts, journey step / introStep max + lists union. Order-free
  and idempotent (CP2). `cleanPayload` sanitises a cloud doc before it's
  applied (only `SYNCED_KEY` keys, real numbers, known fields — CP3).
- **The doc** `adventureProgress/{studentCode}` = { v, studentCode,
  teacherCode, className, updatedAt (server), updatedAtClient, progress,
  bests, flags } (`progressDoc`; JSON round-trip strips `undefined`). A full
  save is ~25 KB (CP5) — the limit is 1 MiB (`MAX_DOC_BYTES` 900 KB guard).
- **Sign-in** (`src/cloud/progressSync.js`, hooked into
  `cloudSession.registerWithCode` after the avatar, waits ≤ 7 s
  `PROGRESS_WAIT_MS`, then finishes in the background): `beginLoad` (shared
  device switch — see below) → `readProgressDoc` → none? rebuild from the
  student's own `achievements` (`backfillFromAchievements`: passed (≥ 60%)
  levelKeys → completedMissions; farm records — by `farm-<id>` levelKey or
  "Fraction Farm: <name>" title for teacher tasks — → farm bests + task-done
  markers) → `finishLoad` (merge with the device, put in place) → save the
  merged copy back if the cloud lacks anything. The farm back-fill
  (`syncLocalFarmBests`) now runs AFTER the load.
- **Autosave** (`startProgressAutosave()` from App, next to startJourney):
  every 2 s `autosaveDue` compares (merge(cloud, device)) with what the
  cloud has — `changeKind` "major" (missions, badges, journey, story flags,
  bests, markers) saves after `MAJOR_GAP_MS` 8 s, "minor" (xp, coins, skill
  profiles) after `MINOR_GAP_MS` 30 s; pagehide / tab hidden flushes. A
  write that times out (15 s) or fails → status "offline", tries again
  after the gap; a load that fails retries at 20 s / 60 s / 3 min.
- **The cloud never goes backwards:** every write is mergeProgress(what the
  cloud has, this device) — a reset device, an old tab or a bug can only add
  (CP6). (To really wipe a student's cloud save, delete the doc in the
  console — clients can't delete.)
- **Shared devices:** `mma-progress-owner` = whose save this device holds.
  Same student / none → merge. ANOTHER student → their save (+ their last 40
  results) is put aside on the device (`mma-local-save:<code>`,
  `mma-local-results:<code>`) and this student starts from their own stash +
  cloud copy — done BEFORE the cloud read, so even offline two students
  never share a save (and nothing is saved until the cloud answers) (CP7).
  Switching student: `registerWithCode` flushes the previous student first
  (still signed in as them); `clearSession` flushes then signs out (an
  `_authGen` guard stops a slow sign-out signing out the NEXT student);
  `skipDemo` signs out first. First rollout: a device with no owner adopts
  its existing save into the first student who signs in on it.
- **UI:** the ☁ chip has a status dot (`ui/cloud/ProgressSyncDot.jsx`:
  green saved · pulsing blue saving/loading · amber offline · grey "rule not
  in place"); the sign-in panel, when signed in, shows just the status line
  (`ProgressSyncLine.jsx`) + a **Sign out** button (new — there was no
  student sign-out before). Title-screen reset: signs out first (so only
  the device is cleared; the cloud save comes back next sign-in — a note
  says so) and forgets the owner. Farsi + Arabic for the new lines.
- **Rule** (both `firestore.phase3d.claims.rules` and
  `firestoreRulesDraft.js` `PHASE3D_CLAIMS_RULES`, CP9): student reads /
  creates / updates ONLY their own doc (`myStudent() == studentCode`, the
  doc's studentCode + teacherCode must match the claims, shape pinned with
  `hasOnly`, maps typed); a teacher reads their class's; no delete. Pasted
  into the console by hand, before the default-deny block. Without it,
  reads are denied → status "denied", the game carries on locally.
- **Firebase client:** `getDoc` added to the lazy SDK handles;
  `readProgressDoc`, `writeProgressDoc`, `readMyAchievements`;
  `COLLECTIONS.adventureProgress`. Stores: `useProgress.applyCloudProgress(
  progress, {replace})` (keeps the profile; replace resets the rest; keeps
  this device's guideTo on a merge), `useResults.replaceResults(list)`.
- **Verified:** CP1–CP9 headless (the real store + localStorage through
  `beginLoad`/`finishLoad`/`prepareSave`/`confirmSaved`/`autosaveDue`); the
  async glue driven with a fake Firestore (`__setProgressApi`): first
  sign-in rebuilds from achievements and writes once · a new device picks it
  all up with no extra write · denied → "denied", no retry · a hanging
  cloud times out → "offline" + retry · a denied write stops saving. The
  panel + chip screenshotted at 960×560 and iPhone 390×664.
- **TODO:** paste the rule, then a real two-device test (sign in on a
  computer, play, sign in on an iPad). Teacher-side: the doc could feed a
  "where is each student on the journey" view in the Teacher Platform later.

## DONE (2026-10-13) — THE JOURNEY: worlds open in order, Harbour Green training, world tours
Jeff's brief: the whole map was open with no progression. He wanted a
first-visit TRAINING (controls, first-person view, the Achievements Wall),
then Pip / Fern / Alby's easy warm-ups to open the first portal, the portals
in increasing difficulty, a Snowball Sums intro to the trophy stand + the
map, and "7 trophies at bronze" to open each next portal. Jeff's answers to
the design questions: **Fraction Farm goes after the volcano**; **7 of 10 at
bronze or better**; **no teacher override** (a task in a locked world
waits); **keep what they've reached** for old saves. **624 → 635 checks
(JY1–JY11 in `src/dev/journeyChecks.js`), all passing; vite build clean.**
NOT yet deployed.
- **The path (`src/data/journey.js`, pure):** training → the three island
  warm-ups (any order; `warmup-pip/fern/alby`, or a passed teacher task set
  on that friend) open the IGLOO → ❄️ Snowball Sums → 🌋 Magma Multiples →
  🌾 Fraction Farm → 🌿 Emerald Jungle → 🏫 the Playground; each world's 7th
  bronze-or-better trophy (`TROPHIES_TO_OPEN`) opens the next gate. The
  Lodge is inside the snow. Which gates are open is always DERIVED
  (`journeyState`) from completedMissions + the local trophy bests — never
  stored. KEEP WHAT THEY'VE REACHED: any best > 0 in a world (or any
  Playground key) keeps that world AND every world before it open
  (`kept`). `portalLock(js, portalId)` → the hint text + "4 / 7 ❄️
  trophies" note; `millsJourneyLines` → Mills on Harbour Green follows the
  journey. The wall/map/HUD all read the same state.
- **Saved beats only** (progress store `journey`, `DEFAULT_JOURNEY`):
  training step / started / done / skipped, world intros seen + in
  progress, gates celebrated, `seeded`, `guideTo`. `updateJourney` /
  `journeyAdd`; loadProgress merges the defaults. First run on any save
  (`seeded`) marks the gates already open as celebrated — no fanfare for an
  old save.
- **Runtime (`src/game/journeyStore.js`):** `useJourney` (js, `lockSig`,
  `celebrate`, the coach baseline/meter/flash) refreshed on progress
  changes, region changes and every 1.5 s (bests live in localStorage);
  `journeyTrack` = non-reactive counters the coach watches (walked / ran /
  looked / jumps from Player.jsx, millsTalks from interaction.js, fpvExits /
  wallCloses / waypoints (student-set only — the coach's own carry
  `auto`) / trophyCloses / challengeStarts from store subscriptions);
  `currentCoach()`; `guideToGoal()` (the 📍 button: next friend → the open
  gate → the first un-medalled challenge, via the gate home + `guideTo`
  when off the island); `lockedPortalColliders()`. `startJourney()` runs
  once from App.
- **Training (`src/data/training.js`):** Walk 8 m → Look (Z/X or drag,
  2.4 rad) → Run 14 m (Shift / joystick rim) → Jump ×3 → First-person view
  (/ or the new 👁️ touch button, in and back out) → Meet Mills (E / tap) →
  the Achievements Wall (look + step back; a coach bubble explains the
  boards + padlocks) → Your map (M → click Pip; Pip's pin pulses + a map
  banner). Each step ticks itself off on the real counter; "Skip this step"
  appears after 25 s; "Skip training" any time; the Quest Log can replay
  it. New saves get a welcome card (Start training / Skip — I know how to
  play); returning players get "New: the island journey" once. Finale card:
  +20 XP +10 coins, the three friends + where they are, a waypoint to the
  next one. Replaces OnboardingWelcome (kept for reference) and hides the
  old touch coach while it runs.
- **World tours:** Snowball Sums' first visit = welcome card (Show me
  around / I'll explore) → the trophy stand (auto waypoint; the grid now
  has a "How trophies work" + "7 opens Magma Multiples" strip) → the map
  (pin 1 pulses) → the first challenge. Magma / Farm / Jungle / Playground
  get one welcome card each. Mills' world welcomes say what 7 trophies open.
- **Gates:** a locked island gate is SOLID (a hinted collider just wider
  than its trigger; the travel loop also refuses) and drawn shut — every
  style (igloo / haybale / volcano arch / mossy arch / school ring) swaps
  its swirl for `SealedDoor` (dark disc + wooden gate + brass padlock); the
  sign reads "🔒 Magma Multiples · 4 / 7 ❄️ trophies". Walking up says what
  opens it (BlockedGatePrompt).
- **"Gate open!"** (`ui/journey/JourneyCelebration.jsx`): confetti card
  when a gate opens, waits until the challenge / conversation that earned
  it has closed; 📍 Show me the way (island → the gate; elsewhere → the
  gate home, then the new gate on arrival) / Later.
- **HUD:** `JourneyTracker` under the stats on computers/tablets (warm-up
  faces with ✓, the "is open — go through the igloo gate" glow, or "4 / 7"
  + what it opens; 📍 guides; the card opens the Quest Log), `JourneyMini`
  in the phone stats pill; the coach card sits under the stats (computers)
  or under the top row (phones); `FpvChip` while first-person is on.
  Quest Log: "🧭 Your journey" (`JourneyPanel`) replaces the old main quest.
- **Everywhere else:** the Achievements Wall reads in journey order
  (island, snow, magma, farm, jungle, Playground) with padlocked boards
  saying what opens them; its island board shows the warm-ups (60% pass,
  best try) instead of the old Stage 4 topic bests; island map gates show
  🔒 + the note; Pip/Fern/Alby's badges say Warm-up / Warm-up passed and
  the floating marker follows the journey (Mills during "meet Mills", then
  the next friend); a teacher task in a locked world shows 🔒 + what opens
  it on its compass (no override). Title tips + How to play updated.
  Farsi + Arabic for every fixed journey string (JY7 checks the coach's).
- **First-person view on touch:** the 👁️ button toggles it; while on, a
  drag turns (x) and tilts (y) the view (`touchInput.pitchDelta`,
  `touchCaps.look`).
- **Dev:** `window.__mma` now also has useProgress + useJourney;
  `window.__journey` = { useJourney, journeyTrack, currentCoach }.
- **Layout touches that came with it:** the top-centre waypoint / teacher-task
  chips now tuck in under the HUD buttons on the right on computers and
  tablets (they sat on the button row below ~1600 px wide); the stack sits
  over world name badges (z 26); the phone stats pill's XP bar is a little
  narrower to fit the journey chip. Ending a tour / skipping the training
  clears the waypoint the coach set. The training's Mills + wall steps set a
  waypoint to them if none is set. Title-screen reset now also clears the
  Emerald Jungle's bests (any best keeps a world open now).
- **Verified:** JY1–JY11 headless; real keyboard play in headless Chromium
  through every training step (walk / Z look / Shift run / Space jumps / the
  / view / E on Mills / Enter on the wall / M + click Pip) and the finale;
  a warm-up passed through the real store path (activate → answers →
  finalize) → the igloo celebration → walking into the open igloo → the
  snow tour (stand → grid strip → map pin 1 → first challenge) → 7 bronze
  bests → the Magma celebration in the snow → "show me the way home" →
  island arrival with a waypoint to the volcano arch → the Quest Log journey
  → the wall boards. Screenshots at 960×560, 800×470, iPhone portrait
  390×664 and iPad landscape 1080×810 (touch: 👁️, joystick, phone chip).
- **Not done / to watch:** progress was per-device here — now SUPERSEDED
  for signed-in students by "CLOUD PROGRESS" (same day). The Farsi/Arabic want a
  native speaker's check. A live run-through on an iPad + a phone (the 👁️
  drag feel, the coach card over the joystick zone on a short landscape
  phone).

## DONE (2026-10-11) — PHONE + iPad: TOUCH CONTROLS, SMALL-SCREEN LAYOUT, EVERY CHALLENGE
Jeff: "This game works great on a computer, but not so much on a phone/ipad.
From what I can tell, you can't run, or interact (talk) with characters. Can
you do a full audit of the whole game and make it small screen and ipad
friendly … This includes the challenges." He also made it a STANDING RULE:
every future challenge/update includes iPhone / iPad / small-screen
compatibility (top of this file + the checklist under Rules of thumb).
**619 → 624 checks (new `runTouchControlChecks` in `src/dev/touchChecks.js`:
TC1–TC5), all passing; vite build clean.** Driven in a headless phone/iPad
emulation (Playwright, real touch events) at 390×664, 750×342, 810×1080 and
1080×810 — every challenge in every world screenshotted. NOT yet deployed.
- **What was wrong (the audit):** no way to RUN on touch (Shift only); talking
  needed a tap EXACTLY on a small character, then a walk, then a confirm card
  — walk up by tapping the ground and nothing offered to talk; the old
  ⟲ ⟳ buttons were the only camera control; tap-to-move fired on finger-DOWN
  so any drag walked you off; the HUD buttons overlapped the stats on a phone;
  keyboard-only text everywhere ("WASD…", "(Enter)", "press M", "click");
  `100vh` put the bottom of the game under Safari's toolbar; the character
  card's Set off! was cut off on an iPhone; challenge cameras framed for
  16:9 left the stage tiny / under the card on a phone; in-world labels
  (CSS px) dwarfed the 3D scene and piled up; several challenges were
  3D-tap-only on targets a few pixels wide; the Farm Shop's negative %
  couldn't be typed on an iPhone decimal keypad (no minus key); the loading
  curtain swallowed taps for 0.9 s; the map viewer crashed on touch
  (`touch` used out of scope — found by the harness, fixed).
- **Controls (`ui/TouchControls.jsx`, `game/touchGesture.js`):** LEFT THUMB =
  a floating JOYSTICK (thumb down anywhere in the lower-left, push; analogue
  pace; push to the rim = RUN, ring turns orange); a dashed ghost shows where
  it lives. RIGHT THUMB = DRAG anywhere to swing the camera
  (`touchInput.yawDelta`, 4.2 rad per screen width). TAP the ground = walk
  there (a trip > 12 m RUNS); TAP a character OR its name badge = walk over
  and the conversation opens on arrival (already close → opens at once).
  A big blue TALK / OPEN / READ button (the touch E) appears whenever you
  stand by anything interactable (`ui/touchActionLabel.js` words + icon);
  Jump stays bottom-right. `touchGesture.js` decides tap vs drag: world tap
  handlers (every terrain, the ground catcher, every character) now QUEUE
  their action (`queueTap`) and it runs only if that finger lifts without
  moving / being claimed by the joystick or a camera drag. The Player reads
  `touchInput.moveX/moveY/run` (camera-relative, `JOY_DEAD` 0.12,
  `joyPace`), publishes `playerState.touchCaps` {walk, walkAxis "x" in the
  Fence Challenge, orbit, jump} so the joystick/Jump hide whenever a
  challenge parks you. First-time coach card (3 sessions). The old
  "Interact with X?" card (`InteractConfirm.jsx`) is no longer rendered —
  kept for reference. iOS pinch-zoom of the page is blocked (gesturestart);
  the map's own pinch still works.
- **Touch detection (`uiStore.detectTouch`):** coarse primary pointer (phones,
  iPads) OR no-hover + touch points — no longer bare `ontouchstart`, which
  switched touch controls on for every touchscreen laptop/Chromebook. Their
  graphics still default LOW (`hasTouchScreen`). The ⚙/☰ toggle overrides.
- **Challenge cameras on small screens (`game/stageViewport.js` + Player.jsx
  `applyStageFraming`):** on touch devices / small windows a tracker measures
  the docked card (and the HUD row) 5×/s and keeps the largest FREE rectangle;
  the locked camera then uses an off-axis projection (`setViewOffset`) to
  centre the stage in that rectangle and fits it to its size. A free area
  narrower than 4:3 keeps the VERIFIED 4:3 camera position (nothing new can
  stand in the sight line) and widens the fov instead (≈93° on an upright
  phone). The snow/magma "dock lift" is cancelled there (the offset does that
  job). Desktop (no touch, window ≥ 760 × 560) is untouched. Works for all
  40 challenges (farm, snow, magma, jungle) with no per-challenge code.
- **Layout (`styles/mobile.css`, loaded last; sections 1–6):** `100dvh` +
  `env(safe-area-inset-*)` everywhere (notch, home bar, PWA); no text
  selection / callouts / tap flash on touch; inputs ≥ 16 px (no iOS zoom);
  every button in a card ≥ 44 px on touch. **HUD:** phones get ONE slim row —
  stats pill + 🗺️ Map + ☰ menu (Quests / Results / Help / Sign in + the
  options) via `useMediaQuery(COMPACT_QUERY)`; a 🗺️ Map button for everyone
  (M still works); keyboard hint bar hidden on touch; the stats pill steps
  aside during a challenge on a phone (`body.challenge-on`). **Cards:** phone
  upright → full width (snow/magma/jungle drawn at zoom 0.8, ≤ 54 dvh, farm
  cards under the HUD row); phone sideways → docked down the RIGHT side
  (zoom 0.72) so the stage fills the left; every card scrolls inside itself
  with its last button row pinned. **In-world labels** scale with the screen
  (`--label-zoom` 0.7–0.86 on drei <Html> wrappers). **Title:** card height in
  dvh, Set off! sticky at the card bottom, compact landscape layout,
  touch-worded tips. **Modals / quest log / results / trophies / map:** dvh
  heights, 44 px closes, full-screen map with the list beside it (sideways)
  or below (upright); the maths keypad sits BESIDE the question when the
  phone is sideways. Overlays hide the on-screen controls. Phone held
  upright during a challenge → a small "turn your phone sideways" pill.
- **Touch extras in the challenges (same choices, bigger targets — the 3D
  ones are a few px on a phone):** Order the Parts (carrot chips to swap),
  Crate Packing (group-size chips), Milk Splitter (STOPS / REPEATS + the
  notation jugs), Trading Post (the seller's line + both stalls' tags),
  Round-Up (🐄 Pen a cow / ↩ Let one out), Weigh Station (◀ ▶ nudge),
  Veggie Plot (wide / long nudges), Snowball Range (◀ ▶ pole), Farm Shop
  (± sign button for a loss). Everything else already had card buttons.
- **Words:** `ui/keyHints.js` — `kh()` drops "(Enter)/(Esc)" from 47 button
  labels on touch; `touchWords()` turns story lines' "click" → "tap",
  "press M" → "tap 🗺️", "press Enter in front of it" → "tap Look" (English
  only, so translations keep their match). How to play, the title tips, the
  options text, the map footer/tooltip and the map board's painted line are
  touch-aware. Farsi + Arabic for the new control words.
- **Dev:** `window.__mma` (DEV only — App.jsx) exposes the stores,
  `triggerInteraction`, `INTERACTABLES` and `requestTeleport` for the
  harness. Harness (not shipped, /home/claude/harness): `lib.mjs` (device
  presets, CDP touch drags), `ctl.mjs` (joystick walk/run, camera drag, Talk
  button), `ch.mjs <device> <regex>` (every challenge's intro + first round),
  `modals.mjs`, `title.mjs`, `wall.mjs`, `checks.mjs` (headless system
  checks), `queue.sh`, a snapshot dev server on :5174 so screenshots run
  while editing.
- **TODO (needs a real device):** a live look on an iPhone + a school iPad —
  joystick feel / RUN threshold (`RUN_AT` 0.9), camera-drag speed
  (`YAW_PER_SCREEN`), the fov-widened portrait framing, label zoom, Safari
  toolbar + notch, frame rate on Low; MathLive's own virtual keyboard on a
  phone sideways; then deploy.

## DONE (2026-10-10, evening) — EMERALD JUNGLE: ALL TEN CHALLENGES + REWARD ACCURACY, NOT SPEED
Jeff's brief after playing the pilot: build the other eight proportional
challenges ("take your time … make the best pedagogical decisions"), and
change the scoring everywhere in the jungle: **"develop proportional
thinking, not necessarily to get the answer the fastest … the person that
does it in 2 would receive the same XP as the person that does it in 4 so
long as the person that did it in 4 made no mistakes. The teacher can
explain the unitary method later but not here."** The Sunny Market slip
card ("4 new rungs — it can be done in 2", "The quick way") was his
example. **594 → 619 checks (jungleChallengeChecks.js rewritten: JCF1–JCF6
+ three per challenge × 10), all passing; vite build clean.** NOT yet
deployed. Design + per-challenge detail: `docs/emerald-jungle-challenges-
plan.md` (= project doc `claude/emerald-jungle-challenges-plan.md`).
- **The accuracy rule (`data/jungle/vineLadder.js`):** `ROUND_POINTS` 25,
  `MISTAKE_COST` 4, `ROUND_FLOOR` 9 → `accuracyPoints(mistakes)`; a wrong
  FINAL call keeps `partialPoints(m, 10)`; a wrong FIRST call (Temple
  works/breaks, Fireflies story match — `partial: 0`) keeps 0. Refusals
  (part fruit/cent, off the vine, duplicate rung) are NOT mistakes.
  `MAX_NEW_RUNGS` 14 per ladder so long routes are never cut off. The
  efficiency bands, `reachPoints`, the "can be done in N" slip text and the
  "quick way" label are GONE: the slip card says "What slipped: …" (first
  three slips) and the feedback card "here's one way to see it:"
  (`JunglePanels.jsx`; `RoundCelebrate` gained `workingLabel`,
  `MagmaPanelShell` `slipWorking`/`feedbackLead`/`feedbackZero`). No intro,
  hint or encounter line pushes "go through one" (intros' examples were
  rewritten; Mr. Pearce's line too). **JCF6** proves it in all ten: a round
  with an extra correct DETOUR still earns 25, one wrong number earns 21.
- **One ladder engine for all ten.** `data/jungle/roundKit.js`
  (`planRound` = a worked route per phase for the "one way to see it"
  working + the checks — never for scoring; `driveFor`, `solveLines`,
  `goalChip`); `game/jungle/ladderStore.js` rewritten around PHASES:
  `build` (goals `{li, target}`), `common` (two ladders to the same amount,
  `planAt`), `call` (options/correct/`final`, optional `ladders` to explore
  first), `type` (vine/answer, `unlock: "across"`, `hideLadder`),
  `smallest`; per-phase `drive`/`say`/`ask`/`hint`/`leg`. Layouts:
  `single` · `shared` (three vines sharing the middle one) · `chain`
  (Barrels S3, Pathfinder legs) · `graph`. Already-hung goals auto-complete.
  Shared units in `jungleUnits.js` (`num(unit, dp)` vines: s, min, h, m, km,
  cm, mm, L, mL, cups, tbsp, tsp, kg, g, $, beats, drums, leaves, rain…).
  Card: `ui/jungle/LadderPlay.jsx` (strips, moves, picker, partner/type box,
  call row, 🔍 explore toggle, leg chips, Undo / ✂ Remove);
  `jungleIntros.jsx` (two steps + one example each). 3D: `LadderSet.jsx`
  (`useLadderRound`, all layouts) over the shared `VineLadder.jsx`.
- **The eight new challenges** (logic `data/jungle/<key>Challenge.js`, store
  `game/jungle/stores/<key>Store.js`, stage `game/jungle/stages/<Key>Stage
  .jsx`): **Lagoon Race** (s ↔ m; racers swim lanes in front; S3/S4 "who's
  faster" on a shared seconds/metres vine with the bigger-number trap; S5
  kayak km ↔ h) · **Tall Tree Tape** (a VERTICAL tape under the Great Tree;
  spot the across number first — then ↔ Across or keep going along; paces
  along-only; three-edged m|cm|mm tapes; backwards rounds; metric only) ·
  **Mushroom Potions** (a real pigment mix colours the brew, plus a vial +
  meter; same potion? / which is bluer? / part:part:whole cauldron / three
  ingredients) · **Waterfall Barrels** (s ↔ L; fill + overflow; per minute
  then per hour as two chained ladders; two pipes; heartbeats, drums, ants,
  rain) · **Treasure Map** (map cm on parchment ↔ real m = the trail; the
  explorer digs where you say; 1 : N scales typed first with the ladder
  HIDDEN) · **Firefly Graphs** (the ladder stood up as a distance–time
  graph; steeper = faster; match the story with explorable lines; speed in
  one hour) · **Temple of Truth** (works/breaks + the reason: fee, same
  difference, stays the same, grows faster, one up/one down; NO °C/°F
  tablet — metric only; works and breaks shuffled within each stage, first
  tablet works) · **Pathfinder** (REDESIGNED: the "pick the easiest of
  three routes" capstone rewarded the fastest route, so it is now chained
  EXPEDITIONS — leg 1's answer is leg 2's target; stepping stones light leg
  by leg).
- **Placement:** every stage stands BESIDE its clearing's trail, never on
  it, and nothing else stands in it (JCF2 now also fails a CLASH — another
  collider inside the apparatus — and CLUTTER — a signpost, standing stone,
  rubble or rock inside or just in front of it; failures are listed
  grouped). New frames: race lagoon 300/3 · tape greattree 232/−5 · potion
  mushroom 70/−7 · barrels pool 220/−7 · fireflies hollow 115/4 · temple
  210/10 · pathfinder shrine 205/−5.5 (the shrine's altar + ring now stand
  BEHIND the expedition). Props keep clear of every built stage + host
  (`keepClearList` in jungleProps.js), shrine ring stones step aside for a
  stage (`inAnyStageBox`), the escarpment giants respect the view
  corridors, and three trail signposts moved a few metres (mushroom
  junction → [-45, 34], temple junction → [-40, -21], pool junction →
  [-8.5, -84]) out of the stages' shots.
  Views: `RACE_VIEW`, `TAPE_VIEW` (tall, `fitH`), `GRAPH_VIEW`; Player.jsx's
  stage camera fits `max(fit/halfW, fitH/halfV)`. The Lookout deck moved
  3.1 m north for the map stage.
- **Also:** Mills' jungle welcome covers all ten + the accuracy rule;
  `jungle-<key>-challenge` fallback lines for every host; the trophy grid +
  Achievements Wall drop "more coming soon" once all ten are open.
- **Harness (/home/claude/harness, not shipped):** `jc.mjs` (jungle
  checks), `js.mjs` + `batch.sh` (stage screenshots, sequential only),
  `stagefit.mjs` / `padfit.mjs` (search a stage frame off the trail),
  `t13.mjs` (perfect play through all ten stores = 375 each).
- **TODO:** Jeff plays all ten; a live look on a real GPU + iPad (the tall
  tape + graph framing at 4:3, chip crowding on three-vine ladders, tap
  targets); Farsi/Arabic for all jungle text; a cloud completion path
  (bests are local-only); deploy.

## DONE (2026-10-10, afternoon) — WORLD MAPS + WAYPOINTS · ONE ROUND-OUTCOME RULE
Jeff's feedback after playing the jungle pilot: (1) a round whose final
answer was right still SHOOK if there'd been a mistake on the way — he wants
confetti, a note that there was a slip along the way, and XP, for ALL
challenges in all areas; (2) he couldn't find Mr. Pearce on Sunny Knoll —
wants a map near each spawn, full screen, mouse/trackpad over it, click an
area to set a waypoint; polished maps with every challenge's location, for
all areas. **587 → 594 checks (new `runMapOutcomeChecks` in
`src/dev/mapOutcomeChecks.js`: MP1–MP4 + RO1–RO3; FA6/SN2/JCF1 list the new
board interactables; six Magma checks now expect `celebrate` for a right
final answer with a slip), all passing; vite build clean.** NOT yet deployed.
- **Round outcomes (`game/roundOutcome.js`):** every in-world challenge
  store (farm 10, snow 10, magma 10, jungle 2 — `ALL_CHALLENGE_STORES` in
  farmChallengeActive.js) is tracked: XP is BANKED AS POINTS LAND (1 point =
  1 XP; the Round-Up's `XP_PER_CORRECT`), so a round's XP is real when its
  card shows it and quitting keeps it; set ends now pay only COINS (toasts
  unchanged). `roundPointsOf(store)` / `roundSlipped(store)` /
  `useRoundOutcome`. **The rule:** final answer right → `celebrate`
  (confetti — the 3D stages already fire it); final answer wrong →
  `feedback` (shake). Magma's `createMagmaStore.endRound({ ok })` now takes
  the final-answer flag (every Magma store + the jungle ladder store pass
  it; omitted = the old full-marks rule). Farm/snow stores already
  celebrated on a right final answer. **The card (`ui/RoundCelebrate.jsx`,
  used by all 16 celebrate-capable farm/snow panels + MagmaPanelShell):**
  full marks = the slim "✓ … · +25 XP · ⭐" strip that moves on by itself; a
  slip = a green card: "Right answer! There was a slip along the way, so this
  round earned N of 25 XP", an optional `detail` (the jungle names it: "1
  wrong number on the way · 5 new rungs — it can be done in 3"), the quick
  way (`round.working` / `round.reason`), and Next (it waits). The panels'
  own celebrate timers were removed (the card owns it). Single-answer farm
  challenges (fence, round-up, order, crate) have no "on the way", so they
  are unchanged; Milk/Trading Post end a round at their first wrong part.
- **World maps — data (`data/maps/regionMaps.js`, pure):** `MAP_REGION_IDS`
  (not the Lodge — one room), `regionMapSpec(id)` (title, palette, bounds,
  board, area labels), `regionMapPois(id, {progress, results})` — every
  challenge in trophy order with its medal and its HOST as the waypoint
  target (jungle "coming soon" clearings too), Mills, the trophy stand, the
  Playground's 9 staff (key done ✓), the island's friends (pass ✓) + places,
  and every gate (from `REGIONS[id].portals`); `worldToMap`/`mapToWorld`;
  `mapSpotIsWalkable` (the region's `isSafe`).
- **Painting (`game/maps/paintRegionMap.js`):** each world's own ground
  colours (island/farm/snow colour grids, school `schoolGroundColour`,
  stylised jungle + magma) sampled at 1.6/m, hill-shaded from the NW with
  4 m contours and pale shorelines, upscaled to 2048 px, then crisp vectors:
  trails, rivers, bridges, buildings/roofs, tree canopy dabs, plazas, the
  volcano trail, fences; paper grain + vignette. A GENERATOR, so
  `paintRegionMapAsync` paints in ~10 ms slices (the game keeps running);
  cached per world. `regionBoardTexture(id, fontsReady)` = the board's
  texture (title, pins, labels, YOU ARE HERE, north).
- **Boards (`game/maps/MapBoard3D.jsx`):** one timber board design for all
  six worlds (replaced the island/farm/snow/campus boards' old paintings;
  new boards: `MAGMA_MAP_BOARD` [-8, 84] front-left of the plaza,
  `JUNGLE_MAP_BOARD` [-9.5, 136] on the glade; colliders + keep-clear
  added). Painted ~1.2 s after arrival. Interactables `<regionId>-map`
  (`mapBoard: true`, encounter `world-map`, badge "🗺️ Open the map" above
  the roof via the new `badgeY` field) → interaction.js `openMap()`.
- **Viewer (`ui/map/MapViewer.jsx` + `styles/map.css`):** full screen,
  the world's colours; HTML pins (numbered challenges with medal rings,
  people, trophies, gates) counter-scaled so they stay crisp; hover = a
  tooltip card + the pin's name; side list grouped (Challenges / People /
  Trophies / Places / Gates) that highlights its pin; wheel/trackpad pinch
  zoom (≤ 3.5× fit), drag to pan, two-finger pinch on touch, + / − / ⤢
  buttons, 0 = fit, Esc; a live YOU arrow and a dashed line to the
  waypoint. Click a pin/row → waypoint + "follow the arrow" + closes;
  click open land → "Marked spot" (refused in sea/lava/lake). uiStore
  `mapOpen`/`openMap`/`closeMap`/`waypoint`/`setWaypoint`/`clearWaypoint`;
  App: the **M key** toggles the map (not during a challenge/modal/typing),
  E is ignored while it's open, the player freezes.
- **Waypoint in the world:** `ui/map/WaypointCompass.jsx` (top-centre chip
  in a `.hud-compass-stack` under any teacher-task compass: arrow +
  name + metres, 🗺 reopens the map, ✕ clears; arriving within 4 m clears it
  with a "You made it!" toast; leaving the world clears it; hidden during
  challenges) and `game/maps/WaypointBeacon.jsx` (a 46 m gold beam drawn
  without depth test/fog so it shows over trees and hills, a pulsing ground
  ring, a bobbing diamond).
- **Finding Mr. Pearce:** he was there (the glb renders) — the jungle's
  SIGNPOSTS were the problem: their arrows were hand-angled and pointed the
  wrong way, the first stood ON trail-west, and nothing pointed to Sunny
  Knoll. Signposts now point at a VIA point down their trail (`via` kept on
  each sign); new signs at the glade's east exit (Sunny Knoll / Lily Lagoon)
  and the lagoon junction (Sunny Knoll / Arrival Glade). Mills' welcome in
  every world now explains the map board + waypoints + M (the jungle's also
  gives left/right directions).
- **Verified headlessly:** maps for all six worlds screenshotted (open,
  hover, zoom, pick → waypoint → beam + chip), the boards close up, the
  slip card. Paint cost (SwiftShader, cold grids): island at load, farm ≈
  1.3 s, snow ≈ 1.4 s, magma ≈ 0.8 s, jungle ≈ 0.5 s, school ≈ 0.3 s —
  sliced, so no freeze.
- **TODO:** a live look on a real GPU + iPad (pin sizes on touch, pinch
  feel, beam brightness against each sky); Farsi/Arabic for the map + slip
  card text; a HUD map button if Jeff wants one (M + the chip's 🗺 exist).

## DONE (2026-10-10) — EMERALD JUNGLE PILOT: the Vine Ladder + Monkey Swap + Sunny Market
Jeff's brief: ten challenges for the jungle on PROPORTIONAL reasoning (after
additive Snowball Sums and multiplicative Magma), built around the double
number line in many contexts, interactive not question-answering, with a
trophy stand + the Achievements Wall. A design for all ten went to Jeff
first (project doc `claude/emerald-jungle-challenges-plan.md`; copy in
`docs/`). His calls: **1 pilot first · 2 metric only, no imperial · 3 no
trick rounds** (read as: no non-proportional rounds sprinkled into sets or
the capstone; the Temple of Truth stays its own explicit challenge) **· 4
reuse the staff glbs**. **576 → 587 checks (new `runJungleChallengeChecks`
in `src/dev/jungleChallengeChecks.js`: JCF1–JCF5 + three per challenge;
JG8 now skips the clearings built challenges claim), all passing; vite
build clean.** NOT yet deployed.
- **The Vine Ladder (`data/jungle/vineLadder.js`, pure):** every value is
  an INTEGER in base units (fruit, cents, grams) — no float dust. Moves
  `LADDER_MOVES`: again (another copy of the starting rung), x2, h2, x10,
  d10, split n, times n (`SPLIT_CHOICES` / `TIMES_CHOICES`), join, gap.
  `tryMove(L, drive, op, from, n, base, maxDrive)` → `{ok, value, partner,
  rung}` or `{ok:false, why}` (`drive-part` = part of a fruit,
  `partner-part` = part of a cent/fruit on the other vine, `too-big`,
  `same`, `pick`). The scene fills the DRIVE vine; the student TYPES the
  partner (`parseVal`: "$17.50" / "17.5" / "1750c", "1.5 kg"). The
  add-the-same mistake: `additivePartner` detects it, `untiedZero` says
  where the slid vine's 0 lands (3↔2 → 6↔5 unties at 1). `fewestMoves` =
  BFS over the SET of rungs (cached, frontier cap 5000) → efficiency
  10 / 6 / 3; `reachPoints(misses) = max(6, 15 − 3m)`; 8 new rungs max.
- **Registry `data/jungle/jungleChallenges.js`:** ten keys in trophy order
  (swap, market, race, tape, potion, barrels, map, fireflies, temple,
  pathfinder), `built` flags, hosts (staff glbs), stage frames via Magma's
  `makeFrame` (`clearingFrame(spot, camDeg)` — each stage is filmed ACROSS
  its clearing's trail), `LADDER_GEOM`, one `LADDER_VIEW`,
  `inJungleChallengeView` (camera corridor — tall scatter is kept out of
  every BUILT challenge's corridor permanently, jungleProps.js),
  `JUNGLE_WELCOME_HOST`, `JUNGLE_RECORDS_STAND` (faces the spawn).
- **Rounds:** `swapChallenge.js` — S1 build up (again only; real fruit hangs
  on the vines) · S2 jump (× 2, × 10, join; ≤ 100) · S3 backwards (drive =
  mangoes) · S4 half a swap (path must use ÷ 2) · S5 the SMALLEST swap
  (a·m ↔ b·m, claim when it won't split). `marketChallenge.js` — S1 through
  one · S2 a friendlier piece (ONE isn't whole cents) · S3 how many can I
  buy (drive = dollars) · S4 best buy by count · S5 best buy by kg; best
  buys put the stall with MORE fruit at the higher total price (the trap)
  and carry `better` + `plan` (the cheapest common rung).
- **Stores:** `game/jungle/ladderStore.js` `createLadderStore` on Magma's
  `createMagmaStore` (now takes an optional `world` override: meta, bests,
  rounds, points, icon) — verbs select / setActive / choose / pickN /
  submit / cancel / undo / claim / call. Scoring: reach = reachPoints +
  efficiency; smallest = max(4, reach − 5 × early claims) + efficiency;
  best buy = max(4, 10 − 2 × misses) for the common rung, +15 for the right
  call. `stores/swapStore.js`, `stores/marketStore.js` hold the kid wording;
  `jungleActive.js` (JUNGLE_STORES, exitJungleExcept) is spread into
  farmChallengeActive + interaction.js (`jungle-<key>-host` intercept,
  `jungle-records` opens `ui/JungleTrophyGrid.jsx`).
- **3D (`game/jungle/`):** `stages/VineLadder.jsx` (vines, zero + end posts,
  rungs, crooked rung, untied-zero overlay, ghost goal rung / off-scale
  flag, chip stagger, eased rescale `useLadderScale`/`ladderEnd`, and
  `CompareLadder` — THREE vines [Stall A $, fruit, Stall B $] so a common
  fruit amount lines up straight down both), `JungleProps.jsx` (thatch +
  awning stalls, crates, a cheering monkey, sign boards), `SwapStage`,
  `MarketStage`, `JungleChallengeStages.jsx` (mount within 110 m, labels
  within 26 m). Player.jsx: one jungle stage camera (`jungleViewFor`, store
  `viewFit`), player parked + hidden.
- **Card (`ui/jungle/JunglePanels.jsx`):** Magma's `MagmaPanelShell`
  (now takes regionId / getMeta / total / backLabel / dockClass) with the
  shared `LadderPlay` — rung strips (tap = select), the move buttons, the
  split/times picker, the partner box, Undo; best buys put "✅ Better buy"
  on each stall's strip. CSS: EMERALD JUNGLE block at the end of index.css.
  The HUD movement hint hides during a jungle challenge.
- **Trophies + wall:** `data/jungle/jungleRecords.js` (`mma-jungle-<key>-best`,
  375, LOCAL-ONLY; `soon` = not built). The stand (trophy.glb, groupScale
  2.6) is front-left of the arrival; Mills (sage glb) by the welcome sign.
  `achievements.js` jungle board = `trophyPanel(...)` with "Coming soon"
  rows (achievementsCanvas.js), the explorer's-log painting was removed.
- **Verified:** perfect play through BOTH real stores = 375 / gold (every
  round 25); 300-set generation fuzz per challenge (every best path walks
  to its target); the traps (add-the-same unties the zero; a half banana,
  an early smallest-claim, part cents, calling before a common rung, a
  wrong call) behave; stages on flat dry pads, colliders off the trails,
  camera sight lines clear at 16:9, 4:3 and portrait. Screenshots of every
  stage phase at 16:9 + 4:3 (headless harness, SwiftShader).
- **TODO:** Jeff plays the pilot (then the other eight: race, tape —
  metric only — potion, barrels, map, fireflies, temple, pathfinder, no
  trick rounds outside the Temple); Farsi/Arabic for all new jungle text;
  a live look on a real GPU + an iPad (chip crowding at large scales,
  tap targets on the 3D rungs); a cloud completion path (bests are
  local-only, like snow + magma); deploy.

## DONE (2026-11-09) — THE RETRIEVAL PRACTICE PLAYGROUND REDESIGNED FROM JEFF'S VIDEOS
Jeff's brief: eleven phone videos walking Coffs Harbour High (numbered 1–11
on his annotated aerial) — "redesign the Playground so it mirrors the videos
more closely … video 11 is the maths block, notice the classrooms on each
level (2 each) … make the levels much higher ceilings and wider walkways so
it is easy to navigate … larger than normal scale". Region id unchanged
(`schoolyard`); the nine staff, keys, missions, topics, boss + hall doors are
unchanged (only their spots moved). **SY1–SY10 rewritten for the new school
(+ SY3 now also fails a stair flight whose top or foot is blocked by a
collider), all passing; 698/699 system checks (the one failure, "Progress saves &
reloads", failed identically BEFORE the change — unrelated); vite build
clean.** NOT yet deployed.
- **Frame:** the aerial turned a quarter — game +x = real north (Jetty Lane),
  game +z = real east (Camperdown St, arrival). Plan ≈ the aerial at ~1.35×.
- **Scale (Jeff: bigger than life):** `STOREY` 4.5 m, `CORRIDOR_W` 4.6 m,
  `DECK_T` 0.3; stair towers `TOWER_W` 3 m, `TOWER_STEPS` 8 × 0.28 m per half
  storey, `TOWER_TREAD` 0.55, `TOWER_LAND` 3 m. Levels `LV = { L0 0 (frontage),
  LM 3 (lower terrace + courts), L1 4.5 (campus), L2 9, L3 13.5 }`; the Maths
  Block steps down the hill (floors 3 / 7.5 / 12).
- **The video spots → the layout (`schoolyardLayout.js`):** 1 the fig quad
  (figs, picnic sets, grates, the stairs down to the courts) · 2 the canteen
  (blue + yellow `paint`, CANTEEN sign, brick planter + bench, raised seating
  deck with ramp + steps) under the hall's red + white STRIPED awning
  (`verandahs` on the hall) · 3 the UNDERCROFT (B Block, `undercroft: true` —
  open ground floor, brick piers + round columns, body collider banded from
  the 1st floor) · 4 the TAS STAIRS (`towers[].tas` — brick blade wall + the
  rainbow TAS poster on the half landing) · 5 the GLASS STAIRS (N Block,
  `towers[].glazed`) · 6 the TOP BALCONY (desks + chairs + benches on N
  Block's top corridor, Ms. Mahoney) · 7 the FOOD TECH WALKWAY (C Block's
  1st-floor corridor runs on as `SCHOOL_DECKS` link-deck → a THIN ramp (new:
  `ramp.thin`, brick-walled via `walls: true` → rail style "wall") → a thin
  landing → 3 thin steps down onto the Maths balcony, under a
  `SCHOOL_CANOPIES` roof) · 8 A BLOCK COURTYARD (1920s A Block + the library,
  cream verandahs on brick piers, yellow edge lines, `PAINTED_SQUARES`,
  timber `PLANTER_BOXES`, the pelican mural on B Block) · 9 the MURAL LANE
  (W Block, white `render` walls + verandah on dark posts; A Block's end wall =
  the BLUE WAVES mural, `murals[{kind:"waves"}]`) · 10 the balconies round
  BANKSIA COURT (its tree, the kitchen garden, Mr. Morgan) · 11 the MATHS
  BLOCK (`rooms: { count: 2 }` → TWO WALK-IN CLASSROOMS ON EVERY FLOOR,
  M1–M6; steel picket balustrades `corridor.rail: "picket"`; Mr. Dawson on
  the top balcony looking out to sea).
- **Walk-in rooms (new, generic):** `roomSpans`, `roomWalls`,
  `roomFloorRect`, `ROOM_WALL` 0.3, `ROOM_DOOR_W` 2.4 (schoolyardTerrain).
  Structures: a "roomfloor" per floor (solid at the ground, THIN above).
  Colliders: the walls with the doorways open + `classroomDesks(b)` (rows of
  double desks, teacher's desk, aisles + the door side kept clear). Camera:
  the walls are blockers (thickened 0.25 m each side for the camera), a
  ceiling per floor, the roof above. Renderer `addRoomsBlock`: brick walls +
  lintels, vinyl floors, ceilings + strip lights, windows both sides (with the
  light seen from inside), door frames + open leaves, painted lining + dado,
  maths whiteboards (`whiteboard`/`whiteboard2` textures), maths posters,
  desks + blue chairs, room-number signs by every door.
- **Other new generic pieces:** `verandahs` (face, depth, h, piers brick|post,
  cream, stripes) → `verandahRect`, `verandahPiers` (colliders + render via
  `schoolColumns`), camera ceilings; `undercroft`; `SCHOOL_DECKS`;
  `SCHOOL_CANOPIES` (+ `canopyPosts`, standing on whatever walkway is under
  them); thin `SCHOOL_LANDINGS`; `towerRoofY` (a tower that stops below the
  top floor gets its roof one storey over its top landing); `b.sign`,
  `b.murals`, `b.paint`, `roof.skylight`. Materials: `render`, `vinyl`,
  `stripes`, `glazing`, `muralWaves`, `muralPelican`, `posterTAS`,
  `whiteboard(2)`, `mathsPosters`, `checker`.
- **Camera fit:** step 1 is now an EXACT segment-vs-box slab test against
  every blocker near the sight line (`segBoxHit`) — thin classroom walls and
  door jambs can't slip between samples; the camera stops 0.4 m short.
- **Terrain:** the campus is one broad level (rawHeight 4.5 → 0 across
  z 72–82; the lawn east of x 100 sits at LM, level with the courts). Deep
  inside a terrace the terrain is carved 0.5 m under (no distant flicker);
  round its rim only 0.06.
- **Removed:** the oval, the Sky Pier + bush track, the ag plot / TAS
  workshops / staff car park, the old Blocks A/B/C + art block, the courtyard
  pond. `inPierView` is kept as a no-op for old callers. Staff area ids are
  unchanged (`skypier` is now "Maths Balcony (top floor)", `oval` "The
  Courts", `agplot` "Banksia Court", `library` "The Top Balcony (top floor)").
- **Checks SY1–SY10:** SY2 now also asserts the scale (storey ≥ 4.5, corridor
  ≥ 4.5, stairs ≥ 3) and the Maths Block's 2 rooms × 3 floors; SY4 reaches
  every classroom on every floor, the walkway, the undercroft, Banksia Court,
  the lower terrace, the courts, the mural lane; SY5 puts Dawson on the Maths
  top floor; SY8 adds camera fits inside every classroom + the undercroft
  (328 fits); SY10's sea view is now from Dawson's balcony.
- **Driven with the REAL Player physics (headless):** the glass stairs ground
  → 1st → top floor → Ms. Mahoney; the undercroft → the TAS stairs → the
  1st-floor balcony; the 1st-floor balconies round Banksia Court → the Food
  Tech walkway → its steps → the Maths balcony → a classroom; the Maths stair
  tower to the top floor → Mr. Dawson → a top-floor classroom.
- **Text:** Mills' last welcome line now points to the Glass Stairs, the Food
  Tech walkway + the Maths classrooms (the Sky Pier line is gone); 12 new
  area labels + that line have Farsi + Arabic.
- **Rails:** rail colliders are now 0.4 m deep boxes behind the rail line,
  0.12 m past each end (a run-speed frame step at the 1/15 s cap tunnelled
  round an outside corner in the walk test). Never let a thin step / landing
  overhang a deck edge — put the steps on the landing so they finish level
  with the deck (else the deck's edge gets a balustrade across the steps).
- **TODO:** a live look on a real GPU + a school iPad (frame rate inside the
  classrooms, the camera on the 3 m stair towers, the glass tower's
  transparency sort); `kellahan.glb` is still missing (stand-in figure);
  `public/models/front.glb` + `tree.glb` are still unused.

## DONE (2026-10-09, night) — THE RETRIEVAL PRACTICE PLAYGROUND REBUILT
Jeff's brief: bring the Playground up to the quality + size of Snowball Sums
and the Emerald Jungle, inspired by an aerial + photos of Coffs Harbour High
(a school on several levels — stairs + corridors — with the big orange-roofed
hall), and use the ocean nearby for the background / non-accessible areas.
The nine staff, their keys, missions, random Stage 4 topics and the boss are
UNCHANGED (data-driven from `SCHOOLYARD_CHARACTERS`); only their spots moved.
**566 → 576 checks (new SY1–SY10 in `src/dev/schoolyardWorldChecks.js`), all
passing; vite build clean.** NOT yet deployed. (Built across a usage stop;
checkpoints `../Claude outputs/mma-school-cp*.tgz`.)
- **The map (`src/data/schoolyard/schoolyardLayout.js`, single source of
  truth):** fence 280 × 255 (`SCHOOL_FENCE`, 95% of the snow world's area).
  Frame: x east, z south; the site SLOPES DOWN to the sea in the south.
  LEVELS in 3 m storeys that line up with the terraces: L0 front lawns /
  plaza / oval / car parks · L1 the asphalt QUAD (canteen, hall floor,
  courts, COLA) · L2 the paved GARDEN COURTYARD (ground floor of Blocks A + B)
  · L3 the UPPER TERRACE lawn (staff car park, ag plot, TAS) · L4 the top
  corridors · the Sky Pier at 21.6 m. You arrive through the FRONT GATE on
  the plaza (`SCHOOLYARD_SPAWN [14,112]`, looking north at the school); Mills
  welcomes you at `SCHOOLYARD_WELCOME`; the CAMPUS MAP board + school sign
  are beside the plaza; the gate home is behind-right. Buildings
  (`SCHOOL_BUILDINGS`, each a frame `{c, yaw}` with long axis local x and its
  corridor on local +z): **Block A** (library, 3 storeys, corridors on 2
  decks, a stair TOWER, the library BAY), **Block B** (science, 3 storeys,
  tower, the south-end LOOKOUT balcony with Ms. Ewings' telescope), **Block
  C** (split-level, balcony + a broad stair to the oval lawn), the **Art
  block** (the OCEAN MURAL from the photo), **the School HALL** (gable red
  Colorbond, skylight stripes, porch, timber floor, stage + curtains, wall
  thickness + doorway), the **canteen** (servery), **front office**, **TAS
  workshops** (roller doors), the sports shed. Free flights, ramps (the
  photo's zig-zag access ramps ≤ 1:12) + landings in `SCHOOL_FLIGHTS` /
  `SCHOOL_RAMPS` / `SCHOOL_LANDINGS`. Staff: Pearce canteen · Mahoney the
  library bay (top floor) · Ewings science lookout (top floor) · Dawson the
  SKY PIER · Heywood the oval · Morgan the ag plot · Bacon the mural ·
  Brookes the courtyard · Mrs. Kellahan on the hall stage.
- **Terrain + structures (`schoolyardTerrain.js`):** the island/snow
  pipeline — 1 m grid from `rawHeight` (campus slope, the bush hill, the
  town falling to Jetty Beach, Beacon Hill), pads, graded paths (the bush
  track switchbacks up to the pier), carving under the terraces. STRUCTURES:
  SOLID (terraces, flights, ramps, landings, planters, the stage) and THIN
  (corridor decks, end decks, bays, the tower's upper flights + landings, the
  Sky Pier) — LAYERED `schoolGroundHeight(x,z,y)`: thin decks only count at /
  above you, so you walk UNDER the corridors. Hooks: `schoolSlideAt` (the
  hill's steep faces), `schoolIsSafe`, and NEW `cameraFit` (region field,
  called by Player.jsx + TitleCamera's orbit): `schoolCameraFit` pulls the
  follow camera in front of building bodies (+ the hall walls) and keeps the
  sight line UNDER every deck / corridor roof / tower + bay roof / COLA / hall
  ceiling it passes beneath. Stair TOWERS (`towerPieces`): per storey a
  flight up the outer strip, a half landing, a flight back, a full-width
  FLOOR LANDING level with the corridor.
- **Rails (`schoolyardRails.js`):** worked out from the structures — every
  edge walked in 0.5 m steps; where the ground just beyond is a real drop
  (and isn't a wall, the next flight or a same-level deck) it gets a rail:
  brick parapets on the terraces, a concrete upstand + galvanised rail on the
  decks, pipe rails on stairs/ramps/landings/the pier. Colliders + renderer
  both read them; rail colliders are HEIGHT-BANDED to their level.
- **Colliders (`schoolyardColliders.js`):** NEW oriented-box colliders
  (`boxCollider` in collisionEngine.js — `box:true, hx, hz, cos, sin`;
  `resolveCircle` has an OBB branch) for building bodies, the hall walls
  (doorway open), rails, boards; `schoolColumns()` (corridor / balcony / bay
  columns + tower posts, floor to roof); staff + props banded to their level;
  the pond, the hall's key sign + proscenium jambs; the hall DOORS
  (`sy-gate-*`) only while the 8 keys aren't all earned.
- **Props (`schoolyardProps.js`):** ~250 trees (the quad's three figs in
  brick planters, Norfolk Island pines, jacarandas in bloom, gums,
  paperbarks, tree ferns, Bangalow palms, frangipani, the ag plot's
  bananas), ~900 shrubs (red cordylines, lomandra, agapanthus, bushes, the
  office hedge) and ~190 pieces of furniture from the photos (aluminium
  benches + picnic sets, slotted bins, wheelie bins, the white van, the blue
  skip with the red lid, disc-head light poles, bubblers, bike racks,
  bollards, flagpoles, the bus + shelter, cars, hoops, goal posts, the
  scoreboard, garden beds, chook pen, greenhouse, the telescope, the hall's
  chairs + lectern). `inPierView()` keeps a wedge in front of the Sky Pier
  free of tall trees so the harbour shows.
- **Rendering (`src/game/SchoolyardScenery.jsx` + `src/game/schoolyard/`):**
  `schoolMaterials.js` (procedural canvas textures: brick ×3, terracotta
  tiles with lichen, Colorbond red/grey/cream/green, concrete, asphalt,
  pavers, windows with blinds, doors, the OCEAN MURAL, the basketball court;
  the ground + SEA shaders), `schoolKit.js` (a geometry accumulator: every
  wall/slab/step/rail/roof plane/window appended per MATERIAL with metre
  UVs → each material ONE mesh), `SchoolGround.jsx` (terrain, far land, the
  sea, terraces + brick retaining walls, paved surfaces + line markings,
  planters, the pond, tracks, painted playground games), `SchoolStructures`
  (stairs with yellow nosings + tactile pads, ramps, landings, decks,
  columns, tower roofs, the COLA, the Sky Pier on its steel frame, all
  rails), `SchoolBuildings` (bodies with windows/doors/floor bands, hip /
  gable / skillion / flat roofs over body + corridors + bays, the hall
  inside + out, the mural, servery, office entry, roller doors, signs),
  `schoolGeometry.js` + `SchoolFlora` (instanced + LOD), `SchoolFurniture`
  (merged + fluttering flags), `SchoolLandmarks` (school sign + crest, the
  campus map board drawn from the layout, signposts, the hall doors with
  EIGHT padlocks that open one per key + a key-count sign, doors swing open
  at 8/8), `SchoolBackdrop` (streets + traffic, ~houses + the town centre,
  town trees, Norfolk pines on the foreshore, the bush on Beacon Hill, the
  JETTY, rock breakwalls, MUTTONBIRD ISLAND, the marina's boats, yachts,
  the school's palisade fence + front gates, power poles), `SchoolAtmosphere`
  (a morning sun that follows the player, gulls, rainbow lorikeets).
  World.jsx: `isSchool` (sky dome r 640 with the true horizon, fog 150/860 so
  the harbour stays in view, no default key light). DEV-only:
  `window.__SY_ONLY = ["SchoolBuildings", …]`.
- **Also:** a hidden treasure CHEST (`school-chest`, `SCHOOL_CHEST_SPOTS`,
  interaction.js), Mills' welcome now explains the keys / stair towers / map
  / pier, the beach was brought to ~124 m beyond the fence and the town slope
  steepened so the sea shows over the roofs; the Sky Pier sits behind the
  TAS block aimed at the harbour over the low COLA / courts / car park.
- **Performance (SwiftShader, 800×470, arrival):** High ≈ 760 draws /
  1.6 M tris, Low ≈ 360 / 0.66 M (the farm: 915 / 2.2 M and 430 / 0.71 M).
- **Verified:** SY1–SY10 (hooks + arrival + gate home · Snowball-Sums size,
  3 storeys, L0–L4 + the pier · every flight + ramp climbable + joined · a
  flood fill on foot reaches every staff member, every corridor deck, the
  pier, signposts + chest spots, and the hall ONLY with 8 keys · staff on
  their level, off stairs, clear of rails/columns · every real drop guarded
  · the hall doors span the doorway until 8 keys · 192 camera fits under the
  corridors clear · scatter clear + the pier view open · beach + town beyond
  the fence, the pier's sight lines to the jetty + Muttonbird clear). Driven
  with the REAL Player physics: plaza → front stairs → quad → courtyard
  stairs → Block A's tower → the 1st- and top-floor decks → the library
  bay; the whole bush track → the Sky Pier. Screenshots of every area.
- **Notes / TODO:** `public/models/front.glb` + `tree.glb` (the old
  Playground's scanned mural building + tree) are no longer used — delete
  them to slim the build. `kellahan.glb` is referenced by characterModels
  but missing from this copy (she falls back to a primitive) — check the
  Mac copy. A live look on a real GPU + an iPad (frame rate, the camera on
  the stair towers + under the corridors, the mural). The 16 area labels,
  the welcome line, Mills' new lines + the chest's line HAVE Farsi + Arabic
  (i18n/translations.js); the building/map/sign canvas textures are
  English-only (painted signs, like a real school's).

## DONE (2026-10-09, evening) — Jeff's feedback on the island build (4 fixes)
**566 checks, all passing; vite build clean.** Built + staged for deploy.
- **Invisible player (all regions):** `RiggedPlayer` (characters/
  PlayerCharacter.jsx) mounted useGLTF's SHARED cached scene. The title
  screen's character turntable is its own `<Canvas>`, and World renders the
  (cinematic, hidden) Player behind the title — so opening the character card
  (Start adventure / Change character / ⚙ Edit character) re-parented the one
  model into the turntable, and when the card closed the in-game player had
  nothing to draw. Fix: `SkeletonUtils.clone(scene)` per instance (the
  CharacterModel.jsx pattern). Reproduced headlessly before/after (card flow
  → no skinned mesh at the player; with the fix → present + visible).
  RULE: never `<primitive object={gltf.scene}>` a model that can be mounted
  twice — clone it.
- **Trophy stands faced away** on the farm + snow arrival greens. trophy.glb's
  open front (the pigeonholes) is its LOCAL +z, so `rotationY = atan2(dx, dz)`
  toward the target. `FARM_RECORDS_STAND` / `SNOW_RECORDS_STAND` now compute
  that toward their `*_SPAWN` (the old −π/2 values pointed the backs at the
  arrivals; the farm comment had the sense backwards). Magma's was already
  right.
- **Snow Mills stood in the welcome board:** new `SNOW_WELCOME_HOST`
  (snowLayout.js — 2.1 m to the board's left, 0.7 m in front, in the board's
  own frame); the `snow-welcome-sign` interactable + its collider use it; the
  board gets three colliders along its span; props keep clear of both
  (`welcome-host`); SW4 reaches Mills' spot.
- **The Retrieval Practice Playground is no longer locked.** Removed the
  `lock: "playground"` portal field (regions.js), the travel block in
  Player.jsx and the `locked` prop in World.jsx (Portal.jsx keeps the generic
  locked visual, unused). Wording updated: Mills' island dialogue +
  SAGE_LINES (mainQuest.js), the `reward-grove` banner, the title-screen tip,
  the Achievements Wall (island board footer now "Pass Pip, Fern and Alby at
  80% — n of 3 so far" / "✓ all passed"; the Playground board lost its "Gate
  locked" stamp; summary text). `PLAYGROUND_PASS_MARK` (80) stays as the
  friends' pass mark; `isPlaygroundUnlocked` kept for reference only.
  IL6 now asserts `allPassed` and no `gateOpen` field.

## DONE (2026-10-09) — NUMBER ISLAND REBUILT + TITLE SCREEN + ACHIEVEMENTS WALL
Jeff's brief: (1) upgrade the starting screen to a polished, professional
video-game feel; (2) rebuild the landing world to the standard of the
rebuilt Snowball Sums / Emerald Jungle, about 2.5× its size, with the portals
in meaningful, polished places; (3) an ACHIEVEMENTS WALL near the spawn
summarising every area, with an Enter key that switches to a first-person
view to read it. **562 → 566 checks (old flat-island checks rewritten; new
IL1–IL10 in `src/dev/islandWorldChecks.js`), all passing; vite build clean.**
NOT yet deployed. (Session note: the first session hit its usage limit
before syncing anything to the Mac; the second rebuilt its exact state by
replaying the transcript's file writes/edits in order — every recorded
check result matched — then finished it. Checkpoints were saved to
`../Claude outputs/mma-hub-*.tgz` along the way.)
- **Size call:** "2.5× the size" was taken as 2.5× ACROSS (229 × 205 m of
  land vs the old 76 m circle = 2.7× across, 7.4× the area) — the same
  scale family as the worlds it links to. If Jeff meant 2.5× the AREA, shrink
  `COAST.r0` (+ bumps) in islandLayout.js and re-tune pads/paths (IL2 guards
  the ratio).
- **The map (`src/data/island/islandLayout.js`, single source of truth):**
  S **Harbour Green** — you arrive at `ISLAND_SPAWN [0, 84]` off the jetty
  (compass-rose landing) LOOKING NORTH through the NUMBER ISLAND arch up
  Main Street; the **Achievements Wall** stands just west of the arch, the
  painted island MAP board east of it, Mills + the welcome sign on the green.
  C **Mission Plaza** — a raised octagonal stone plaza (deck 6.2 m, 1.2 m
  wall, four stair flights) with the Number Fountain, Mission Board and
  Trophy Stand, reached up cobbled Main Street past four cottages.
  N **Schoolhouse Hill** — the island school; the Retrieval Practice
  Playground portal is its padlocked yard gate. NW **Frosty Peak** (snowy
  ridged mountain, summit trail spiral → cairn + telescope) with **Igloo
  Hollow** = the Snowball Sums igloo, and **Pip's Number Line** (a giant
  −10…+10 thermometer) at the snow's edge. NE **Ember Peak** (smoking
  volcano, lava crater + stream) with the **Ember Terrace** (hex basalt
  paving) = the Magma Multiples arch, and **Fern's Ash Fields** below.
  W **Haybale Meadows** (barn, windmill, wheat, sunflowers, hay) = the
  Fraction Farm haybale gate. SW **Emerald Lagoon** (palms, ferns, Emerald
  Falls off the bluff) = the Emerald Jungle mossy arch on the ledge. E
  **Alby's Lighthouse** on its islet over a rope bridge. SE **Sunny Cove**
  (pier, beach huts, rowboats). 12 graded paths (`ISLAND_PATH_CTRL`),
  4 signposts, 8 chest spots, 13 named areas (`ISLAND_AREAS`).
- **Gates + door-to-door return:** the five island portals sit at
  `GATES` (each faces its approach). Every world's return portal now carries
  `arrive` / `arriveYaw` (regions.js), so coming home lands you just in front
  of the gate you left by, looking out — not back at the jetty.
- **Terrain (`src/data/island/islandTerrain.js`):** the farm/snow pipeline —
  1 m grid (301 × 281) from `rawHeight` (polar coastline with designed bays,
  headlands + cliffs, hills, Frosty Peak's ridged spurs, Ember Peak's cone +
  crater, the shelving sea floor) → level PADS → graded PATHS (≤ 0.28) →
  pad tops → the LAGOON + its channel → the lava stream. Sea level y = 0
  everywhere. Hooks (regions.js island-1): layered `islandGroundHeight`
  (plaza deck + stair flights solid; jetty/pier/rope bridge thin),
  `islandSlideAt` (cliffs, the upper cones), `islandSpeedAt` (WADE the
  shallows + lagoon, ×0.62), `islandHazardAt`/`islandHazardInfo` (deep sea →
  splash bounce-back with `SEA_HINT`; crater + stream → lava bounce),
  `islandIsSafe`, `cameraTerrainClamp`, `maxFrameDelta`, `arriveYaw: 0`.
  `collisionEngine.groundHeightAt` now delegates to the island terrain (the
  old PLATEAU/STAIRS/bridge height-field is gone; worldColliders/worldZones/
  worldBoundaries/worldBridges/worldLandmarks keep their exports, re-pointed
  at the new layout, for the DevPanel + older checks).
- **Scatter + colliders:** `islandProps.js` (≈310 trees — palms on the
  beaches + lagoon, the lagoon's little jungle, meadow copses, the NORTH
  WOODS round the school, Frosty Peak's snowy firs/spruces + pines below;
  ≈400 flowers, bushes, ferns, rocks, shells, driftwood, crops; building
  FOOTPRINTS; `clearAt`), `islandColliders.js` (circles from the same data;
  bridge/jetty rails height-banded).
- **Rendering (`src/game/IslandScenery.jsx` + `src/game/island/`):**
  `islandMaterials.js` (terrain shader: turf/sand/snow/ash/rock by height +
  slope; ocean with depth tint, swell, sparkle + shore foam; canvas
  textures), `IslandTerrain.jsx`, `IslandWater.jsx` (ocean, Emerald Falls,
  lava, splash/hot-foot), `IslandFlora.jsx` (instanced + LOD, GPU grass),
  `IslandBuildings.jsx` (plaza, cottages, school, lighthouse + rope bridge,
  harbour, cove, farm — StaticBatch with far LOD), `IslandLandmarks.jsx`,
  `IslandAtmosphere.jsx` (player-following sun, clouds, gulls, butterflies,
  crabs, dolphins, chimney smoke, far islands), `AchievementsWall.jsx`.
  Area labels (`NearLabel`) show while you APPROACH an area (8 m … 34 m) and
  step aside near a gate (`GATE_QUIET` 11 m) so they never stack on a gate's
  own sign. The island's sky is `SkyDome trueHorizon` — an elevation-keyed
  gradient, so the fogged sea meets the sky without the hard band the UV
  gradient made from high cameras (other regions unchanged).
- **Title screen (`src/ui/TitleScreen.jsx`, `styles/title.css`,
  `game/TitleCamera.jsx`, `game/WorldReady.jsx`):** World renders in `title`
  mode behind it; TitleCamera flies a closed spline round the island
  (`data/island/titleShots.js`, IL9 keeps it ≥ ~30 m clear of the ground).
  Flow: loading CURTAIN (until the world's first frames) → SPLASH (logo,
  "Press Enter or tap to start") → MENU (Continue for returning players /
  Start adventure, Change character, Sign in with student code, Options) →
  CHARACTER card (turntable ‹ ›, name, optional code, Set off!) / OPTIONS
  (language, graphics, sound, touch). Keeps every old welcome-screen
  behaviour (?code= auto sign-in, sign-in before play, reset with a confirm).
  Returning players now see the title too (Continue). Display fonts are
  bundled (OFL: Lilita One + Baloo 2 in `src/assets/fonts/`, `styles/
  fonts.css` — no network). Tablet portrait stacks the character card; all
  new strings have Farsi + Arabic in `i18n/translations.js`.
  `ui/CharacterCreator.jsx` is no longer imported (kept for reference).
- **Achievements Wall:** `data/island/achievements.js` (pure — six panels:
  Number Island level/XP/coins + Pip/Fern/Alby best vs 80% + badges; the
  Playground's 8 staff keys + Head Teacher's Cup; Fraction Farm / Snowball
  Sums / Magma Multiples 10 trophies each with medal counts; Emerald Jungle's
  explorer's log; a world counts as visited if `mma-visited:<region>` is set
  OR it has any best), `data/island/wallView.js` (geometry + the LOOK
  camera: whole wall or one board, framed from the live fov/aspect into the
  band above the caption bar), `game/island/achievementsCanvas.js` (each
  board is a live canvas texture), `game/island/AchievementsWall.jsx` (the
  gallery wall: plinth, six framed boards, header with the player's name,
  canopy, picture lamps), `ui/AchievementsWallUI.jsx` + `styles/wall.css`
  (Enter prompt in the wall's zone; while looking: ← → boards, ↑ ↓ zoom,
  1–6 jump, Enter/Esc step back; touch buttons). uiStore `wallView`
  (`openWall/closeWall/wallStep/wallZoom`); Player.jsx's wall camera mode
  hides the avatar (first person) and freezes locomotion.
- **Performance (SwiftShader, 800×470, arrival):** High ≈ 480 draws /
  1.19 M tris, Low ≈ 190 / 0.37 M — lighter than the farm (915 / 2.2 M) and
  snow (885 / 1.5 M). DEV-only: `window.__ISL_ONLY = ["IslandTrees", …]`;
  `window.__gl` (renderer) joins `__cam`/`__scene`/`__ps`.
- **Verified:** IL1–IL10 (hooks + door-to-door gates · 2.7× across + 16.7 m
  of relief · all 12 paths walkable · a flood fill reaches every gate,
  friend, the summit, the wall, the lighthouse, signposts + chests · flat
  pads + plaza deck + walkable flights · the wall faces the arrivals and all
  21 look views are clear at 16:9 + 4:3 + its data · wadeable lagoon, deep-sea
  + lava bounce, dry decks · scatter clear + sealed by the sea · the title
  flyover stays clear · areas/friends/signposts/gates sane). Real Player
  physics in a headless browser: jetty → Main Street → the plaza stairs →
  the deck (y 6.2); walk into the igloo → Snowball Sums → walk into its
  return gate → back in front of the igloo. Screenshots: title (16:9, 4:3,
  iPad portrait, phone), all five gates, the wall + its board views, aerials.
- **TODO:** a live look on a real GPU + a school iPad (the title flyover's
  frame rate, the wall camera glide, grass density, the lagoon falls);
  then deploy (build → copy dist → push website — mind the PWA-href gotcha
  in the 2026-09-28 section). Onboarding text + the island area names have
  no Farsi/Arabic yet.

## DONE (2026-10-08) — SNOWBALL SUMS REBUILT: a big, playful alpine valley
Jeff's brief (with four reference images — Banjo-Kazooie's icy water with
snowy hex floes + plank bridges and its snowy cabins with glowing windows on
islands, SM64 Cool Cool Mountain's slopes, giant snowman + spiky pines, SSX's
jagged peaks): upgrade Snowball Sums like the farm — the same size, playful,
NOT flat: rising snow fields, icy rivers/lakes/puddles, big hills to slide
down, a polished 3D-game look. The ten challenges' maths/stores/panels/3D
stages are UNCHANGED; each stage now stands on a level PAD in a themed area
(every challenge constant is still "its AREA + the same offsets", so the
stages + cameras never changed shape). **552 → 562 checks (new SW1–SW10 in
`src/dev/snowWorldChecks.js`; SN1/SN5/SL1 rewritten for the valley, SN2
lists the new `snow-chest`), all passing; vite build clean.** NOT yet
deployed.
- **The map (`src/data/snow/snowLayout.js`, single source of truth):** rim
  ±142 / ±126 (`SNOW_BOUNDS` 290 × 258, = the farm's), terrain modelled to
  ±186 / ±170 with jagged rim peaks. You ARRIVE at `SNOW_SPAWN [0, 104]`
  looking NORTH through the welcome ARCH (`SNOW_ARCH`) up the main trail to
  the lodge village; the painted TRAIL MAP (`SNOW_MAP_BOARD`) and the
  trophy cabinet are beside it, the igloo gate home just behind-right.
  Areas: **Lodge Village** (the ski lodge with its ajar door → the Lodge
  Interior, six log cabins, the big decorated tree) + **Lodge Yard** (cocoa
  stall) · **the Frozen Pond** = the Ice Rink · **Snowman Hill** (12.5 m,
  the GIANT snowman, the Tumble Run down onto the pond) above **Snowman
  Meadow** · **Christmas Tree Grove** on Pine Hill's flank · **Fort Frost**
  (snow-block walls round the Snowball Range) · **Big Sled Hill** (25 m
  summit = the Aurora Lookout; the chairlift up, the Big Sled Run down;
  the Sledding Slope's groomed run on its west flank) · **the Glacier
  Lake** (Igloo Island = Igloo Village, the Penguin Floe = Penguin Colony,
  bridges, floes) · **the Frozen River** from **the Frozen Falls** (an ice
  curtain draped down the escarpment) to the pond · **the Ice Cave** (a
  rocky arched mouth in the escarpment foot). 15 graded TRAILS
  (`SNOW_TRAIL_CTRL`), 10 signposts, 6 chest spots.
- **Terrain (`src/data/snow/snowTerrain.js`):** the farm's pipeline — 1 m
  grid (373 × 341) from `rawHeight` (tilted base + fbm + wind drifts, named
  HILLS incl. the lake basin, the escarpment, rim foothills + a steep wall +
  ridged peaks) → LEVEL PADS (`SNOW_PADS`; `incline` = the sled run,
  `island` = lake islands, `ice` = pond + falls pool, `cliff` = the cave)
  → graded TRAILS (grade ≤ 0.28; a trail that branches off another starts
  ON its surface; where two crowd each other the NEARER wins and a cut bank
  forms) → pad tops → the RIVER (ice ribbon, always falling, pinned pool →
  pond) + the CHUTES (icy trough + 1 m berms, profile always falling 0.07–
  0.5) — both skipped INSIDE pads so pads stay exactly level → the LAKE
  (bed, islands, gentle shores that keep trails + their shoulders).
  `padEdgeDist` fix: a pad's exact centre used to read as "not on the pad".
- **Player hooks (regions.js snow-sums; Player.jsx):** layered
  `snowGroundHeight` (bridge decks, floes) · `snowSlideAt` (rim + cliffs) ·
  **ICE** `iceAt` (pond, river, puddles, chute runouts: momentum + glide,
  and sloping ice pulls you downhill — `ICE_SLOPE_G`) · **the COLD LAKE**
  `isLava: snowHazardAt` + `hazardHint`/`hazardSound "splash"` (Magma's
  bounce-back, re-used: you hop back to the last safe spot with a splash) ·
  **TOBOGGAN CHUTES** `chuteAt`/`chuteFrame` (step into a trough → a guided
  ride on a red sled: gravity × grade − drag, steer left/right, released
  onto the runout ice; `playerState.sledding`) · **THE CHAIRLIFT**
  `liftBoardAt`/`liftSeatAt`/`liftDismount` (stand on the blue boarding mat
  → an open gondola carries you up Big Sled Hill and drops you on the
  summit; `playerState.onLift`). Ride props (sled, gondola) are drawn by
  Player.jsx `RideProps`. Hints use `playerState.blockedIcon` (no padlock
  for ride/hazard hints — BlockedGatePrompt). sound.js gained `whoosh` +
  `splash`.
- **Cameras (`src/data/snow/snowCameras.js`):** the ten snow challenge
  views in ONE place (the old per-challenge maths, now pad-relative);
  Player.jsx's ten snow camera branches collapsed into one (`snowCamKey`).
  `SnowStage` (like FarmStage) lifts each stage onto its pad and mounts it
  only within ~120 m.
- **Scatter + colliders:** `src/data/snow/snowProps.js` (firs, spruces,
  SM64 spiky pines, birches, boulders, crags, shrubs, drifts, logs, stumps,
  tufts, ice crystals — off trails/pads/chutes/ice/lake/bridges/the lift
  line and out of every challenge corridor; building FOOTPRINTS; Fort
  Frost's walls; lift towers; cave rocks). `snowColliders.js` rewritten
  (non-jumpable rim, the lodge, the old challenge collider ids, footprints,
  jumpable fort walls, trees/rocks/logs, height-banded bridge rails).
- **Rendering (`src/game/SnowScenery.jsx` root + `src/game/snow/`):**
  `snowMaterials.js` (snow terrain shader: sastrugi ripples, blue hollows,
  rock on steep faces, crystal GLINTS; glossy ice; the cold lake water with
  a foam rim; canvas textures: trail, ice, snowy planks, logs, snowy roof,
  snow blocks), `snowGeometry.js` (procedural trees with LOD/FAR, rocks,
  shrubs, drifts, logs, crystals, jagged peaks), `SnowTerrain.jsx` (ground
  chunks + trail ribbons), `SnowWater.jsx` (lake + slush chunks + floes,
  all the ice, the frozen falls, the splash), `SnowFlora.jsx`,
  `SnowBuildings.jsx` (lodge + ajar door, cabins dug into the slopes,
  igloos, Fort Frost, the chairlift with moving gondolas, chute gates +
  slalom flags + sled racks, snowy rope bridges, signposts, lamps, canes —
  StaticBatch with a far LOD), `SnowLandmarks.jsx` (arch, trail map,
  welcome board, giant snowman, cave mouth, snowmen, decorated trees +
  gifts, and IDLE dressing at each challenge's collider spots — hidden
  while that challenge runs), `SnowAnimals.jsx` (penguins on the floe,
  belly-sliders on the pond, snow hares that hop away from you),
  `SnowAtmosphere.jsx` (winter-afternoon sun following the player, GPU
  snowfall, aurora curtains over the north, horizon peaks, chimney smoke).
  World.jsx: sky dome r 640, fog 85/400, Effects `snow` (bloom threshold
  0.985 + softer AO so the snowfield doesn't glow). Labels only when near.
- **Performance (SwiftShader, 800×470, arrival):** High ≈ 885 draws /
  1.5 M tris, Low ≈ 404 / 0.63 M (the farm: 915 / 2.2 M and 430 / 0.71 M).
  DEV-only: `window.__SNOW_ONLY = ["SnowTrees", …]` draws only those layers.
- **Verified headlessly:** SW1–SW10 (hooks/gates/spawn · farm-sized
  (0.85× its walkable land — the lake takes the rest) + 49 m of relief ·
  every trail walkable · a 0.5 m flood fill from the spawn reaches all ten
  challenges + hosts, the lift, both chute tops, the islands over the
  bridges, signposts, every signpost arrow's target and every chest · level
  pads · every challenge camera clear at 16:9 + 4:3 (and no furniture in a
  shot) · ice + the cold lake + bridges + floes · chutes always fall onto
  ice, the gondola clears the hill, the rim slides you home · scatter off
  everything, rim sealed · ten areas spread out). Driven with the REAL
  Player physics: all 15 trails walked, both chute rides (Big Sled Run
  79 m / 25 m drop ≈ 12 s; Tumble Run ≈ 7 s), the lift (≈ 15 s, off at the
  dismount), the lake bounce-back, ice coasting 3.3 m vs 0 on snow. All ten
  challenges screenshotted at 16:9 + 4:3.
- **YELLOW-TINT FIX (2026-10-08, Jeff's live report):** on High graphics
  the whole snow scene flickered/turned YELLOW (HUD fine). Cause: the
  EffectComposer persisted across regions while `<Effects snow>` changed
  Bloom's props, so R3F rebuilt the Bloom effect and re-appended it at the
  END of the chain (merged with the Vignette after SMAA) — that pipeline
  zeroed a colour channel (blue in the snow → yellow; red back on the
  island → cyan-green) until the graphics toggle remounted it. Fix:
  `Effects.jsx` keys the composer on the look (`snow` / `standard`), so a
  prop change is always a fresh, correctly ordered chain. Verified on the
  real Apple GPU through repeated island ↔ snow ↔ jungle ↔ farm ↔ lodge
  trips. RULE: never change an effect's props on a live composer — key it.
  Also tidied three reversed GLSL `smoothstep`s in the snow shaders.
- **Notes / TODO:** a live look on a real GPU + an iPad (snowfall density,
  the chute ride's feel + camera, gondola timing, bloom on the lamps).
  Penguin Colony's 4-option card covers its rows on a 16:9/4:3 screen (the
  card + framing are unchanged from before the rebuild). Farsi/Arabic for
  the new labels + Mills' new welcome. Pete (WanderingPete.jsx) isn't in
  this source tree — his checks still pass via `isPeteSpotOk` (now in
  snowTerrain.js); if Pete returns, wire him to the terrain height.

## DONE (2026-10-08) — FRACTION FARM REBUILT: a big, rolling, explorable farm
Jeff's brief: expand Fraction Farm to the Emerald Jungle's size, with
navigable terrain where the player DISCOVERS the challenges — not flat, large
rolling hills separating areas, each area themed to its challenge, polished
to the jungle's standard. The ten challenges' maths/stores/panels are
UNCHANGED; their stages moved onto level pads in themed areas. **543 → 552
checks (new FW1–FW9 in `src/dev/farmWorldChecks.js`; FA1/FA5/FE1/FG1/FH1/
FV1/FP1/SN1/MG2 updated for the new layout), all passing; vite build
clean.** NOT yet deployed.
- **The map (`src/data/farm/farmLayout.js`, single source of truth):**
  boundary fence ±142 / ±126 (`FARM_BOUNDS` 290 × 258); terrain modelled
  out to x ±186 / z ±170 so the hills roll on past the fence. You ARRIVE at
  `FARM_SPAWN [0, 106]` on the arrival green looking NORTH up the drive
  through the ENTRY ARCH (cattle grid, "FRACTION FARM" sign) — Mills
  welcomes you, the painted MAP BOARD shows the whole farm, the trophy
  cabinet stands west of the gate, the haybale gate home is just behind-right
  (`FARM_RETURN_PORTAL [8.5, 114.5]`). Themed areas (`FARM_AREAS`, labels
  show when near): **Farm Gate Shop** at the homestead (shop) · **Orchard &
  Packing Shed** (crate) · **Carrot Patch** (order) · **The Dairy** +
  milking shed (milk) · **Cattle Run** (roundup) · **The Old Sawmill** on
  the creek with a turning water wheel (plank) · **The Long Paddock**
  (fence) · **Grain Silos** + weighbridge (weigh) · **Glasshouse Gardens**
  (veggie) · **Market Green** with bunting + marquee (trade) — plus the
  Homestead (barn, farmhouse, silo, coop, tank, ute), **Windmill Hill**
  (16 m summit, the big sail windmill, a picnic spot), **Sheep Downs** +
  shearing shed, the **Duck Pond** + jetty, sunflowers, lavender, wheat,
  corn, a vineyard, hay meadows and gum belts. 17 graded TRACKS
  (`FARM_PATH_CTRL`), 10 signposts at the junctions, 3 bridges over the
  creek, 6 treasure-chest spots.
- **Terrain (`src/data/farm/farmTerrain.js`):** a 1 m height GRID (373 ×
  341) built once: `rawHeight` (named capsule/ellipse HILLS + gentle noise)
  → LEVEL PADS (`FARM_PADS`: superellipse pads with per-angle bank widths and
  a weighted bank blend; terraces can share a level via `levelOf`; the pad
  under you always wins) → GRADED TRACKS (each track's profile is smoothed
  from the padded ground, pinned on pads + at its ends, then run through a
  grade limiter (0.28) and carved with BATTER cones so cuttings/fills meet
  the hillside cleanly) → the creek + pond (knee-deep, soft banks kept off
  pads and tracks). The ground mesh is built from the SAME grid with the
  SAME triangle split as `terrainHeight`. Region hooks (as the jungle):
  layered `farmGroundHeight` (bridge decks), `farmSlideAt` (slopes steeper
  than `F_SLIDE_SLOPE` 1.05 slide — the steep hill faces), `farmSpeedAt`
  (wading `F_WADE_SPEED` 0.62), `farmIsSafe`, `cameraTerrainClamp`,
  `maxFrameDelta`, `arriveYaw: 0`. `challengePadY(key)` = the level a
  challenge stage stands on. Pure helpers shared with the scatter live in
  `src/data/terrainKit.js`.
- **Props + colliders:** `src/data/farm/farmProps.js` (deterministic
  scatter — apple/pear orchards, gums, oaks, poplars, willows, pines, liquid
  ambers; crops; round + square bales; rocks/logs/stumps; flowers/bushes/
  reeds/lilies — kept off tracks, pads, paddocks, fences, building
  `FARM_FOOTPRINTS` and every challenge camera corridor via `clearAt`).
  `farmColliders.js` was rewritten (vaultable paddock fences with gates,
  non-jumpable boundary, buildings, trees/rocks/bales/logs, bridge rails
  with `yMin`/`yMax`; the old challenge collider ids are kept).
- **Challenge cameras (`src/data/farm/farmCameras.js`):**
  `farmChallengeView(key, fov, aspect)` frames each stage pad-relative for
  the live aspect (16:9 and 4:3 verified with screenshots);
  `farmCameraCorridors()` / `inFarmCameraView()` keep scatter out of shot.
  Player.jsx's ten farm camera branches collapsed into ONE (`farmCamKey`).
- **Rendering (`src/game/FarmScenery.jsx` root + `src/game/farm/`):**
  `farmMaterials.js` (terrain material + procedural canvas textures: track,
  boards, barn red, weatherboard, corrugated iron (plain/rusty/red/green),
  wire, shingles, straw, drystone, wheat), `farmGeometry.js` (procedural
  trees with LOD, crops, bales, fence parts, animal rigs), `farmKit.jsx`
  (box/cylinder/rod/roof/window/ladder helpers), `FarmTerrain.jsx` (vertex-
  coloured ground incl. a patchwork-paddock rim, track ribbons),
  `FarmWater.jsx` (creek + pond surfaces, fish), `FarmFlora.jsx` (instanced
  trees/crops/undergrowth + the GPU grass field, cleared on challenge pads),
  `FarmFences.jsx`, `FarmBuildings.jsx` (barn, farmhouse, silos, coop,
  tractors, ute, water windmill, packing shed, sawmill + water wheel,
  milking shed, grain silos + weighbridge, glasshouses, shearing shed,
  troughs — each area merged by StaticBatch with a FAR LOD),
  `FarmLandmarks.jsx` (entry arch, map board, signposts, bridges, the big
  windmill, picnic, jetty, scarecrow, Market Green, the big liquid amber
  with kickable leaves, milk truck glb), `FarmAnimals.jsx` (instanced
  Holstein/Hereford cows, sheep, pigs, chooks, ducks, rabbits),
  `FarmAtmosphere.jsx` (late-afternoon sun that follows the player,
  butterflies, dragonflies, thistledown), `FarmStage.jsx` (see perf).
  `src/game/FarmGrass.jsx` (old paddock grass) is GONE.
- **Performance (SwiftShader counts, 800×470, arrival view):** High ≈ 915
  draws / 2.2 M tris, Low ≈ 430 / 0.71 M (the jungle: 1,090 / 3.0 M and
  500 / 1.1 M). Got there by: `FarmStage` (each challenge's 3D scene only
  MOUNTS within 120 m — was ~40 % of all draws), StaticBatch `farDist` (an
  area beyond 125 m draws as ONE untextured vertex-coloured mesh), region
  `badgeRange`/`drawRange` in Interactable (farm 55 m / 170 m — badges no
  longer float over the hills from across the map), and the haybale portal's
  blades instanced + bales batched (also on the island). DEV-only:
  `window.__FARM_ONLY = ["FarmTrees", …]` draws only those layers;
  `window.__cam` / `window.__scene` expose the camera + scene.
- **Verified headlessly:** all 17 tracks WALKED end to end with the real
  Player physics (tap-to-move waypoints, no stalls); all ten challenges
  started and screenshotted at 16:9 and 4:3; area + aerial + low-graphics
  screenshots; FW1–FW9: hooks/gate/safe spawn · jungle-sized + hilly ·
  every track walkable (rise ≤ STEP_UP per step) · a 0.5 m flood fill from
  the spawn reaches every challenge, the summit, signposts and chests ·
  level pads under all ten stages · every challenge camera clear (16:9 +
  4:3) · knee-deep water + bridges on every track crossing · scatter off
  tracks/pads, gates open, fences vaultable, boundary sealed · ten themed
  areas spread out.
- **Mills' welcome** now explains exploring (map board + signposts, the ten
  areas). **TODO:** a live `npm run dev` look on a real GPU + an iPad (frame
  rate, camera on the steeper hills, the far-LOD swap distance, grass
  density), Farsi/Arabic strings for the new labels + welcome lines, then
  deploy.

## DONE (2026-10-07) — EMERALD JUNGLE: the SEVENTH region, a jungle valley (LAND ONLY)
Jeff's brief (with four reference images — Mario Odyssey's Wooded Kingdom
giant-tree forest + sunbeams, an N64 palm jungle with a cobbled path, an N64
rock cliff with vines + leaf-topped poles, a mossy temple arch with a
stream): a GREEN portal from the main island to a forest/jungle world about
TWICE the volcano world, NOT flat — large tree-covered hills and "scalable"
areas; polished, exploration only (maths later). **535 → 543 checks (new
JG1–JG8 in `src/dev/jungleChecks.js`, wired into `runSystemChecks`), all
passing; vite build clean.** NOT yet deployed. Region id `emerald-jungle`,
name **"Emerald Jungle"** (`JUNGLE_NAME` in jungleLayout.js — rename there).
- **Gates:** `island-to-jungle` at `[-17, 31]` (the volcano gate's mirror,
  clear of every island collider) and the return gate on the arrival glade's
  SW edge (`JUNGLE_RETURN_PORTAL`), both `variant: "jungle"` → `JunglePortal`
  in Portal.jsx (mossy stone arch, GREEN `JUNGLE_SWIRL`). You arrive at
  `JUNGLE_SPAWN [0, 134.5]` on a rise LOOKING NORTH up the valley to the falls
  (`arriveYaw: 0`).
- **Layout (single source of truth) `src/data/jungle/jungleLayout.js`:** an
  oval VALLEY (≈256 × 336 m, bounds circle r 182) walled by forested RIM
  mountains (slide hook keeps you in); the northern ESCARPMENT up to a 16 m
  PLATEAU; HILLS (Canopy Hill 26 m with a spiral trail to the Canopy Lookout
  deck, Mossback Ridge 23 m — a long crest you can walk up onto the plateau,
  Fern Hill, Sunny Knoll, plateau rises + knolls); the RIVER from the
  WATERFALL (drops off the escarpment into the falls pool) down to the LILY
  LAGOON, the UPPER RIVER on the plateau, the TEMPLE STREAM out of the temple
  arch — ALL knee-deep (≤ 0.70 m): wade anywhere, slowed (`WADE_SPEED` 0.62).
  11 smoothed dirt TRAILS (flattened across, stones + ribbons), 4 BRIDGES
  (plank / stone / log ×2, arched decks you can also wade under) + the rope
  bridge. TEN reserved clearings `JUNGLE_SPOTS` (Palm Grove, Lily Lagoon,
  Sunny Knoll, Canopy Lookout, Mushroom Glade, Temple Ruins, The Great Tree,
  Redwood Hollow, Waterfall Pool, Sky Shrine) — flat, dry, middles OPEN.
  The terrain is a 1 m height GRID (`getJungleGrid`, 329 × 425) built once
  from `rawHeight` → path carving → clearing flattening → water carving; the
  mesh is built from the SAME grid with the SAME triangle split as
  `terrainHeight`, so what you see is exactly what you stand on.
- **LAYERED ground (new for this region):** `jungleGroundHeight(x, z, y)`
  takes the player's height — solid structures (stairs, landings, the temple
  block, ledges, mushroom caps) always count; THIN ones (bridge decks, leaf
  pads, lily pads, the treehouse deck, the spiral stair, the toadstool cap)
  only when at/below y + STEP_UP, so you can walk UNDER a bridge or the
  toadstool and stand ON it, and the spiral's windings overlap in plan.
- **Ways up (all driven headlessly with the REAL Player physics):** the
  WATERFALL STAIRS (40 stone steps against the cliff east of the falls → a
  landing onto the plateau); the Mossback ridge crest + trail-ridge onto the
  plateau; the VINE CLIFFS — push INTO a vine wall to climb (`climbAt` hook,
  `CLIMB_SPEED` 3.1 m/s, mantle over the lip, "climb" sound), either the full
  wall, or EIGHT zig-zag LEAF POLES (each a hop up) to a mid rock ledge and
  a second vine wall; the MUSHROOM GLADE — mushroom caps are DOMES
  (`domeCap`, crown at `top`, rim 0.45 lower, drawn to match) that BOUNCE you
  (`bounceAt` hook, steer by holding a direction, "boing" sound); the big red
  one's MEGA bounce (launch speed derived from the ledge height via
  `BOUNCE_GRAVITY`, which mirrors Player.jsx's GRAVITY) lands you on a high
  rock ledge, whose orange mushroom bounces you onto the GIANT TOADSTOOL (a
  thin cap you can also walk under); the GREAT TREE — a 57-step spiral plank
  stair round the trunk up through a hatch onto a 20 m TREEHOUSE deck (hut,
  railings) and a sagging ROPE BRIDGE east onto Mossback Ridge; the TEMPLE —
  two side flights onto its walkable roof; the CANOPY LOOKOUT deck.
- **Player.jsx (region hooks, only active where a region defines them):**
  layered `groundHeight(x,z,y)`; `slideAt` (cliffs + rim: slide down, no
  walking up); `climbAt`; `bounceAt`; `speedAt` (wading); colliders may carry
  `yMin`/`yMax` (the band your FEET must be in for it to block — railings at
  deck height, leaf poles only below their pad); airborne fixes; `devCam`
  (DEV-only debug camera, stripped from builds). sound.js gained `boing` +
  `climb`.
- **Rendering (`src/game/JungleScenery.jsx` + `src/game/jungle/`):**
  `jungleMaterials.js` (terrain material with a slope-based rock blend,
  foliage material with wind sway + leafy mottling + up-facing normals for
  double-sided leaves, water with flow/foam, waterfall streaks, sunbeams; all
  procedural canvas textures); `jungleGeometry.js` (procedural broadleaf /
  emergent / conifer / giant-redwood / palm trees with LOD + FAR variants,
  ferns, bushes, big leaves, flowers, mushrooms, reeds, rocks, lilies, logs,
  stumps, vine strips, grass tufts, rock masses); `InstancedChunks.jsx`
  (per-tile instanced meshes → frustum + shadow culling, `maxDist` fade for
  small things, `lodGeometry`/`farGeometry` distance swaps);
  `StaticBatch.jsx` (merges every static set-piece mesh by material, colour
  baked into vertex colours → ~40 draws instead of hundreds; animated parts
  stay outside); `JungleTerrain.jsx` (chunked ground, trail ribbons,
  distant ranges); `JungleWater.jsx` (river/lagoon surfaces, the waterfall,
  wade ripples); `JungleTrees.jsx` (≈2,230 trees + hanging vines);
  `JungleFlora.jsx` (GPU wrapping grass field — High 50 m / Low 32 m patch —
  plus undergrowth); `JungleSetPieces.jsx`; `JungleAtmosphere.jsx`
  (late-morning player-following sun, Redwood-Hollow sunbeams, pollen,
  fireflies, butterflies, birds, falling leaves). Labels (`NearLabel`) for the
  welcome sign, clearings and landmarks show only when you're near. World.jsx
  `isJungle` branch (sky dome r 640, fog 70/360) + path footprints.
- **Performance (SwiftShader counts, 800×470):** High ≈ 1,090 draws /
  3.0 M tris per frame at the arrival view (was 2,950 / 4.6 M before the
  batch + LOD pass); Low ≈ 500 draws / 1.1 M tris (Low: no tree shadows —
  canopy shade is baked into the ground colours — and half the ferns).
  For comparison Magma's arrival is 720 / 0.83 M (High) and 384 / 0.41 M
  (Low): the jungle is a forest, so it is heavier — **needs a live check on a
  school iPad/Chromebook before deploy.** DEV-only profiling: set
  `window.__JG_ONLY = ["JungleTrees", …]` before entering to draw only those
  layers.
- **Colliders `jungleColliders.js`:** tree trunks (rim decoration excluded),
  rocks, logs + stumps (jumpable), the temple colonnade + rubble, signposts,
  the Great Tree trunk/stair balustrade/deck railing/hut walls, bridge and
  stair railings (height-banded), lookout + falls-deck railings, leaf poles,
  the shrine stones + altar, the lagoon statue. Wired in
  `worldColliders.getColliders`.
- **Checks `runJungleChecks()`:** JG1 hooks + both gates + safe spawn +
  STEP_UP agreement; JG2 size (walkable land 2.07× Magma's); JG3 every trail
  walkable end to end as the player walks it (rise ≤ STEP_UP per 0.4 m, no
  slides, no colliders); JG4 a 0.5 m flood fill from the spawn reaches all
  ten clearings (incl. the plateau's Sky Shrine), the gate, the climbs' feet,
  the temple roof and both lookouts on foot; JG5 vine walls / leaf poles /
  every stair flight (walked as routes) / the spiral stair, hatch and rope
  bridge; JG6 mushroom bounces land on their targets, domes, knee-deep
  water, wading only when wet, lily pads; JG7 bridges span water (wade-under
  rails) + the escarpment face slides; JG8 ten open, flat clearings and no
  props on trails. Writing these found and fixed real bugs: an unclimbable
  first step on the Waterfall Stairs + temple flights, a mushroom ledge the
  bounce couldn't reach, too-steep trail sections (Sunny Knoll — now a
  switchback; the Canopy trail start; the Sky Shrine approach), a mushroom
  and a temple pillar standing ON trails, shrine stones across the trail, and
  clearings tilted by river banks.
- **Future (when the maths lands):** claim a `JUNGLE_SPOTS` clearing per
  activity (the Magma pattern: registry, stage frames, view corridor, hosts,
  trophy stand); Farsi/Arabic strings for the new labels; a live `npm run
  dev` look on a real GPU + an iPad (frame rate, the waterfall/sunbeam
  transparency, mushroom bounce feel, vine-climb camera), then deploy.

## DONE (2026-10-03) — MAGMA MULTIPLES: the TEN multiplicative challenges + trophy stand
Jeff's brief: ten challenges that let students PLAY with multiplicative
strategies (area model, doubling/halving, flexible factoring, ratio tables for
× and ÷ …), built on Di Siemon's big ideas and the research on multiplicative
thinking, hosted by the character glbs, plus a trophy stand. **501 → 535
checks (new `runMagmaChallengeChecks` in `src/dev/magmaChallengeChecks.js`:
MCF1–MCF4 + three per challenge), all passing; vite build clean.** NOT yet
deployed. Every challenge was driven in a headless browser (screenshots of
every phase) and through its REAL store (perfect play = 375, gold).
- **Research spine** (why these ten, in this order): Siemon's progression
  from equal groups → ARRAYS → regions/area → "for each" (Cartesian product
  + ratio) and the factor-factor-product idea; her mental strategies (double,
  ×10, think-of, factor) and the move from "groups of" to "times as many";
  Hurst & Hurrell's connected big ideas (the multiplicative structure of place
  value, the distributive property, the array, the inverse); the National
  Numeracy Learning Progression MuS5–MuS7; Fosnot & Dolk's models becoming
  tools (open arrays, ratio tables); Anghileri's high-level chunking for
  division (and remainders in context); the Mr Short / Mr Tall additive trap.
  The SCENE owns the maths, the bottom-docked card owns the input; students
  BUILD the structure (rows, cracks, slides, blasts, fusions, rows of pots,
  table columns, poured chunks, bones) and the consequence is the feedback.
- **The ten (trophy order = recommended order; host · stage):**
  1 **Column Rectangles** (Basalt Columns, Mr. Dawson) — arrays + factor
  pairs: −/+ the rows, N columns stand themselves up, leftovers glow red,
  Keep every rectangle, "That's all!" (turned = same rectangle; primes S3,
  squares S4, rich numbers S5; an early claim REVEALS the missing arrays).
  2 **Crack the Crystal** (Obsidian Grove, Ms. Mahoney) — distributive /
  area model: move a lava crack (or push it past the edge to GROW to the next
  ten), type each piece, then the total; facts → place value → grow (9 × 7 =
  10 × 7 − 7) → two cracks/four pieces (14 × 23) → mixed; tiles ≤ 360, else
  an open region. 3 **Tenfold Terraces** (NEW 9th clearing at P(80,155),
  Ms. Ewings) — the ×10 idea: seven stone terraces Th…th, a FIXED decimal-
  point orb, ◀ × 10 / ÷ 10 ▶ hop the digit stones, Lock, type; placeholder
  zeros fade while moving and drop in once said; round 4 is always the
  "3.5 × 10 ≠ 3.50" trap; S4 tens facts (30 × 40), S5 decimal facts
  (0.4 × 6). 4 **Halve & Double** (Geyser Flats, Mr. Heywood) — steam cuts
  the tile terrace and restacks it alongside (same tiles); chain chip
  16 × 25 = 8 × 50 = 4 × 100; Solve from an easy form (+10); slabs over 900
  tiles use a √-compressed aspect. 5 **Factor Forge** (Ember Forge, Robot)
  — hammer an ingot into a factor pair (primes won't break), fuse two by
  typing their product; +10 only for making a ten ON THE WAY (never the final
  fusion, so straight multiplication can't earn it), +15 final first try.
  6 **Flower Combos** (Fire Flower Garden, Trevor) — for each: predict the
  combos, then plant (one, "this flower in EVERY pot", "copy to every
  glow"); the array appears only as it's planted; S3 adds glows (layers),
  S4 the missing factor; adding the counts is named. 7 **Cart Tables**
  (Cinder Cones, Steve) — ratio table for × AND ÷: tap columns (3D tablets or
  the card), × 2 ÷ 2 × 10 ÷ 10 + −, carts fill in, the student types rocks;
  efficiency vs a BFS minimum (`cinderBestPath`), S4 division, S5 non-unit
  rates (4 : 18). 8 **Lava Channels** (Lava Lake Islet, Mr. Pearce) —
  division by chunking: pour 1/2/5/10/20/50 rows (or any number) from the
  cauldron into a channel d wide over the lava; the poured channel is a
  visible open ARRAY (cells drawn); over-pouring SPLASHES (−3); S4 remainders
  in context (rafts round up / full bags down / leftovers), S5 sharing
  (moulds). 9 **Grow the Dragon** (Dragon Bones, Ms. Brookes) — times as
  many: set the grown-up's bones from the baby's, Raise! — wrong proportions
  make a wonky dragon with the true one as a gold ghost; the add-the-same
  trap is detected and named; one retry; S3 shrinks (toy dragon), S5 say the
  factor first. 10 **Strategy Summit** (crater rim, Ms. Bacon) — the
  capstone (mirrors Aurora Lookout): three rune tablets, the same problem
  rewritten three correct ways (halve/double, make a hundred, split, round &
  adjust, tens, nines, ratio, chunked division); easiest +10, others +5, then
  do it (+15). The one stage filmed INWARD across the crater.
  Mills welcomes arrivals at the plaza (`magma-welcome`); the trophy stand
  (`magma-records`, trophy.glb, groupScale 4.2) is on the plaza's east edge;
  `MagmaTrophyGrid` (uiStore `magmaTrophyOpen`).
- **Framework (one place each):** registry `data/magma/magmaChallenges.js`
  (keys, hosts, STAGE FRAMES — each scene is authored in local coords, x
  right / +z toward the camera — camera views incl. optional `lift`, park
  spots, `inMagmaChallengeView` corridor, `TERRACE_GEOM`); pure logic
  `data/magma/<key>Challenge.js` + `magmaMath.js`; records
  `magmaRecords.js` (`mma-magma-<key>-best`, 375, LOCAL-ONLY); store
  factory `game/magma/createMagmaStore.js` (idle → intro → play →
  celebrate|feedback → done; `award/say/endRound`; state fields must never
  share a name with a verb — MCF3 guards it); stores
  `game/magma/stores/*`; `game/magma/magmaActive.js` (MAGMA_STORES,
  hooks, `exitMagmaExcept`) spread into `farmChallengeActive.js` and
  `interaction.js` (`magma-<key>-host` intercept); 3D
  `game/magma/MagmaChallengeStages.jsx` + `stages/*` (only the running
  scene renders, plus the permanent terraces); 2D `ui/magma/MagmaPanelShell
  .jsx` + `MagmaPanels.jsx` (reuses the Snowball Sums card parts); Player.jsx
  magma camera mode (parks + hides the player, camera in the stage frame).
  World-quieting: clearing labels hide, scatter/obsidian spires in the
  corridor shrink away, the lake obelisk and the dragon ribcage step aside
  for their challenges, hosts in shot hide. CSS: MAGMA MULTIPLES block at the
  end of index.css.
- **TODO:** live `npm run dev` look on a real GPU + an iPad (4:3 framing of
  each card, tap targets on ingots/tablets, the lava glare on the lake
  channel); Farsi/Arabic strings for all new text; a cloud completion path
  (bests are local-only like the snow world); the crater stays sealed —
  opening the rune gate after ten golds would be a natural reward.

## DONE (2026-10-02) — MAGMA MULTIPLES: the SIXTH region, a volcano / lava world (LAND ONLY)
Jeff's brief: a RED portal on the main island → a new volcano/lava world for
multiplicative relationships later; for now just the land — a large,
climbable volcano in the middle (crater you can't enter yet), paths around
lava (inspired by Mario 64's lava levels, but less lava / more paths), about
THREE times Fraction Farm. No characters, no maths yet. **494 → 501 checks
(new MG1–MG7 in `runMagmaChecks`), all passing; vite build clean.** NOT yet
deployed. Region id `magma-multiples`, name **"Magma Multiples"**
(`MAGMA_NAME` in magmaLayout.js — rename there).
- **Island gate:** `island-to-magma` at `[17, 31]` (open SE grass between the
  spawn and the Algebra moat, near the coast), `variant: "volcano"` →
  `VolcanoPortal` in Portal.jsx (basalt-rock arch, RED `LAVA_SWIRL`, glowing
  cracks, two flickering braziers). The same variant is the return gate,
  which sits on the arrival plaza's SW edge (`MAGMA_RETURN_PORTAL`) so it
  never blocks the first view; you arrive at `[0, 93.3]` LOOKING NORTH up
  the avenue at the volcano (new optional region field `arriveYaw`).
- **Layout (single source of truth) `src/data/magma/magmaLayout.js`:** round
  basalt landmass (shore r≈103–116, `WS = 1.12` world scale) in a LAVA SEA;
  33,800 m² of land = **2.93× the farm**. THE VOLCANO: r 48 at the foot,
  36 m tall, flat summit rim r 11–18, crater lava lake inside. A **5.5 m
  spiral SUMMIT TRAIL** (`trailRadius/trailHeight/trailPoint`, 2 turns,
  ~400 m, grade ≤ 0.18) is CUT INTO the cone (`inset`): ~5 m rock wall on
  the inside, a 0.6 m stone KERB + ~1.3 m drop on the outside — the
  mountain keeps a cone silhouette. Torches + bedded boulders line it; a
  beacon brazier marks the top. Lowland: a LAVA MOAT (grand stone bridge in
  the south, three hop-stones in the north), FOUR LAVA RIVERS on the
  diagonals (moat → sea) splitting the land into quarters, a RING ROAD
  (r 76) crossing each river on a different bridge (stone arch / wooden
  planks + rope / iron grate + chains / hexagonal basalt), spokes + outer
  arcs to **EIGHT reserved clearings** (`MAGMA_CHALLENGE_SPOTS`, paved
  discs r 7.5, middles kept OPEN): Basalt Columns (+ a climbable hex-column
  stair), Obsidian Grove, Geyser Flats (erupting steam vents + mud pots),
  Ember Forge (smithy, furnace, anvil, ore cart), Lava Lake Islet (checker
  causeway nod to SM64, obelisk, hop-stones out, LAVA FALLS off a cliff),
  Cinder Cones, Dragon Bones (a fossil ribcage you walk THROUGH), Fire
  Flower Garden. Plus scattered boulders / charred trees / lava pools /
  knolls / ring-road lanterns (deterministic scatter, kept off paths).
- **Terrain functions (all pure, all checked):** `magmaGroundHeight` (bridge
  decks → platforms → volcano (walls max-filtered 0.35 m so your BODY stops
  at the rock) → lava surface → a precomputed 1 m land grid that the mesh is
  built from), `magmaIsLava`, `magmaIsSafe`, `magmaSlideAt` (the bare
  volcano flank → slide outward), `landSD` (signed distance to lava).
- **Player.jsx — region hooks (only active where a region defines them):**
  `isLava` → touching lava never hurts: a "hot-foot" BOUNCE whose arc lands
  exactly on the last safe spot (`lastSafe`, re-checked every 0.4 m), with a
  smoke puff (`playerState.lavaHit`), a hint ("Ouch — hot lava!") and a new
  `lava` sound in sound.js; no colliders/walls mid-bounce (`lavaFlight`).
  `slideAt` → you can't walk UP the flank and you SLIDE down it (no jump
  while sliding) — the trail is the way up. `cameraTerrainClamp` → the
  follow camera rides up over the mountain instead of clipping into it.
  `maxFrameDelta` (1/15 s) → a frame hitch can't tunnel you through a kerb.
  `arriveYaw` (see above). ALSO (all regions): a teleport now clears any
  stale tap-to-move target (a touch player who tapped a portal used to keep
  walking toward that spot in the NEW region).
- **Rendering (`src/game/MagmaScenery.jsx` + `src/game/magma/`):**
  `magmaMaterials.js` (ONE animated lava shader — domain-warped fbm in world
  space, shared by sea/moat/rivers/lake/pools/crater; a UV-flow variant for
  falls + flank streams; rock material with a per-vertex `aGlow` emissive so
  lava BANKS and crater walls glow without lights; procedural canvas
  textures: cobbles, planks, grate, hex, checker, puffs, embers);
  `MagmaTerrain.jsx` (lava sea plane under everything; lowland grid mesh;
  the volcano meshed ALONG THE SPIRAL (rows = spiral angle) so walls/kerbs
  are crisp; crater bowl; cobbled trail/path ribbons + plazas);
  `MagmaBridges.jsx`; `MagmaSetPieces.jsx` (instanced props, all eight
  set-pieces, sealed crater gate, flank lava streams); `MagmaAtmosphere.jsx`
  (lava clock, a SUNSET key light that FOLLOWS the player so shadows work
  across the big map, crater point light, smoke plume, ember fountain,
  ambient embers (High only), distant volcano skyline + sea rocks, hot-foot
  puff). Tap-to-move taps hit the real terrain. World.jsx: `isMagma` branch
  (warm hemisphere, no global key light, per-region `fogNear/fogFar` 85/290
  and `skyTop`, SkyDome `radius` prop 470), ash footprints that follow the
  terrain height (Footprints gained an optional `heightAt`).
- **Colliders `magmaColliders.js`:** crater-lip ring (56 overlapping stones,
  hint "The crater is sealed — far too hot to enter… for now!"), rune-gate
  pillars, bridge rails, braziers, sign, boulders/trees/lanterns, every
  set-piece. Wired in `worldColliders.getColliders`.
- **Checks `runMagmaChecks()`:** MG1 hooks + both gates + safe spawn, MG2
  size ≈3× farm and mostly land, MG3 the trail climbs (≤ 1 cm rise per 4
  mrad, no steep/lava on it, tops out at 36 m, wall ≥ 2 m, kerb blocks,
  flank slides outward), MG4 crater sealed, MG5 no path crosses bare lava
  (bridges/causeway/hop-stone gaps ≤ 1.2 m/column stair ≤ STEP_UP), MG6 a
  flood-fill from the spawn reaches all clearings + the trail mouth + the
  gate ON FOOT, MG7 clearings open, no props on paths or in lava.
  The full climb was also driven in a headless browser with the REAL
  Player physics (tap-to-move along the trail): foot → summit, y 0 → 36.
- **Future (when the maths lands):** claim a `MAGMA_CHALLENGE_SPOTS` entry
  per activity (farm/snow pattern); the crater is the obvious capstone —
  open the rune gate (`CRATER_GATE`) and add a path down. Farsi/Arabic
  strings for the new labels. A live `npm run dev` look on a real GPU +
  an iPad (lava shader cost, ember counts, shadow follow-light) before deploy.

## DONE (2026-09-29) — SNOWBALL SUMS ROUND 2 (Jeff's feedback on the audit)
Nine points from Jeff after playing the audit build. **491 → 494 checks (new
SA6–SA8 drive the real stores), all passing; vite build clean; deployed.**
- **Bigger cards everywhere** — a round-2 CSS block at the end of index.css
  (`.snow-dock` card up to 980px, question 1.85rem, buttons/inputs larger,
  world chips 30px). Every intro is now TWO short steps + one example.
- **Rink** — no route preview (the arcs used to give the answer away): the
  card shows only "Total so far: +22 · 4 tiles" and a 🚀 Launch button; the
  hop arcs draw as the penguin actually hops.
- **Grove** — a wrong bundle/fix is a shake + "Try again!" (no points, same
  step: `missedThisPart`/`missNote`/`missAt` in the store).
- **Sled** — the sleds STAY where the student leaves them; a non-tens spot
  says "There's an easier position…" and misses the slide points (gold needs
  the tens number).
- **Meadow** — the typing step asks the ORIGINAL sum ("7 + 11 = ?") with the
  double as a hint underneath.
- **Cave** — the student's chosen way now actually plays (store `chosen`);
  if it wasn't the quick way, the quick way plays after it
  (`cavePhases`/`caveRunFor`), with "⬆ up: 4 steps" / "⬇ back: 47 steps"
  counters, so the difference is SEEN. The window spans both routes; the
  answer is never labelled on the wall before a run lands on it; the scenery
  mound in the cave mouth hides during the challenge.
- **Igloo Village — REBUILT as a manipulative.** No multiple choice: the
  student moves tens and ones from both igloos into the middle one (tap the
  3D rods/cubes, or "➡ a ten"/"➡ a one"), swaps 10 ones for a ten when the
  pile reaches ten ("🔄 10 ones → 1 ten", or tap the pile), then ✅ Done!
  (build 10 — lost if Done was pressed with 10+ ones unswapped), then types
  a + b (15). Logic: `villageSite`, `gradeVillageBuild`,
  `VILLAGE_BUILD_POINTS`/`VILLAGE_TOTAL_POINTS`. Tighter camera
  (`LATE_SNOW_VIEW.village`, new per-view `minDist`).
- **Lodge Yard — REBUILT.** The hundred-bead board "looked like a ratio". Now
  a COUNTING-UP board: a number line from the price's tens number to 100c;
  tap coins (1c 5c 10c 20c 50c) and each is a labelled jump ("+5c"); the
  card shows "Total so far: 65c + 5c + 10c = 80c"; past $1 glows red (take a
  coin back). "💰 Give the change" works only on exactly 100c (10 pts, 5 if
  it went past $1 on the way), then "5c + 30c — how much change is that?"
  (15). Logic: `YARD_COINS`, `gradeYardCount`, `yardTillAfter`,
  `fewestCoinsFor`, `round.lineMin`.
- **Aurora — REBUILT.** Strategy NAMES were unreadable for this age. A round
  now offers THREE big tiles, each THIS sum rewritten (47 + 29 →
  "47 + 30 − 1" / "40 + 20 + 7 + 9" / "47 + 20 + 9") — all correct — and asks
  "Which way is easiest?" (easiest 10, the others 5). The student then does
  the sum THEIR way, one step per line, typing the last. Each archetype
  builds `ways` + `alts`; `round.choices` = [{key,label,show,steps}]. No tile
  or last step may contain the answer (regenerated if it would). New tool
  "🐾 Count in ones" (9 tools). makeTen avoids 9s and doubles so "easiest"
  is never a coin flip.
- **TODO:** live iPad look at the bigger cards (4:3), Farsi/Arabic strings
  for all the new wording, a tap-target check on the village rods on touch.

## DONE (2026-09-28) — SNOWBALL SUMS YEAR-7 AUDIT (all ten activities)
Jeff asked for an audit of the ten snow activities with the students' age in
mind ("some aren't intuitive for this age"). Every activity was played in a
headless browser and screenshotted before and after. **486 → 491 checks
(new SA1–SA5 in `runSnowAuditChecks`), all passing; vite build clean.**
- **Question card docks at the BOTTOM** (`.farm-challenge-panel.snow-dock`,
  styles at the end of index.css). The top-docked card was covering the maths
  each scene writes in the world (Grove, Lodge Yard and Aurora sums were fully
  hidden). Every snow camera looks `SNOW_DOCK_LIFT × dist` below its activity
  (Player.jsx) so the scene rides up clear of the card. The HUD movement hint
  hides during a snow challenge.
- **Nothing stands in the camera's line.** `SNOW_CHALLENGE_VIEWS` +
  `inSnowChallengeView()` (snowLayout.js) define a corridor per challenge
  (all filmed from the south). While one runs: scenery props in it are not
  rendered (SnowScenery), host NPCs in it are hidden (Interactable
  `outOfShot`), the parked player avatar is hidden (Player), wandering
  penguins leave the colony, the rink sliders go during the rink, the sled
  prop/flags go during the sled. Keys come from `useActiveSnowChallenge()` /
  `activeSnowChallengeKey()` in farmChallengeActive.js.
- **Kid-sized cards** — shared `ui/SnowCardParts.jsx`: `SnowIntro` (2–4
  numbered steps + ONE worked example, no points maths), `SnowRoundHead`
  ("Round 3 of 15 · ⭐ 50"), `SnowWorking` (feedback as one step per line —
  every round now carries a `working` array in its logic file). Jargon gone
  from student text: friendly, overflow, decade, level twins, sound tool,
  brightest path, tokens.
- **Per activity:** Range — idle crates hidden mid-round, pole chip reads
  "2 to the crate · 4 spare". Rink — each queued push draws an arc on the ice
  (an empty number line) + "lands on N" ring/readout; unit ticks; plan shown
  as "+10 ×4 · +1 ×5". Grove — "which is closest to 8?", fixes are Take 2 off /
  Take 1 off / Just right! / Add 1 / Add 2. **Meadow — HOP-IT-YOURSELF**:
  students tap Hop / Hop back, then call "They match!" or "They can never
  match" (first call scores the +10; a wrong call is a nudge, not a dead end),
  and the "4 apart, only 2 hops" insight comes AFTER on the typing card;
  bigger balls, closer camera. **Sled — number line now increases to the
  RIGHT** (it ran backwards), the self-contradictory rope prediction is
  retired (round = slide 10 + gap 15), bigger ticks/labels, closer camera.
  Village — ten-blocks are ROD of ten unit cubes (same cube as the ones),
  stronger colours, chips "23 = 2 tens + 3 ones", Part B is two sentence
  rows ("Tens 20 + 20 = [ ]"). Colony — both rows share a left edge so pairs
  line up, face the camera, row-count chips; "double 6, then +1" wording;
  **a wrong pick no longer prints the total**. Cave — only the BACK half of
  the dome is drawn (the front wall hid every crystal), pale-ice crystals,
  "which way is quicker?", "steps". Lodge Yard — cents and $1 (answers
  accept "35c"), lit cream bead board with 10c…100c row labels, camera on
  the board. Aurora — EIGHT tools (🧊 Tens and ones added — splitAdd's
  scaffold was that strategy but the menu lacked it), each with a one-line
  example, and a round OFFERS only four (`lookoutOptionsFor`).
- **Deployed** from a fresh `vite build` (the old bundle was a hand-patched
  build; asset hashes changed). **Build gotcha:** vite resolves the PWA block
  in the source index.html (`../../manifest.webmanifest`, the apple-touch
  icon) and emits hashed copies into `dist/assets/` — after copying `dist`,
  put those two hrefs back to `../../manifest.webmanifest` and
  `../../icons/apple-touch-icon.png` and delete the two copied files.
- **TODO:** a live iPad look (4:3 framing of the bottom card), Farsi/Arabic
  strings for the new card text, the Cave's scenery mound sits inside the
  cave mouth (visible left of the crystals).

## DONE (2026-07-29) — WORLD-QUIETING pass + Snowball Range re-stage (teacher feedback)
From a live screenshot: the ten-frame crate was invisible behind its own area
label, four world chips competed with the panel, and Pip/Alby/Fern all kept
pulsing "Talk to me" mid-challenge. **482 checks still pass** (headless run
after the changes). NOT yet deployed; the vite build must be run on the Mac
(rollup/esbuild native binaries won't run in the Linux harness).
- **World quieting (all regions).** `game/farmChallengeActive.js` gained a
  `CHALLENGE_STORES` list + a NON-REACTIVE `isAnyChallengeActive()` safe to
  call from a `useFrame` loop. While ANY farm/snow challenge runs:
  `Interactable.jsx` hides every status badge (`quiet = modalOpen ||
  challengeActive`), stops the turn-to-face tracking (via a `quietRef` so the
  frame loop doesn't re-subscribe), forces `nearby={false}` so
  CharacterModel crossfades back to the RESTING clip instead of talk/wave,
  and fades the interaction pads to 0.05. Wildlife holds still too:
  `SnowScenery` `WaddlingPenguins` (waddle rock/bob zeroed) + `RinkPenguins`
  (the belly-sliders cross the Glide-by-Tens number line), and FarmScenery
  `WanderingCows` — the Round-Up's own task cows are a separate component and
  are untouched.
- **Area labels come down during a challenge.** The `SNOW_CHALLENGE_SPOTS`
  pills (SnowScenery) and ALL farm paddock labels (FarmScenery — was
  Veggie-Plot-only) hide while a challenge runs. The "Snowball Range" pill
  sat exactly in front of the ten-frame; this was the reported bug.
- **Snowball Range re-stage** (`SnowballRangeChallenge.jsx`): `CELL`
  0.62→0.82, `BALL_R` 0.26→0.34, `FRAME_Y` 1.7→1.95; the board is now a
  wooden surround around a LIT cream panel (`BACKING`, emissive 0.42) with a
  `LANTERN` box + pointLight on the crossbar, so white snowballs AND dark
  sockets both read in the twilight; sockets opacity 0.55→0.85; cells sit at
  z 0.24, bars 0.08, panel 0.02. The packed crates of ten moved to
  `STACK_X = -4.4` (clear of the widened frame) and their chip now shows the
  VALUE ("20 packed", not "1 crates of ten" — grammar bug). Spare-pile label
  only appears once balls land on it (`round0Rest`). `Player.jsx` `rangeMode`
  camera tightened (fit half-width 8.0→6.6, dist cap 24→20, min 10→9, look
  y 1.5→1.9, z −1.6→−2.4).
- **One place for the maths** (Jeff's call): the 3D scene owns it, the panel
  owns the input. The split readout under the row shows only while the
  divider is live; during typing the equation chip shows the TRANSFORMATION
  ("18 + 7 → 20 + 5"); the panel's splitting strip is now just
  "❄️ Round n/15 · score" + Throw + Quit, and the typing card asks "How many
  altogether?" instead of restating the sum.
- **TODO:** live `npm run dev` visual pass (lantern intensity vs the twilight
  key light, backing-panel glare, new camera framing on a 4:3 iPad, the
  frozen penguins mid-waddle looking odd if a challenge starts as one walks).
  A check asserting no world label renders while a challenge is active would
  be worth adding.

### Round 2 (same day) — PLACE VALUE MADE VISIBLE + fill-to-continue
Second screenshot: "47 + 4" floated above a frame holding SEVEN, with the 40
as four small brown boxes off to the left — nothing tied them together, and a
student could throw any split and move on. **482 → 483 checks (new SR4), all
passing.** Still NOT deployed.
- **Packed crates are now FULL TEN-FRAMES** (`PackedTenFrame`, `MINI = 0.3`)
  — the same 5×2 grid on the same lit backing as the open crate, all ten
  cells packed. 47 reads as four identical full frames + one holding 7, so
  tens and ones are visibly the SAME unit. Stacked two-wide growing upward
  hard against the open frame's stand (`packedPos`, `STACK_RIGHT`,
  `STACK_COLS = 2`) — up to 9 crates for a 90s start. The old brown-box
  `TenCrate` is kept ONLY for the idle dressing when no challenge runs.
- **The start number is bracketed** (`PackedTens`): a value chip on the wall
  ("40"), a value chip under the open frame ("7"), and a lit BRACE spanning
  both tagged "40 + 7 = 47". The running equation chip above is unchanged.
- **The ten-frame must be FILLED to continue** — new store status
  **`missed`** + `retrySplit()` + an `attempts` counter. A throw that doesn't
  complete the frame no longer advances: the gaps/bounced surplus show, the
  panel names the direction, and the divider comes back for another go.
  `submitSum` is unreachable from `missed`, so nobody states a total over an
  unfilled frame. **Part A's +10 lands on attempt 1 only** (`scored` flag;
  the label degrades to "❄️ Crate full — ten!" when unscored) so the max set
  score is still 375 and the split still measures whether they KNEW the
  complement — retries teach it rather than score it.
- **Aim preview after a first miss** (`TenFrame` `preview={attempts > 0}`):
  the sockets the live split WOULD fill light up blue as the divider moves,
  capped at the number of empties. First attempt stays a clean assessment;
  the retry is scaffolded ("three empty, I need three").
- **Checks:** new **SR4** drives the real store — a miss holds the round at
  score 0 with typing gated, `retrySplit` returns to splitting, the refill
  opens typing but banks nothing for Part A, and a first-throw fill on the
  next round still pays the full 25.
- **TODO (adds to the list above):** the brace + three chips are a lot of
  world text at once — check on a live look whether the "40 + 7 = 47" brace
  chip can drop once the wall + the two value chips are doing the work. The
  wall tops out ~4.2 m for a 90s start, taller than the frame; confirm it
  doesn't crowd the equation chip. The other nine snow challenges still show
  their own `SLOT_OVERRIDES` maxes — unchanged by this.

## DONE (2026-08-01) — PETE, the snow world's wandering local
Ambient life for Snowball Sums: a rigged character who strolls the open snow,
stops, throws a spin jump, and walks on. **483 → 485 checks (PT1/PT2), all
passing.** NOT yet deployed.
- **The glb was 15.9 MB / 206k tris / a 7.3 MB PNG** — 40× the other
  characters (180–430 KB). Re-exported through gltf-transform
  (`resample → prune → weld → simplify --ratio 0.06 --error 0.006 → resize
  1024 → webp → meshopt --level high`) to **341 KB / 12.4k tris**, in line
  with steve.glb (347 KB) and pip.glb (363 KB). Rig verified intact
  afterwards: 24 joints, JOINTS_0/WEIGHTS_0 present, all five clips still
  targeting all 24 nodes. Same extension set as the other characters
  (EXT_meshopt_compression + EXT_texture_webp + KHR_mesh_quantization).
  **Re-run that pipeline if Pete is ever re-exported from Meshy.**
- **Three-beat loop** (`game/WanderingPete.jsx`): `walking` → stroll to a
  random legal spot (Walking) → `idling` 3–5 s (Idle_6) → `spinning` ONE
  360_Power_Spin_Jump (LoopOnce + clampWhenFinished, beat length read from
  the clip's own duration) → walk on. **He never runs** — `run` is absent
  from `PETE_CLIPS` and PT2 asserts it stays absent.
- **Not an interactable.** No badge, no encounter, no collider — students
  walk straight through him. He's world texture, not content.
- **Where he may walk** (`snowLayout.js`): `PETE_WANDER` (±50/±38, inside the
  ±58/±46 bank) filtered by `isPeteSpotOk` — off the rink ice (he has no
  slide physics) and ≥ `PETE_CHALLENGE_CLEARANCE` (11 m) from all ten
  challenge clearings. `pickTarget` also rejects spots inside a snow collider
  and anything closer than 8 m (no twitchy micro-steps); a step that would
  enter a collider abandons the target rather than pushing through, and
  `MAX_WALK_MS` (22 s) frees him if he ever wedges.
- **Obeys the world-quieting pass:** while any challenge runs he stops dead
  and holds the idle clip.
- **`PETE_CLIPS` lives in `snowLayout.js`, not characterModels.js** — the
  latter reads `import.meta.env` so it can't be imported by the headless
  harness. characterModels spreads `PETE_CLIPS` into its `pete` entry.
- **Checks:** `runWanderingPeteChecks()` — PT1 samples 4000 spots and asserts
  every accepted one is on snow, off the ice and clear of all ten clearings
  (plus that enough spots remain that he isn't boxed in); PT2 the clip map.
- **TODO:** live `npm run dev` look — `modelScale` 1.54 and `rotationY` 0 are
  copied from the other Meshy characters and may need tuning (flip rotationY
  to Math.PI if he moonwalks); check the spin-jump doesn't sink him through
  the snow, and that the walk clip's foot speed roughly matches
  `PETE_WALK_SPEED` (1.15 u/s) or he'll look like he's skating.

### ROOT MOTION (2026-08-01, same day) — no more snap-back
Teacher feedback: Pete's spin jump was cut short and he slid back to where he
launched; the same slide happens on the PLAYER's jump. Both are the same bug —
**the clips travel, the game's position didn't.** New shared
`game/characters/rootMotion.js`. **485 → 486 checks (PT3), all passing.**
- **Measured** (decompress the glb first — the shipped ones are meshopt):
  Pete `360_Power_Spin_Jump` = **3.07 s**, Hips +262.7 → ~4.0 world units.
  Player jump = 0.90 s, Hips ~+220–237 → **~3.4–3.8 world units**. Walk / run
  / idle cycles carry NO root translation, so only the action clips matter.
  **main1.glb's travelling clip is the one named `Idle_4`** (its clip names
  are shifted off their content — already handled by its `clips` map).
- **`extractRootMotion(clip)`** finds the travelling track (named
  root/hips/pelvis/armature, else the furthest-travelling position track),
  copies out the horizontal offsets, then FLATTENS x/z in the track so the
  clip animates IN PLACE and can never move the body itself. **Height is left
  alone** — the hop is the arc and belongs to the animation. Returns
  `{trackName, duration, total, sample(t)}` (clamped at both ends), `null`
  for an in-place cycle. Mutates the shared clip ONCE, WeakMap-cached.
  **`rootMotionScale(obj, trackName)`** reads the bone parent's live world
  scale so the 0.01 armature scale × modelScale is never hardcoded.
- **Pete:** the spin beat is now driven by the action's OWN playhead
  (`action.time` vs `clip.duration`) instead of a guessed 1600 ms — that
  guess was the truncation. Position is carried along `sample(t)` rotated by
  his yaw, and a landing that would be inside a collider / off-limits simply
  isn't committed, so he can't spin into a snowbank.
- **Player (Jeff's call: travel, don't cancel):** `PlayerCharacter` strips the
  jump clip's travel and publishes the world-space step each frame on
  `playerState.jumpRootStep` (rotated by the new `playerState.facing`);
  `Player.jsx` applies it through the SAME clampToBounds → resolveCircle →
  STEP_UP path as walking, then clears it. So a standing jump now genuinely
  carries ~3.5 m forward and lands there, but a wall still stops you mid-leap
  and `jumpable` colliders are still dropped while airborne (fence vaulting
  unchanged). The welcome-screen preview passes `modeOverride`, which
  suppresses publishing entirely.
- **TODO — this one needs a careful live pass.** A standing jump moving 3.5 m
  is a real change to game feel: re-test the plateau stairs, the moat bridge,
  vaulting paddock/challenge fences, and that you can't jump THROUGH a locked
  portal gate or out past a boundary fence. If it proves too far, the honest
  dial is to scale `step` in PlayerCharacter's publish block (a third feels
  about right) rather than to re-cut the clip.

## DONE (2026-07-27) — SNOWBALL SUMS (S1–S2): the FOURTH region, a twilight snow world
> **2026-10-08:** the snow world's MAP (the flat 120×96 field, the rink
> bank, the NE slope bump, positions, lanes, cameras in Player.jsx)
> described in this and the following snow sections is SUPERSEDED by the
> rebuild — see "DONE (2026-10-08) — SNOWBALL SUMS REBUILT". The ten
> challenges' mechanics, stores and panels below are unchanged.
A new 120×96 region (SAME dimensions as Fraction Farm) reached via an IGLOO
portal on the island at `[-14,-25]` — on the Integer Dunes snow patch, just
EAST of the dunes, between Pip's clearing and the playground portal. Purpose:
room for TEN future in-world maths challenges (topics TBD). Built, vite-built
clean, and run through the FULL headless system checks — the suite reported
**448 before this session** (the documented "444" had drifted) and **453
after** (5 new SN checks), **all passing**. NOT yet deployed; the visuals want
a live `npm run dev` pass (aurora height/opacity, igloo doorway, lodge roof,
penguin waddle, trophy-cup seating on the glb).
- **Region:** `snow-sums` in `regions.js` (twilight sky `#3a3f6b`, flat
  ground); collider switch in `worldColliders.getColliders`; render + TWILIGHT
  lighting branch (`isSnow`: cool moonlit key `#bdcdff` from the NE, indigo
  hemisphere, darker `SkyDome top`) in `World.jsx`; blue-grey snow footprints
  everywhere off the rink (`isOnSnow` predicate).
- **Layout (single source of truth) `src/data/snow/snowLayout.js`:** spawn/
  return-portal/lanes/lodge-yard mirroring the farm's arrival pattern; the ski
  LODGE (glowing windows) as the barn analogue; **TEN reserved
  `SNOW_CHALLENGE_SPOTS`** (rink · igloo village · penguin colony · snowman
  meadow · Christmas tree grove · snowball range · ice cave · sledding slope ·
  lodge yard · aurora lookout), each an open clearing with an in-world label,
  checked in-bounds / ≥14 m apart / clear of colliders; igloos, snowmen,
  Christmas trees (+ distant ones past the fence), lamp posts, candy canes,
  ice-cave crystals, sled + flags, boundary ice-block bank (±58/±46,
  non-jumpable), snowy horizon peaks.
- **Colliders `snowColliders.js`:** border runs (non-jumpable) + `rinkBankColliders()`
  (ellipse-rim mounds, JUMPABLE, southern entrance gap) + lodge grid + props.
- **Scenery `game/SnowScenery.jsx`:** all primitive MARKERS for teacher glbs —
  snowmen (hat/scarf/carrot), decorated xmas trees (baubles + glowing star),
  igloos, the lodge, ice cave, sled; **WADDLING PENGUINS** (wander like the
  farm cows inside `PENGUIN_WANDER`, side-to-side waddle rock + bob while
  walking) plus TWO penguins that belly-slide back and forth across the rink
  (upright spin at each end); ANIMATED AURORA (3 additive rippling ribbons,
  fog-off), star field + low moon; the rink sheet (glassy ellipse + skate
  rings + bank mounds rendered FROM the collider list so visuals can't drift).
- **ICE RINK IS SLIPPERY (Player.jsx):** on the rink (`isOnIce`), input steers
  a persistent velocity (`iceVel`, `ICE_GRIP = 1.5 s⁻¹`) instead of driving
  displacement — momentum, drift and glide-to-stop; walking on carries your
  speed in; gliding stops during dialogues (`frozen` guard); camera-lock and
  facing follow the actual skate direction; jump carries momentum.
- **Igloo portal (`Portal.jsx` `IglooPortal` + `ICE_SWIRL`):** snow-block dome
  + entrance arch with the swirl glowing icy blue in the doorway, flanking ice
  crystals, `variant: "igloo"` handled in World.jsx.
- **Trophy stand — IDENTICAL to the farm's:** shared `game/TrophyStand.jsx`
  extracts the trophy.glb cabinet + the SELF-CALIBRATING 2×5 pigeonhole cup
  placement + grand-trophy-at-10-golds as `TrophyStandAssembly` (FarmScenery's
  own copy untouched). Snow stand at `[-11,43]` (north fence, west of the
  return portal), group scale 5.2, collider r3.6. **`data/snow/snowRecords.js`**
  defines the TEN trophy slots keyed to the challenge-spot ids (best keys
  `mma-snow-<id>-best`, placeholder max 375 each) and IMPORTS the farm's
  MEDALS/medalFor so thresholds can never drift. `ui/SnowTrophyGrid.jsx`
  (reuses the `.ftrophy-*` styles; uiStore `snowTrophyOpen`/`setSnowTrophy`;
  stand intercepted in `interaction.js`) shows the ten slots as "coming soon"
  until challenges land. Mills greets arrivals (`snow-welcome` in
  encounters.js + a `snow-welcome-sign` interactable).
- **Stale-check fixes (pre-existing failures surfaced by the full run):** FA2
  still asserted the farm gate was BEHIND the spawn (it moved to the west
  coast 2026-07-22) → now asserts the western haybale gate; FA6's expected
  farm-interactable list was missing `farm-chest` (added 2026-07-22) → added.
- **When building a snow challenge later:** claim a `SNOW_CHALLENGE_SPOTS`
  entry, rename its slot in `snowRecords.js` (+ real max score), write bests
  to `mma-snow-<id>-best`, and follow the farm pattern (pure logic in
  `data/snow/`, store in `game/`, 3D + panel, mode camera in Player.jsx,
  `runXxxChecks()` in systemChecks). NOTE: bilingual `translations.js` has no
  Farsi/Arabic entries for the new snow strings yet (falls back to English).

### The Snowball Range (SR, built 2026-07-28) — BRIDGING TO TEN
The FIRST Snowball Sums challenge, claiming the reserved **"range"** area
(south-east clearing, `[33, 36.5]`). Host is **Pip** at `snow-range-sign`
(pip.glb — island + snow never co-render, same sharing pattern as the farm).
Bridging to ten as a PHYSICAL SPLIT: a ten-frame snowball CRATE on a stand is
already partly packed (e.g. 8); the student holds a handful (e.g. 6) on a sled
and drags/taps a DIVIDER through the row to split it BEFORE the throw — the
first group arcs into the crate's empty sockets (filling it to the ten), the
rest lands on the spare pile. 8 + 6 is SEEN as (8 + 2) + 4. Under-fill leaves
the unfilled sockets glowing green; over-fill bounces snowballs onto a red
glow — the consequence IS the feedback.
- **A set = 15 rounds, 3/stage, 25 pts each (max 375):** S1 make ten
  (6–9 + single) → S2 through the teens (13–18) → S3 any decade (two-digit +
  single, e.g. 38 + 6 → 40 + 4) → S4 TWO-digit handfuls (47 + 15 → 50 + 12;
  the split is still "complement + rest") → S5 the century throw (93–98 + n
  crossing 100). Two-part Weigh-Station pacing: A) SPLIT exactly (+10 — the
  crate fills or it doesn't, direction named on a miss), B) TYPE the total
  (+15; `checkRangeSum` accepts the plain number). SOLUTIONS-FIRST generation:
  ones digit never 0, comp = 10 − ones, rest ≥ 1 — every round genuinely
  bridges; consecutive rounds never repeat a (start, add) pair. All integers,
  no float dust.
- **Files:** pure logic `src/data/snow/snowballRangeChallenge.js`
  (`generateRangeSet` / `gradeRangeSplit` / `checkRangeSum` / `rangeStageFor`);
  store `src/game/snowballRangeStore.js` (zustand; best in localStorage
  `mma-snow-range-best`; LOCAL-ONLY — no cloud completion path for snow yet,
  the farm's `reportFarmCompletion` is farm-specific); 3D
  `src/game/SnowballRangeChallenge.jsx` (upright 5×2 ten-frame crate, packed
  "crates of ten" stack for the tens, sled + divider + full-row drag surface
  (iPad-friendly), staggered arc throw, spare-pile tray, running sentence chip,
  ConfettiBurst); 2D `src/ui/SnowballRangePanel.jsx` (reuses the
  `.farm-challenge-*` / `.weigh-input-row` styles — NO new CSS).
- **Wired:** `snowLayout.js` (`RANGE_AREA`/`RANGE_FRAME_POS`/`RANGE_CRATE_POS`/
  `RANGE_VIEW_SPOT`/`RANGE_SIGN`), `snowColliders.js` (frame + crates + sign),
  `interactables.js` + `encounters.js` (`snow-range-challenge` fallback),
  `interaction.js` (intercept + the mutual-exclusion list now covers snow),
  `farmChallengeActive.js` (suppresses Press-E during snow challenges too),
  `Player.jsx` `rangeMode` (parks at `RANGE_VIEW_SPOT`, front-on camera on the
  crate, camShake on wrong answers), `World.jsx` + `App.jsx` render,
  `snowRecords.js` range slot renamed via new `SLOT_OVERRIDES` (max 375).
- **Checks:** `runSnowballRangeChecks()` — SR1 geometry/wiring (claims the
  range spot, Pip host, view spot clear), SR2 300-set fuzz (always bridges,
  5-stage arc, no repeats), SR3 grading/scoring/trophy lockstep. SN2's
  expected snow-interactable list gained `snow-range-sign`. Full headless run:
  the suite reported **449 before this session** (the documented "453" had
  drifted) and **452 after** (3 new SR checks), **all passing.** NOT yet
  deployed; wants a live `npm run dev` visual pass (crate
  height/camera framing, throw arc feel, divider hit-area on iPad).
  NOTE: bilingual `translations.js` has no Farsi/Arabic entries for the new
  range strings yet (falls back to English).

### The Ice Rink — Glide by Tens (RG, built 2026-07-28) — JUMP STRATEGY
The SECOND Snowball Sums challenge, claiming the reserved **"rink"** area —
the slippery rink itself becomes a giant **0–100 empty number line** etched
into the ice (decade ticks + numeral chips). Host is **Fern** at
`snow-rink-sign`, just outside the southern rink gate (fern.glb — island +
snow never co-render). A penguin waits on the START number and must glide to
EXACTLY the target (a fish bucket): the student PLANS a queue of pushes
(+10/+1, later −10/−1) with big buttons or the arrow keys (↑ +10 · → +1 ·
↓ −10 · ← −1, Backspace undoes), then presses GO and watches the penguin
skate the jumps one beat at a time (`RINK_PUSH_MS`), the running value chip
updating as each push lands. A +10 is a long lean; a +1 a waddling scoot.
- **A set = 15 rounds, 3/stage, 25 pts each (max 375):** S1 jump forward
  (+10/+1 only) → S2 jump back (−10/−1) → S3 OVERSHOOT forward (ones 8–9 —
  gliding an extra ten then stepping back wins; all four pushes unlock) →
  S4 overshoot back → S5 skater's choice (any direction/ones). Scoring:
  LAND exactly = 15; EFFICIENCY bonus (landed only) banded vs the fewest
  possible pushes (`minPushesFor`): exact = 10 🎯, within 2 = 6, else 3 —
  so 37→82 as +10 ×4, +1 ×5 (9 pushes) beats forty-five shoves, and the
  queue is capped (`RINK_MAX_QUEUE` 24) so all-ones is never a plan.
  SOLUTIONS-FIRST: diff ones digit never 0, start never a decade, the whole
  route INCLUDING the overshoot ten stays on 0–100. Reason cards name the
  optimal route ("38: −10 ×4 → …, overshoot, then step back!").
- **Files:** pure logic `src/data/snow/rinkGlideChallenge.js`
  (`generateRinkSet` / `minPushesFor` / `gradeGlide` / `glideStops` /
  `routeText`); store `src/game/rinkGlideStore.js` (zustand; best in
  localStorage `mma-snow-rink-best`; LOCAL-ONLY like the Range); 3D
  `src/game/RinkGlideChallenge.jsx` (etched line + ticks + numerals, start
  flag, fish-bucket target, primitive racing penguin with lean/waddle,
  running value chip, miss/target rings, ConfettiBurst); 2D
  `src/ui/RinkGlidePanel.jsx` (push buttons reuse `.plank-piece-btn`, queue
  chips reuse `.fc-value` — NO new CSS).
- **Wired:** `snowLayout.js` (`RINK_GLIDE_LINE` xMin 5 → xMax 27 at z 4,
  `rinkGlideX()` mapping, `RINK_GLIDE_VIEW_SPOT` [9.5, 8.5] on the ice off
  the sightline, `RINK_GLIDE_SIGN` [12.2, 14.8] off the ice by the gate),
  `snowColliders.js` (sign), `interactables.js` + `encounters.js`
  (`snow-rink-challenge` fallback), `interaction.js` (intercept + mutual
  exclusion), `farmChallengeActive.js`, `Player.jsx` `rinkGlideMode`
  (fence-style side-on camera from the SOUTH framing the whole line,
  distance from live fov/aspect; parks the player, jump/orbit off),
  `World.jsx` + `App.jsx` render, `snowRecords.js` rink `SLOT_OVERRIDES`
  (max 375).
- **Checks:** `runRinkGlideChecks()` — RG1 geometry/wiring (line on the ice,
  exact mapping, Fern off the ice, spot clear), RG2 300-set fuzz (stage
  configs, overshoot genuinely pays + fits the line, exact minPushes, no
  repeat trips), RG3 grading (optimal 25 / wasteful banded / miss 0 /
  illegal pushes rejected) + bands monotone + trophy lockstep. SN2's
  expected list gained `snow-rink-sign`. **452 → 455, all passing.** NOT
  yet deployed; wants a live visual pass (line/tick contrast on the ice,
  penguin glide feel, the two belly-sliding scenery penguins crossing the
  line mid-round — hide them during the challenge if they distract).
  NOTE: no Farsi/Arabic strings yet (falls back to English).

### Christmas Tree Grove — Light the Tree (GV, built 2026-07-28) — COMPENSATION
The THIRD Snowball Sums challenge, claiming the reserved **"pines"** area
(eastern grove). Host is **Alby** at `snow-pines-sign` (alby.glb — island +
snow never co-render). Compensation as the LAZY-SMART grab: a BIG light-up
tree (spiralling fairy lights + glowing star) needs, say, 29 more lights;
lights come in BUNDLES OF TEN (the box shows the coils + a slow pile of
loose singles). Grab the friendly pile (3 bundles = 30), the lot hangs in
one go, the extra light glows RED until it's unclipped and PINGS back into
the box: 47 + 29 = 47 + 30 − 1. Adds ending 1–2 flip the fix (hang the
tens, clip 1–2 more — green pulsing sockets show the gap); exact-tens rounds
need NO fix ("Perfect — done!"), punishing blind always-adjusting.
- **A set = 15 rounds, 3/stage, 25 pts each (max 375):** S1 near-ten singles
  (+8/+9) → S2 nine-ish bundles (ends 8–9, round UP + unclip) → S3 just-past
  bundles (ends 1–2, round DOWN + clip) → S4 choose the direction (mixed) →
  S5 traps (mixed + round 13 FORCED to an exact-tens add every set —
  `GROVE_PERFECT_ROUND_INDEX`). Trading-Post-style three-parter: A) GRAB the
  friendly pile (+10; wrong piles get the tedium named — "9 singles to clip
  one… at… a… time!"), B) PICK the fix from the −2…+2 ladder (+10;
  `GROVE_ADJUSTMENTS`), C) TYPE the total (+5). The 3D chip scaffolds the
  strategy: "47 + 30 = 77" then "77 − 1 = ?". Ones digits only ever
  0/1/2/8/9 so the friendly pile is never a coin flip; totals stay two-digit
  so the spiral never overflows. SOLUTIONS-FIRST, all integers.
- **Files:** pure logic `src/data/snow/groveLightsChallenge.js`
  (`generateGroveSet` / `gradeGroveGrab` / `gradeGroveAdjust` /
  `checkGroveTotal`); store `src/game/groveLightsStore.js` (zustand; best in
  localStorage `mma-snow-pines-best`; LOCAL-ONLY like the other snow
  stores; after a wrong grab the FRIENDLY bundles still hang so the student
  sees the quick way — Part B is always a ±2 fix); 3D
  `src/game/GroveLightsChallenge.jsx` (big tree + spiral `lightPos`, bundle
  box with coils + singles pile, red over-hung pulses, green gap sockets,
  the pinging spare light, ConfettiBurst); 2D `src/ui/GroveLightsPanel.jsx`
  (bundle + fix buttons reuse `.plank-piece-btn`; keys 1–3 / 1–5 — NO new
  CSS).
- **Wired:** `snowLayout.js` (`GROVE_AREA`/`GROVE_TREE_POS` [36, 16.5]/
  `GROVE_BOX_POS`/`GROVE_VIEW_SPOT`/`GROVE_SIGN` [39.5, 23]),
  `snowColliders.js` (tree + box + sign), `interactables.js` +
  `encounters.js` (`snow-pines-challenge` fallback), `interaction.js`
  (intercept + mutual exclusion), `farmChallengeActive.js`, `Player.jsx`
  `groveMode` (front-on camera on the tree), `World.jsx` + `App.jsx`,
  `snowRecords.js` pines `SLOT_OVERRIDES` (max 375).
- **Checks:** `runGroveLightsChecks()` — GV1 geometry/wiring, GV2 300-set
  fuzz (friendly grabs, ±2 fixes, the guaranteed perfect trap, two-digit
  totals), GV3 grading/scoring/trophy lockstep. SN2's expected list gained
  `snow-pines-sign`. **455 → 458, all passing.** NOT yet deployed; wants a
  live visual pass (spiral density vs the light count, ping arc, the grove
  spot label overlapping the big tree — hide it during the challenge if it
  clashes). NOTE: no Farsi/Arabic strings yet (falls back to English).

### Snowman Meadow — Level the Twins (ML, built 2026-07-28) — LEVELLING
The FOURTH Snowball Sums challenge, claiming the reserved **"snowmen"** area
(south-west clearing). Host is **"Frosty"** at `snow-snowmen-sign` — a
PLACEHOLDER `snowmen-host` character with NO glb configured (primitive body
until a teacher model lands; add it to `characterModels.js` like the old
milk/weigh hosts). Levelling turns a sum into a DOUBLE and attacks "the
numbers in a sum are fixed": two snowman TOWERS of stacked snowballs
(columns of ten — place value for free; hat + scarf + live count chips).
The KEY question comes first: "17 and 21 — how many must hop to make level
twins?" (the trap: the whole difference; the truth: HALF, because every hop
helps BOTH). Then the balls hop one beat at a time and the equation chain
grows overhead — **17 + 21 = 18 + 20 = 19 + 19** — every sum visibly equal,
the TOTAL never printed until the student computes the double. Twins earn
matching gold scarves.
- **A set = 15 rounds, 3/stage, 25 pts each (max 375):** S1 little twins
  (doubles to 10) → S2 teen twins (11–15) → S3 LEVEL TO A TEN (26 + 34 →
  30 + 30; means 20/30/40) → S4 big twins (16–35) → S5 "twin or not?" —
  round 13 is ALWAYS an ODD difference (`MEADOW_ODD_ROUND_INDEX`): twins are
  IMPOSSIBLE, "Can't make twins!" is the right call, and the reveal levels
  to near-twins (19 + 20 = double 19 + 1), linking levelling to
  near-doubles + parity. Scoring: A) predict the hop count or the parity
  call (+10, `MEADOW_MOVE_OPTIONS` 1–4 + can't; keys 1–5), B) TYPE the
  total via the double (+15). SOLUTIONS-FIRST (level ± half chosen first),
  counts kept 4–44 so the towers stay renderable.
- **Files:** pure logic `src/data/snow/meadowLevelChallenge.js`
  (`generateMeadowSet` / `gradeMeadowPredict` / `checkMeadowTotal` /
  `meadowCountsAfter` / `meadowChain`); store `src/game/meadowLevelStore.js`
  (zustand; best `mma-snow-snowmen-best`; LOCAL-ONLY); 3D
  `src/game/MeadowLevelChallenge.jsx` (towers in columns of ten, hopping
  ball with arc, growing chain chip, gold twin scarves, ConfettiBurst); 2D
  `src/ui/MeadowLevelPanel.jsx` (reuses `.plank-piece-btn` +
  `.weigh-input-row` — NO new CSS).
- **Wired:** `snowLayout.js` (`MEADOW_AREA`/`MEADOW_TOWER_LEFT` [-33.8,
  33.5]/`MEADOW_TOWER_RIGHT` [-30.2, 33.5]/`MEADOW_VIEW_SPOT`/`MEADOW_SIGN`
  [-28.2, 38.2]), `snowColliders.js` (towers + sign), `interactables.js` +
  `encounters.js` (`snow-snowmen-challenge` fallback), `interaction.js`
  (intercept + mutual exclusion), `farmChallengeActive.js`, `Player.jsx`
  `meadowMode` (front-on camera on the towers), `World.jsx` + `App.jsx`,
  `snowRecords.js` snowmen `SLOT_OVERRIDES` (max 375).
- **Checks:** `runMeadowLevelChecks()` — ML1 geometry/wiring, ML2 300-set
  fuzz (half-the-difference hops, conservation by construction, the odd
  trap at round 13 and ONLY there, chain helpers genuinely level), ML3
  grading (half scores / whole-difference trap labelled / parity calls both
  ways) + scoring + trophy lockstep. SN2's expected list gained
  `snow-snowmen-sign`. **458 → 461, all passing.** NOT yet deployed; wants
  a live visual pass (tower column spacing vs the meadow's scenery snowmen,
  hop arc, chain chip width on long S3 chains). NOTE: no Farsi/Arabic
  strings yet (falls back to English).

### Sledding Slope — The Roped Sleds (SL, built 2026-07-28) — CONSTANT DIFFERENCE + A REAL HILL
The FIFTH Snowball Sums challenge, claiming the reserved **"sled"** area —
and the snow world's FIRST TERRAIN: the NE corner now has a real hill.
`snowLayout.js` `SLOPE` + `snowGroundHeight(x,z)` — a smooth 0→1→0 bump
(smoothstep both axes, crest near [54, −38], peak 2.8 m) that falls back to
ZERO before every zone edge, so the flat world, the boundary bank and every
other challenge area are untouched. `regions.js` snow-sums `groundHeight`
now points at it (SN1's flat-point assertion still holds); walking/jumping
just work (per-frame rise ≪ STEP_UP). `SnowScenery` gained a `SlopeHill`
draped mesh (subdivided plane, vertex heights from the same function,
+3 cm skirt so it never z-fights the flat sheet) and the sled prop / course
flags / spot labels now sit ON the ground via snowGroundHeight. Host is
**"Flake"** at `snow-sled-sign` — placeholder `sled-host`, no glb yet.
- **The mechanic:** two sleds sit on a ZOOMED number window etched down the
  run (unit ticks, bold labelled decades — values increase DOWNHILL), roped
  together — **the rope IS the difference** (a taut gold bar whose length
  visibly never changes). Three parts: A) PREDICT a rope thought-experiment
  (+10): "both sleds slide down 2 — the gap?" vs "ONLY the front sled slips
  down 1 — the gap?" answered bigger/same/smaller (both-movers → same,
  one-movers → it changes — so "same" can't be button-mashed); B) SLIDE the
  pair ±1 (buttons or arrows, both sleds + rope + live pair chip move
  together: 83 − 29 → 84 − 30) until the BACK sled rests on ANY decade,
  confirm with RACE! (+5; wrong resting spots reveal the friendly pair);
  C) TYPE the difference (+10) → the pair TEARS down the hill, rope taut,
  confetti at the runout (`SLED_RACE_MS`).
- **A set = 15 rounds, 3/stage, 25 pts each (max 375):** back sled ends 9
  (slide down 1) → ends 8/1 (choose the direction) → ends 1/2/8/9 both ways
  → bigger numbers (decades to 70, minuends to 97) → traps: round 13's back
  sled is ALREADY on a decade (`SLED_FRIENDLY_ROUND_INDEX`) — zero slides is
  the right move. SOLUTIONS-FIRST (decade − shift), gaps 11–35, slides
  capped (`SLED_MAX_SLIDES` 12, so ±10 alternate decades stay reachable).
- **Files:** pure logic `src/data/snow/sledSlopeChallenge.js`
  (`generateSledSet` / `sledScenarioAnswer` / `gradeSledPredict` /
  `gradeSledSlide` (any decade counts) / `checkSledDiff`); store
  `src/game/sledSlopeStore.js` (best `mma-snow-sled-best`; LOCAL-ONLY); 3D
  `src/game/SledSlopeChallenge.jsx` (slope-following ticks/sleds/rope via
  snowGroundHeight, surface-tilted sleds, race animation); 2D
  `src/ui/SledSlopePanel.jsx` (reuses `.plank-piece-btn` +
  `.weigh-input-row` — NO new CSS).
- **Wired:** snowLayout (`SLOPE`/`snowGroundHeight`/`SLOPE_LANE`/
  `SLOPE_VIEW_SPOT` (on the flat)/`SLOPE_SIGN`), regions.js, SnowScenery
  (SlopeHill + grounded props), snowColliders (sign), interactables +
  encounters (`snow-sled-challenge` fallback), interaction (intercept +
  mutual exclusion), farmChallengeActive, Player.jsx `sledMode` (side-on
  camera framing the run IN PROFILE — the hill's rise is the picture),
  World + App, snowRecords sled `SLOT_OVERRIDES` (max 375).
- **Checks:** `runSledSlopeChecks()` — SL1 the hill (zero everywhere it
  must be, peak at the crest, region wiring, run rises >1.5 m), SL2 300-set
  fuzz (decade shifts, rope scenarios, the friendly trap at 13 and only
  there), SL3 grading/scoring/trophy. SN2's list gained `snow-sled-sign`.
  **461 → 464, all passing.** NOT yet deployed; wants a live visual pass
  (hill shading/seam, sled tilt sign, tick density on wide gaps, footprints
  don't render on the hill — they stamp at y 0 — acceptable or exclude the
  zone from the footprint test). NOTE: no Farsi/Arabic strings yet.

### THE FINAL FIVE (VG/PC/IC/LY/AL, built 2026-07-28) — SNOWBALL SUMS COMPLETE
All TEN snow challenges now exist. The last five land together, ALL with
PLACEHOLDER hosts (no glbs → primitive bodies; add each characterId to
`characterModels.js` when teacher models arrive): **Bloc** (`village-host`),
**Pippin** (`colony-host`), **Glim** (`cave-host`), **Cocoa** (`yard-host`),
**Nova** (`lights-host`). Shared wiring pattern throughout (sign intercepts,
mutual exclusion, farmChallengeActive, snowRecords SLOT_OVERRIDES max 375,
best keys `mma-snow-<id>-best`, LOCAL-ONLY, reused `.farm-challenge-*` /
`.plank-piece-btn` / `.weigh-input-row` CSS — nothing new). Player.jsx adds
ONE shared mode for the five (`lateSnowMode` priority pick + a
`LATE_SNOW_VIEW` framing table — front-on south camera each; the Lookout's
aims HIGH so the sky owns the frame).

- **Igloo Village — JOIN THE IGLOOS (VG, `village`) — split strategy.**
  Ten-blocks + one-blocks on two stands; A) predict the ones OVERFLOW (+5),
  B) type the tens wall AND the RAW ones pile (13, not 3!) (+5+5), C) type
  the total (+10) while blocks fly like-with-like and ten ones SNAP into a
  fresh gold ten-block (the regroup, physical). Round 13's ones make
  EXACTLY ten (`VILLAGE_EXACT_ROUND_INDEX`). Files:
  `villageSplitChallenge.js` / `villageSplitStore.js` /
  `VillageSplitChallenge.jsx` / `VillageSplitPanel.jsx`.
- **Penguin Colony — PAIR THE PENGUINS (PC, `colony`) — doubles +
  near-doubles.** Two rows of cheap 2-mesh penguins pair off (glowing rings
  one beat at a time; the odd one glows gold). A) "which double is hiding?"
  — 4 generated forms, ANY true form scores (+10: 7+8 accepts BOTH double 7
  + 1 and double 8 − 1); B) type the total (+15). Round 13 is a
  DIFF-2 pair (`COLONY_MIDDLE_ROUND_INDEX`): one penguin WADDLES across →
  double the middle (levelling's little sibling). Grows to 24+25…38+39.
  Files: `colonyPairsChallenge.js` / `colonyPairsStore.js` /
  `ColonyPairsChallenge.jsx` / `ColonyPairsPanel.jsx`.
- **The Ice Cave — LIGHT THE CRYSTALS (IC, `cave`) — think-addition.** A
  DARK half-dome cave mouth (`CAVE_DOME`) swallows the back of the clearing;
  a numbered crystal wall spans the round's window. A) count UP or count
  BACK? (+10 — fewer glows wins, never a tie); B) the crystals glow one
  beat at a time (cyan up / amber back, gold landing ring) and the answer
  is read TWO WAYS: how-many-glows (up) vs where-you-land (back) — both
  a − b (+15). Round 13 is a LONG count-back (`CAVE_LONG_ROUND_INDEX`).
  Files: `caveCrystalsChallenge.js` / `caveCrystalsStore.js` /
  `CaveCrystalsChallenge.jsx` / `CaveCrystalsPanel.jsx`.
- **The Lodge Yard — COCOA CHANGE (LY, `lodgeyard`) — friends of 100.** The
  cocoa STALL (striped awning, steaming mug — the trading-post analogue)
  plus a HUNDRED-BEAD board (10×10; price = cocoa-brown beads, change =
  gold): pay with a 100-token and count UP — A) the ones hop to the next
  ten (+10), B) the tens hop to 100 (+5), C) the whole change (+10) — rows
  visibly completing ("friends of 10 make friends of 100"). Round 13 is ON
  a ten (ones hop ZERO), round 14 in the 90s (tens hop ZERO). Files:
  `lodgeYardChallenge.js` / `lodgeYardStore.js` / `LodgeYardChallenge.jsx` /
  `LodgeYardPanel.jsx`.
- **Aurora Lookout — THE STRATEGY PICKER (AL, `lights`) — the capstone.** A
  raised wooden VIEWING DECK (platform + rail + telescope) faces shimmering
  aurora pillars framing the sum written in the sky. A) pick the TOOL from
  all seven (`LOOKOUT_STRATEGIES`: bridge/jump/comp/double/countup/slide/
  friends) — the BRIGHTEST path +10, any SOUND tool +5, unsound 0; B)
  execute against a one-line scaffold in that strategy's language (+15).
  Eight problem ARCHETYPES on a FIXED 15-round schedule
  (`LOOKOUT_SCHEDULE` — every archetype in every set; sound sets never
  contain the brightest). Files: `auroraLookoutChallenge.js` /
  `auroraLookoutStore.js` / `AuroraLookoutChallenge.jsx` /
  `AuroraLookoutPanel.jsx`.
- **Checks:** `runVillageSplitChecks` / `runColonyPairsChecks` /
  `runCaveCrystalsChecks` / `runLodgeYardChecks` / `runAuroraLookoutChecks`
  (a shared `lateSnowWiring` helper; 3 checks each: geometry/wiring,
  300-set fuzz, grading/scoring/trophy lockstep). SN2's expected snow
  interactables now list ALL ELEVEN signs + the stand. **464 → 479, all
  passing.** NOT yet deployed; the five want a live visual pass (block-fly
  timing, penguin row widths vs the wandering scenery penguins, cave dome
  darkness vs the twilight, bead board angle, aurora pillar opacity).
  NOTE: no Farsi/Arabic strings yet (falls back to English).

## DONE (2026-07-28) — THE LODGE INTERIOR (CB): the FIFTH region, behind an ajar door
A large (60×44) LOG-CABIN GREAT ROOM — the warm inside of the Snowball Sums
ski lodge — entered through an AJAR DOOR on the lodge's front. The door
rests slightly open with firelight in the crack and SWINGS WIDE as the
player approaches (both sides — SnowScenery `LodgeDoor` + the cabin's
`AjarDoor`), so stepping through feels like walking INTO the cabin.
DOOR-TO-DOOR travel: portals gained an optional `arrive: [x, z]` (handled
in Player.jsx's portal loop — overrides setRegion's spawn teleport), so you
land just inside/outside the matching doorway, never across the map. The
"cabindoor" portal variant draws NO swirl (World.jsx renders null — the
doors ARE the visuals).
- **Region `cabin` in regions.js** ("The Lodge"): rect bounds, flat plank
  floor, deep warm-brown skyColor (`#241a12` — the open-top dollhouse view
  reads as rafters lost in shadow; NO ceiling so the third-person camera
  works unchanged). FIRELIGHT lighting branch (`isCabin` in World.jsx):
  warm dim key + warm hemisphere; the fire + candles carry the local glow.
- **Layout (single source of truth) `src/data/cabin/cabinLayout.js`:**
  spawn just inside the south door; the stone WOODFIRE on the north wall
  (animated: flickering cone flames + a flickering warm pointLight, ember
  bed, crossed logs, mantel with mugs); hearth rug; a LONG dining table
  with benches; two round side tables with stools; three bookshelves with
  generated book spines; icy twilight WINDOWS on every wall; breathing
  CANDLES; a firewood basket — and a separate BEDROOM in the SE corner
  behind plank interior walls with its own doorway (bed + pillow +
  blanket + headboard, wardrobe, bedside table, rug).
- **Colliders `cabinColliders.js`:** log-wall runs sealed on all four sides
  except the south doorway gap; bedroom walls sealed except their doorway;
  fireplace/tables/shelves/bed/wardrobe solid. `worldColliders.getColliders`
  gained the cabin case.
- **Pip hosts FIRESIDE ADDITION** (`cabin-pip` interactable by the hearth,
  pip.glb — the cabin + island never co-render): a plain curriculum
  mathsChallenge encounter `cabin-addition` → `{ stage: "stage3", topicId:
  "number-facts", skillId: "addSubTo20", questionCount: 5 }` (adaptive
  difficulty; swap the skillId later for harder sets). No interception —
  the default encounter path runs it.
- **Files:** `data/cabin/cabinLayout.js` + `cabinColliders.js`,
  `game/CabinScenery.jsx`; wired through regions.js (both portals +
  `arrive`), Player.jsx (arrive support), World.jsx (isCabin lighting +
  render + cabindoor variant), SnowScenery.jsx (the lodge's flat door
  replaced by the animated `LodgeDoor`), interactables.js + encounters.js.
- **Checks:** `runCabinChecks()` — CB1 region + door-to-door pairing (arrive
  points in-bounds, off the trigger radii — no bounce loops), CB2 walls
  sealed at 0.5 m sampling + doorways walkable + Pip's stage/topic/skill
  verified against the LIVE curriculum registry, CB3 furniture placement
  (fire on the north wall, bed in the bedroom, Pip fireside). **479 → 482,
  all passing.** NOT yet deployed; wants a live visual pass (log-course
  seams, fire flicker rate, door swing feel, window glow, camera inside the
  bedroom). NOTE: no Farsi/Arabic strings yet (falls back to English).

## DONE (2026-07-22) — Teacher-visibility fixes + task navigation compass (session)
Portal→game sign-in, farm cloud completion for ALL signed-in play, local-progress
backfill, and an in-world navigation compass. Built + esbuild-parsed; the compass
routing + angle math are headless-tested (22/22) but NOT yet run through the full
systemChecks, and the compass VISUAL wants a live `npm run dev` look. Deployed
(build → copy `dist` → push website).
- **Load-screen auto sign-in (`ui/CharacterCreator.jsx`):** reads `?code=` (or
  `?student=`) from the URL, pre-fills the code field AND auto-registers on mount
  (`useCloud.registerWithCode`), showing "✓ Signed in as …". The website student
  dashboard "Play" link now carries the code, so a student launched from the portal
  signs into the game with no second login. `handleStart` skips a duplicate sign-in
  if already registered with that code.
- **Farm completions upload for ALL signed-in play (`cloud/farmCompletion.js`):**
  `reportFarmCompletion` no longer requires an active teacher task — it uploads a
  completion for any registered student who finishes a farm set (tagged with the
  task if one matches, else `missionKind:"free"`). New shared `buildFarmRecord`.
- **Local-progress backfill on sign-in (`cloud/farmCompletion.js` +
  `cloud/cloudSession.js`):** new `syncLocalFarmBests()` runs after
  `registerWithCode` → `loadAssignments()` (dynamic import, fire-and-forget). Reads
  each `mma-farm-<id>-best` and uploads any best not yet synced, so farm trophies
  earned locally (before signing in) reach the teacher. De-dup via an
  `mma-farm-synced:<challenge>` high-water marker (also written by
  `reportFarmCompletion`) so nothing uploads twice and only improvements re-sync.
- **Task navigation compass (`data/taskCompass.js` + `ui/TaskCompass.jsx`, wired in
  `ui/HUD.jsx`, styles `.hud-compass` in `styles/index.css`):** a top-centre arrow
  that points the player to their current teacher task — first to the portal for the
  task's region (island-1 is the hub; schoolyard/farm are leaves routed via the
  hub), then to the challenge sign / NPC once in-region, with a live distance +
  "You're here". Multiple tasks follow `assignedAt` order (earliest first) and
  advance as each completes (`isFarmTaskDone` / `completedMissions`).
  `taskCompass.js` is pure: `taskTarget`, `nextWaypoint`, `compassAngle` (from
  Player.jsx's camera basis — 0 = ahead/up, +ve = clockwise), `planRoute`. Reads
  live `playerState.x/z/camYaw` each frame via rAF; hidden when no tasks outstand.
- **TODO:** add `runTaskCompassChecks()` to `systemChecks.js`; live visual pass on
  the compass (placement/size/rotation feel); consider aiming at the activity
  `*_AREA` centre instead of the sign, and an "arrived" pulse.

## DONE (2026-07-22) — Fraction Farm challenges are TEACHER-ASSIGNABLE (cloud completion)
Farm challenges were LOCAL-ONLY (localStorage bests, no cloud). They can now be
set as Adventure tasks from the Teacher Platform, show an in-world objective, and
write a CLOUD completion tagged with the task id so the teacher portal tracks who
finished. **Additive + esbuild/parse-checked only — NOT yet run through the full
headless checks or a `npm run dev` visual pass. Do both before relying on it.**
- **Assignment shape:** an `adventureAssignments` doc with `location:"farm"` +
  `challengeId` (fence/roundup/order/crate/milk/weigh/trade/veggie/plank/shop)
  instead of an NPC+topic. Written by the website `createAdventureTask` /
  `updateAdventureTask` (a farm branch that skips NPC/topic validation). No new
  Firestore rules — it's the same `adventureAssignments` collection.
- **Read path:** `src/cloud/cloudSession.js` `loadAssignments()` now splits farm
  tasks (`location==="farm"`) out of the island/schoolyard set (so they DON'T go
  through `setRuntimeMissions`/the NPC chain), stores them in `farmTasks`, and
  exposes `farmTaskFor(challengeId)`. `farmTasks` cleared in `clearSession` + the
  early-return.
- **Objective:** new pure `src/data/farm/farmTaskObjective.js` (`FARM_TASK_META`
  keyed by challengeId + `farmObjectiveText`). `src/ui/HUD.jsx` reads
  `useCloud(s=>s.farmTasks)` and OVERRIDES the guidance line
  (`guidanceText`) with the farm objective for the first active farm task that
  isn't locally done — "Find Pip to complete the Fence Challenge in Fraction Farm".
  (Farm signs bypass the NPC/teacher dialogue path in `interaction.js`, so the
  objective is surfaced via the HUD, not NPC dialogue.)
- **Completion write:** new `src/cloud/farmCompletion.js`
  `reportFarmCompletion(challengeId, score, rounds)` — no-op unless
  `useCloud.mode==="registered"` AND there's a `farmTaskFor(challengeId)`. Builds a
  `normaliseResult` record (`missionKind:"teacher"`, `taskId`=assignmentId,
  `percentage`=score/`FARM_MAX_SCORES[id]`, `passed:true`) and calls
  `useCloud.saveAttempt` — REUSING the normal achievements + adventureAttempts
  path unchanged (the mapper already emits `taskId`/`adventureTaskId`, so the
  portal matches farm completions like maths tasks). Writes a local marker
  `mma-farm-task-done:<assignmentId>` (via `markFarmTaskDone`; `isFarmTaskDone`
  read by HUD) so the objective clears for that student. "Done" = finishing a set
  (any score), per teacher choice. Each of the 10 stores calls it on ONE line
  right after `writeBest(score)` in the terminal `next()` branch
  (`reportFarmCompletion("<id>", score, <ROUNDS_PER_SET const>)`).
- **Portal side (website repo):** Set Adventure Task's Fraction Farm tab now sets
  these; Manage Tasks renders them (🚜 challenge name + host). Number Island
  character wording changed to Pip = Addition & Subtraction facts / Alby =
  Multiplication facts / Fern = Division facts — **portal display only, no game
  change** (the actual assignable topic/dropdown is unchanged).
- **Checks TODO:** `runCloudChecks` has an assertion that a normal attempt keeps
  `taskId` null — still true (farm path is separate/inert in the headless env), so
  the 444 should still pass, BUT add a dedicated farm-task check
  (finished set + active task ⇒ record carries `taskId`/`adventureTaskId`) and a
  challengeId-lockstep check (the 10 keys match across `FARM_BEST_KEYS`,
  `FARM_MAX_SCORES`, `FARM_TASK_META`, and the portal list).

## DONE (2026-07-22) — EALD bilingual + feedback batch + stuck-key fix
Built, esbuild-parsed (all changed files) and DEPLOYED 2026-07-22 (build → copy
`dist` into `mathstools-main 2/game-platforms/mills-maths-adventure` → push the
website repo). Interpretation notes where a request was open-ended are flagged.

- **Bilingual EALD system (`src/i18n/`)** — offline English + Farsi/Arabic.
  `translations.js` is a dictionary keyed by the EXACT English string (missing
  keys fall back to English, so partial coverage is always safe). `i18n.jsx`
  exports `LANG_ORDER`, `LANG_LABEL` (own name + English in brackets),
  `RTL_LANGS`, `useLang()`, `translate()/t()`, the `<Bi>` block component, and
  `LanguageSelector` (now a `<select>` dropdown, `compact` variant for the ⚙
  menu; blurs on change). `BilingualLayer.jsx` is a global auto-translator: a
  TreeWalker + MutationObserver (childList/subtree/characterData only, rAF-
  debounced) that rewrites matching text nodes in place and marks the parent
  (`data-bi-en`, `dir=rtl`, `lang`); the English original is drawn underneath via
  CSS `[data-bi-en]::after`. It NEVER adds/removes nodes and skips
  INPUT/TEXTAREA/SELECT/CODE/.bi. Rendered in both App return paths.
- **Language = dropdown** (feedback #1). `LANG_LABEL` = `English` /
  `فارسی (Farsi)` / `العربية (Arabic)`. HUD ⚙ row is now a static `.cog-item`
  holding `<LanguageSelector compact />`.
- **Load-screen sign-in** (feedback #2). `CharacterCreator.handleStart` is async:
  if a student code is present and cloud is enabled it `await`s
  `useCloud.registerWithCode(code)` BEFORE `startGame()`. Shows "Signing in…"
  (disabled button); a bad/inactive code sets `signInError` and holds on the
  screen; a connection failure falls through so local play is never blocked.
- **Farm Mills dialogue** (feedback #3, `encounters.js` `farm-welcome`) — collect
  all TEN fraction-challenge trophies; 🥇 100% / 🥈 75% / 🥉 50% (thresholds
  verified against `data/farm/farmRecords.js` MEDALS).
- **Island Mills dialogue** (feedback #4, `encounters.js` `dialogue-sage`) — now
  names Pip/Fern/Alby, the 80% gate, the yellow haybale portal left of Integer
  Dunes, and the 10 farm trophies.
- **Locked playground gate + farm portal move + yellow swirl** (feedback #5).
  `regions.js`: `island-to-schoolyard` gains `lock: "playground"`;
  `island-to-farm` moved to `[-32,16]`, `rotationY: Math.atan2(32,-16)` (faces map
  centre). `resultUtils.js`: `PLAYGROUND_PASS_MARK=80`,
  `PLAYGROUND_REQUIRED_TOPICS=["integers","fdp","algebra"]`, `isPlaygroundUnlocked`
  (uses `summariseByTopic().bestScore`). `Player.jsx` blocks travel through a
  locked portal and sets `playerState.blockedHint`. `World.jsx` subscribes to
  results and passes `locked` to `<Portal>`. `Portal.jsx` renders a wooden gate +
  brass padlock when `locked`, and `PortalSwirl` now takes a `palette` — the
  haybale gate passes `HAY_SWIRL` (gold). NOTE: kept the farm gate as the HAYBALE
  variant (rectangular hay pillars + circular swirl) rather than a plain wooden
  gate — flagged to Jeff as an assumption.
- **Farm treasure chest** (feedback #6). `interactables.js`: `FARM_CHEST_SPOTS`
  (4 open spots) → random `FARM_CHEST_POS`; a `farm-chest` interactable
  (`regionId: "farm-parts-whole"`). `interaction.js`: `FARM_CHEST_COINS=15` +
  `farmChestOpened` flag, mirroring the island `chest`. `farm-treasure` fallback
  dialogue added.
- **Stuck-key fix** (`game/useKeyboard.js`) — `isTyping` now also matches
  `<select>`; added `clearAll()` bound to `window blur` + `visibilitychange`
  (tab hidden). Root cause: a focused native `<select>` popup swallowed the
  `keyup`, so a movement key stayed pressed. `LanguageSelector` also blurs itself
  on change.

## DONE (2026-07-19) — Trade v2 + Weigh v3 + jumpable fences
Teacher feedback batch — **all three parts implemented, babel-parsed AND run
through the full headless system checks (now **435**, all passing).** NOT yet
deployed (build → copy `dist/.` → push website); the Milk Splitter, Weigh
Station, Trading Post + truck from the prior batch are also still awaiting that
same deploy. The new 3D/camera geometry is logic- + parse-checked only and still
wants a live visual pass in `npm run dev`.

- **Trading Post v2:** the trading strip shows ONLY "🏪 Round x/15 · xx pts";
  the SELLER's stall keeper WALKS out to the trading table and speaks a bubble
  ("I sell {item} for {sourceDisplay}. Pay the other two stalls in THEIR
  language!"); only the two buyer stalls show tags. Steeper/closer `tradeMode`
  camera; CSS `.trade-bubble`, bigger `.trade-tag`/`.trade-stall-name`.
- **Weigh Station v3** (`WeighStationChallenge.jsx` + `Player.jsx`): the analogue
  `Scale` is wrapped in `<group position={[-4.4,0,0.4]} rotation={[0,0.5,0]}>`
  (moved LEFT + angled toward the camera) so it stops hiding the beam. The
  number-line beam is bigger/lower/closer: `BEAM_W 4.4→6.2`, new `BEAM_POS =
  [0.8,2.7,1.5]` const drives the group position, and `setFromPoint` now
  subtracts `WEIGH_AREA.x + BEAM_POS[0]` so the drag frac stays correct. Enlarged
  beam bar, ticks, estimate marker, true-pointer + drag plane; end labels are now
  `.fc-count-chip` at `±(BEAM_W/2+0.75)` (distanceFactor 9.5). `weighMode`
  camera in `Player.jsx` retargeted at the new beam (pos/look x −0.6, look y 2.0,
  look z +0.6).
- **Jumpable fences:** every `fenceRunColliders()` circle is tagged
  `jumpable: true` (paddocks + Round-Up pen); the challenge fence now has a solid
  but jumpable run (`farm-challenge-fence-*` along `CHALLENGE_FENCE`, was
  deliberately collider-free). In `Player.jsx`, colliders with `jumpable` are
  dropped from `resolveCircle` while airborne (`pos.y > 0.9`) so Space vaults
  paddock/challenge fences. The property BOUNDARY fence stays NON-jumpable:
  `BoundaryFence` in `FarmScenery.jsx` is now a tall WHITE-PICKET style (2.1 m
  pickets, pointed pyramid caps, `#f4f4ef`) and a new `boundaryColliders()` adds
  solid non-jumpable circles along ±58/±46 (`farm-border-*`) — you can't hop out.
  `systemChecks.js` FA4 corridor check now skips `c.jumpable` colliders.

### Follow-up batch 2 (2026-07-19) — Trade balance/walk · Weigh number-line · character select
A second teacher-feedback pass, all implemented + run through the full checks
(434 → **435**; new FH5). Same deploy status (build → copy `dist/.` → push).
- **Trading Post — balanced sellers + walk fix:** the seller now walks to the
  front of its OWN stall (`outPos=[0,1.7]` in `TradingPostChallenge.jsx`),
  never in front of the neighbours, so the speech bubble stops overlapping other
  stalls. Sellers are now BALANCED — exactly 5 fraction / 5 decimal / 5 percent
  per 15-round set, shuffled with no seller three times in a row
  (`balancedSellers()` in `tradingPostChallenge.js`; `generateTradeRound` gained
  a `forcedSource`). Bulk deals are DECOUPLED from fraction (they can be sold in
  any notation now; the improper fraction still shows in the chain + as the
  fraction buyer's tag) so the 5/5/5 split is exact. Bulk speech/prompt reworded
  (no more "N crates"). FH3 relaxed (dropped the bulk⇒fraction assertion), new
  **FH5** asserts 5/5/5 + no-triple over 200 sets.
- **Weigh Station number line:** CENTRED on screen (`BEAM_POS=[0,2.5,1.9]`;
  `weighMode` camera in `Player.jsx` looks straight at it and is pulled CLOSER),
  bigger (`BEAM_W 7.4`), and the interval now extends a little BEYOND the two
  round values (candidates map across the inner `BEAM_INNER` 82%). Bigger orange
  drag pin; a bold INDIGO bar (`#3d3f8f`) + white ticks so it POPS off the
  grass/fence (was wood-brown, blended in). The clashing tree moved
  (`FARM_TREES [52,-40] → [56,-44]`). The scale slid further left
  (`[-5.6,0,0.4]`). CONFETTI now bursts on a correct typed rounding (the
  wrong-answer camera shake already existed).
- **Selectable player characters (W7-B):** Cool Cat (`main2.glb`) + DJ Goat
  (`main3.glb`) added to `public/models/characters/`. The welcome screen
  (`CharacterCreator.jsx`) has a 3-way toggle (Explorer / Cool Cat / DJ Goat)
  with a live idling preview that swaps as you toggle; the choice persists in
  `profile.character` (`storage.js`) and `PlayerCharacter.jsx` renders the chosen
  model (preloads all three). Both new models carry 4 correctly-named clips
  (`Idle_3` / `Walking` / `Running` / `Jump_Over_Obstacle_2` → idle/walk/run/
  jump); `characterModels.js` gains `player-cat`/`player-goat` + a
  `PLAYER_CHARACTERS` list + `playerModelKey()`. main1 keeps its remapped clips.
  ⚙ menu label → "Edit character"; `.char-picker` styles appended to index.css.

### Follow-up batch 3 (2026-07-19) — trophy stand relocate/enlarge · farmer stall keepers
Third teacher-feedback pass (still 435 checks, all passing; same deploy status).
- **Trophy stand moved + enlarged:** `FARM_RECORDS_STAND` moved from the
  crossroads `[9,7.5]` to the SOUTH-WEST corner of the sheep paddock
  (`[20,32]`, rotationY -0.8). The WHOLE `TrophyShelf` assembly (stand model +
  the dynamic cups) is now scaled up by `TROPHY_STAND_GROUP_SCALE = 2.6` in
  `FarmScenery.jsx` so it reads as a landmark (cups stay on the shelf because
  the outer group scales uniformly). The `farm-records` collider grew to r2.0
  (`farmColliders.js` + `interactables.js`; interactionRadius 3.8 → 5.0).
- **Farmer stall keepers (Trading Post):** the primitive box-and-sphere keepers
  are replaced by the teacher's rigged **farmer.glb** (`public/models/
  characters/`; clips Idle_3 / Walking / Running → idle/walk/run). Three render
  at once, so each stall CLONES the scene (`SkeletonUtils.clone` from
  three-stdlib) to animate independently. The keeper plays the WALK clip while
  moving out from behind the counter / back, and idles otherwise
  (`movingRef`-driven crossfade in a new `RiggedFarmer`; primitive keeper is the
  Suspense/error fallback). `characterModels.js` gained a `farmer` entry
  (modelScale 1.35, rotationY 0 — flip to Math.PI if it faces away on a live
  look). The speech bubble is offset OFF TO THE SIDE (`[1.6,2.7,0.2]`) so the
  farmer stands beside it, never hidden behind it.
- **Farmer follow-ups (2026-07-19):** the keepers are DOUBLE height now
  (`farmer` modelScale 1.35 → 2.7) and WALK AROUND their counter instead of
  through it (a stall-local waypoint path: out to the side → forward → in to the
  front, reversed on the way back; they face the walk direction, rest facing the
  camera). The three placeholder QUIZ HOSTS (`milk-host` / `weigh-host` /
  `trade-host`) now use farmer.glb too (NPC size, modelScale 1.6) — new configs
  in `characterModels.js`; since several farmer NPCs render at once,
  `CharacterModel.jsx` now CLONES the scene per instance (`SkeletonUtils.clone`)
  so they animate independently. Still 435 checks.
- **Peck fix (2026-07-19):** `bird.glb` was never added, so the Crate Packing
  host (`crate-bird`, "Peck the Bird") fell back to a primitive. Repointed it to
  farmer.glb (NPC size) and renamed it **"Farmer Peck"** (`interactables.js`;
  speaker "Peck" kept). NOTE: `fence-bird` (the Fence Challenge marker) still
  references the missing bird.glb and shows a primitive until a bird model is
  added — left as-is since it's a sliding fence marker, not a host.
- **Host characters (2026-07-19):** three teacher-supplied generic NPCs replace
  the farm quiz hosts — **Trevor** (`trevor.glb`) = Veggie Plot, **Steve**
  (`steve.glb`) = Trading Post, **Robot** (`robot.glb`) = Crate Packing (were
  Farmer Vera / The Trader / Farmer Peck). New `trevor`/`steve`/`robot` configs
  in `characterModels.js` (NPC rigs: Walking/Running + Talk/Wave, no true idle,
  so CharacterModel rests on the wave/talk pose and talks when the player is
  near); interactables + encounter speakers renamed. Milk Splitter + Weigh
  Station hosts + the Trading Post stall keepers stay farmer.glb.

### The Veggie Plot (F11, built 2026-07-19) — MULTIPLYING FRACTIONS
The 8th farm challenge, in the MIDDLE of the sheep paddock — which is RENAMED
"Veggie Plot" (its `FARM_PADDOCKS` label). Multiply two fractions as an AREA
model grown in soil: a unit-square garden bed with a grid; the student DRAGS the
width edge to wn/wd and the length edge to ln/ld (or nudges with the arrow
keys), the overlap shades, and the harvest reveals the product (2/3 × 3/4 =
6/12). Two-part like the Weigh Station (place 10 + type 15 = 25); the typed
answer accepts the product OR its reduced form. Companion mechanic: FERTILISER
POTIONS (stages 4–5) multiply a plant's height by a factor (×3/5, ×1/4, ×3/2 …)
— the student predicts GROW or SHRINK first (a correct call = 25), then the
plant scales, physically attacking "multiplying always makes bigger" (a factor
below 1 SHRINKS it). 15 rounds, 3/stage; max 375.
- **New files:** `data/farm/veggiePlotChallenge.js` (pure logic + generation +
  grading), `game/veggiePlotStore.js`, `game/VeggiePlotChallenge.jsx` (bed grid,
  draggable edges, shaded overlap, potion + growing plant),
  `ui/VeggiePlotPanel.jsx`.
- **Wired:** `farmLayout` (`VEGGIE_AREA`/`VEGGIE_BED`/`VEGGIE_VIEW_SPOT`/
  `VEGGIE_SIGN` + the paddock rename), `farmColliders` (bed + sign), host
  "Farmer Vera" (`farm-veggie-sign` → farmer.glb `veggie-host`) in
  `interactables` + `encounters` + `interaction.js` (start + mutual-exclusion),
  `Player.jsx` `veggieMode` camera + park, `World.jsx` + `App.jsx` render, an
  8th trophy cup in `FarmScenery`/`farmRecords`, `farmChallengeActive`.
- **Checks:** `runVeggiePlotChecks()` (FV1 geometry/rename, FV2 300-set fuzz,
  FV3 helpers + scoring) → **435 → 438**, all passing. FA6 interactable list +
  count updated. Parse-checked + full headless run. NOT yet deployed. Needs a
  live visual pass (bed camera angle, drag feel, potion scale).
- **v2 (2026-07-19, teacher feedback):** the two partition LINES are now
  dragged/tapped via ONE full-bed pointer surface (press picks the nearer line,
  drag or tap moves it — works on iPad/iPhone). The product is NEVER shown until
  answered (the 3D chip only appends "= p" on celebrate/feedback; the "how many
  of N plots?" giveaway is gone). The typed answer now uses the MathLive
  equation editor (`MathAnswerInput`, fraction entry) after the "a/b × c/d ="
  sentence; `parseFractionInput` tolerates its "(1)/(8)" plain output. The
  "Veggie Plot" paddock LABEL is hidden while the challenge runs (was sitting
  behind the bed chips). New `.veggie-harvest-row`/`.veggie-sentence`/
  `.veggie-math` CSS.
- **v3 (2026-07-19, teacher feedback):** the answer input moved to a compact
  BOTTOM bar (`.veggie-answer-bar`) with a small stacked-fraction input (num/den,
  "/" jumps to the denominator) — no MathLive editor, no product shown — so the
  array stays visible for counting. Split changed to **11 AREA + 4 POTION**
  rounds (`VEGGIE_AREA_ROUNDS`=11; potions guarantee ≥1 shrink; FV2 now asserts
  the 11/4 split). The 3D sentence chip hides while typing. "/" no longer toggles
  first-person view during any farm challenge (HUD guards on
  `useFarmChallengeActive` + math-field), and the player model is hidden in FPV
  (Player.jsx `visible={!fpv}`) so the camera never sits inside it. The tree at
  `[24,14]` (inside the paddock) moved to `[56,16]`; the potion plant/bottle are
  centred on the bed. Still 438 checks.

### Plank the Gap (F12, built 2026-07-20) — ADDING & SUBTRACTING FRACTIONS
The fourth farm build-challenge, in the MIDDLE of the **cow paddock**
(`PLANK_AREA {x:-36, z:2}`, centred on the `cow-paddock` FARM_PADDOCK). Host is
**Woody** at `farm-plank-sign` using `farmer.glb` (the `plank-host` character). A
hole in the fence is some width; the student lays planks to fill it EXACTLY.

- **Pedagogy — common denominator = a shared grid.** Every plank is a whole
  number of TWELFTHS (½=6/12, ⅓=4/12, ¼=3/12, ⅙=2/12, 1/12), so they all snap
  onto the same faint twelfths grid; "finding a common denominator" is literally
  seeing which grid the pieces share. All maths is integer twelfths — no float
  dust ever reaches a display or a grade.
- **Design note — ⅛ dropped on purpose.** The brief's ⅛ can't sit on a twelfths
  grid (⅛ = 1.5/12), so the pile uses ⅙ + 1/12 instead, keeping every plank
  grid-exact.
- **A set = 15 rounds, 25 pts each (max 375).** 9 ADDITION rounds (fill an empty
  gap; stages ≤1 whole → mixed denominators → more than 1 whole) then 6
  SUBTRACTION rounds ("the trough is 3 m; you've laid 1¾ — fill the rest";
  remainder = total − used). Subtraction prompts never state the remainder (that
  is the answer). Exact fill = correct; over/under → camera shake + reason.
- **Files:** `data/farm/plankGapChallenge.js` (pure logic: `generatePlankSet` /
  `gradePlank` / `twDisplay` / `PLANK_PIECES`), `game/plankGapStore.js` (zustand),
  `game/PlankGapChallenge.jsx` (3D gap + laid planks + confetti),
  `ui/PlankGapPanel.jsx` (2D piece buttons; `.plank-pieces` / `.plank-piece-btn`
  in index.css). Player.jsx has `plankMode` (parks at `PLANK_VIEW_SPOT`, camera on
  the gap); wired through farmLayout / farmColliders / interactables / encounters /
  interaction / farmChallengeActive / farmRecords / World / App.
- **Cows:** 5 black-and-white (Holstein) cows wander the cow paddock
  (`FarmScenery` `WanderingCows`, bounds `COW_WANDER` in farmLayout).
- **Checks:** `runPlankGapChecks` (FP1 geometry, FP2 round fuzz over 400 sets:
  gap shapes + exact grade + 9/6 add-sub split, FP3 pieces + twDisplay + scoring).
  Total now **441** (all pass).

### The Farm Shop (F13, built 2026-07-21) — PERCENTAGES CAPSTONE
The percentages capstone, a market stall JUST IN FRONT of the windmill
(`SHOP_AREA {x:-13, z:-28}`; the windmill sits at z:-36). Host is **Sunny** at
`farm-shop-sign` (`farmer.glb`, the `shop-host` character). Run the stall for a
market day: every decision is a percentage calculation with a visible price.

- **Skills covered:** set a **% markup** on cost, apply a rainy-day **%
  discount**, add **10% GST** at the till (Australia), read the **profit/loss as
  a % of cost**, and **unitary restocks** ("these 12 melons are 30% of the crop
  — how many total?") plus quick "what % is X of Y?" stocktakes.
- **Hybrid rounds, typed answers.** 15 rounds/set, 25 pts each (max 375). Two
  "% of another" warm-ups, a standalone markup + discount, a full 4-step tycoon
  CHAIN (markup → discount → GST → profit%), two unitary restocks, a second full
  chain, and a final restock. Consecutive chain rounds share the product and
  carry the correct running price forward. The student TYPES each answer (a $, a
  % or a count) into a numeric field and rings it up. At least one chain per set
  is a LOSS so the profit/loss report always appears.
- **No float dust.** All money is INTEGER CENTS; chains are DERIVED from curated
  (cost, markup, discount) combos and the checks assert every markup / discount /
  GST / profit value lands on exact cents. Profit% can be negative (a loss).
- **Files:** `data/farm/farmShopChallenge.js` (logic: `generateShopSet` /
  `gradeShop` / `buildChain` / `fmtMoney` / `parseShopInput`),
  `game/farmShopStore.js` (zustand), `game/FarmShopChallenge.jsx` (3D stall:
  striped awning, produce crate, chalkboard ledger), `ui/FarmShopPanel.jsx` (2D
  typed field; `.shop-*` styles in index.css). Player.jsx has `shopMode` (parks
  at `SHOP_VIEW_SPOT`, front-on camera on the stall); wired through farmLayout /
  farmColliders / interactables / encounters / interaction / farmChallengeActive
  / farmRecords / World / App.
- **Checks:** `runFarmShopChecks` (FS1 geometry — in front of the windmill, spot
  clear; FS2 round fuzz over 400 sets — composition + loss chain + exact grade +
  no NaN; FS3 chain cents + helpers + scoring). Total now **444** (all pass).

### Farm Trophies + scenery polish (2026-07-21)
- **Trophy stand** moved onto the NORTH boundary fence between the return portal
  [0,44.5] and Alby the Owl (Order the Parts host, [26,41]) — now
  `FARM_RECORDS_STAND = {position:[13,43], rotationY:Math.PI}`. The dynamic cups
  were lowered onto the shelf (`CUP_Y` 1.0→0.5, `CUP_Z`→0.2 in FarmScenery — a
  glb-relative offset, nudge on a live look) and a 10th cup (🛒 Farm Shop) added.
- **Trophy grid modal** replaces the old dialogue: the stand now opens
  `ui/FarmTrophyGrid.jsx` (uiStore `farmTrophyOpen` / `setFarmTrophy`, wired in
  interaction.js). A 3-column grid of all ten challenges (medal + name), each
  tile clickable → an achievement detail (skill, best/max, %, blurb). Data from
  `farmTrophyRows()` / `FARM_TROPHY_META` in data/farm/farmRecords.js; styles
  `.ftrophy-*` in index.css.
- **Paddock grass** (`game/FarmGrass.jsx`) — a carpet of blades scattered inside
  the cow/veggie/pig paddocks that bend away from the player (same shader as
  Number Island's WindGrass), High graphics only, clear of the fences + the
  Veggie bed / Plank gap.
- **Path footprints** — `game/Footprints.jsx` gained an optional `test(x,z)`
  predicate (+ life/stride/size); World renders one over the dirt lanes + barn
  yard via `isOnFarmPath()` (farmLayout), so walking the paths leaves fading
  prints like the snow. System checks still 444/444.

### Trophy stand v3 + HUD trim (2026-07-21)
- **Trophies now sit IN the cabinet's ten pigeonholes** (2 rows × 5), one per
  challenge, top row Fence→Milk and bottom row Weigh→Shop. Placement is
  SELF-CALIBRATING: `TrophyStandModel` measures the glb's world bounding box
  (`THREE.Box3`), `TrophyShelf` converts it to the stand's local frame and lays
  the grid from FRACTIONS that were read directly off the decoded trophy.glb
  mesh (vertex-density peaks = shelf surfaces): `PH_ROW_LOWER = 0.12` (plinth
  top), `PH_ROW_UPPER = 0.32` (divider top), top ledge ≈ 0.50; cups sized
  `PH_CUP = 0.22` (~0.10 of height) so they fit each ~0.14-tall cubby.
  NOTE: trophy.glb is Draco + EXT_texture_webp compressed and is a SINGLE mesh
  ("Mesh_0", native bbox X≈±0.9, Y 0→1.5, Z≈±0.29) — no named shelf nodes, so
  those fractions came from decoding the vertices, not from the scene graph.
- **Stand doubled** — `TROPHY_STAND_GROUP_SCALE = 5.2` (was 2.6); because the
  cups are anchored to the measured box they scale with it and stay seated. The
  `farm-records` collider was bumped to radius 3.6 to match.
- **Grand trophy** — a large gold cup + star (`GrandTrophy`) appears ON TOP of
  the stand (`GRAND_Y = 0.50`, the top ledge) only when EVERY challenge is gold
  (`allGold` in TrophyShelf). Reward for a perfect farm.
- **HUD trimmed** (ui/HUD.jsx): removed the **Reset**, **Hub** and **Trophies**
  buttons, and the **⚙ Dev** launcher (dropped `<DevPanel/>` from App.jsx). Kept
  Quests, Results, Help, cloud sign-in and the ⚙ options cog. Students now view
  medals by visiting the trophy stand (the FarmTrophyGrid modal), not a HUD
  button. There is no longer any in-game "reset progress" control. (For
  reference: Reset only ever cleared LOCAL localStorage — it never touched the
  teacher-portal/Firebase records, which are create-only per the firestore
  rules.)

## What this is
Mills Maths Adventure — a 3D low-poly maths game: **Vite + React + React Three
Fiber + Zustand + MathLive**. Built and copied into the website; not uploaded as
source.

## Build & deploy
- Dev: `npm run dev` (port 5173; the Dev panel shows only here).
- Build: `npm run build` → `dist/`. `vite.config.js` sets `base:"./"` so it works
  in a subfolder.
- Deploy the game: copy `dist/.` into
  `…/mathstools-main 2/game-platforms/mills-maths-adventure/`, then push the
  website repo (Netlify auto-deploys).
- Deploy the Cloud Functions: `firebase deploy --only functions --project mills-maths-tools`.

## Layout
- `src/` — the game. Curriculum/adapters/diagram systems are isolated; only
  adapters import legacy banks. Defaults: **Camera Lock ON, Quest HUD OFF**.
- `functions/index.js` — Cloud Functions (CommonJS, firebase-admin):
  `exchangeStudentCode`, `exchangeTeacherCode`, `createStudentForTeacher`,
  `setStudentAvatar` (student-authed; saves the player avatar to the caller's own
  `students/{code}` doc — see Player avatar below), and the teacher-task functions
  `createAdventureTask`, `updateAdventureTask`, `setAdventureTaskActive` (see
  Teacher-set tasks below).
- `portal/` — a DEV copy of the platform used only by the automated checks; the
  **deployed** portal is in the website repo, not here.
- `firestore.golive.claims.rules` / `firestore.phase3d.claims.rules` — rules
  drafts (live rules are deployed manually via the Firebase Console).
- `docs/` — phase notes/history.

## Schoolyard default topics (Phase 3J, built 2026-07-06, LIVE 2026-07-08)
The nine schoolyard staff no longer pose fixed Stage 3 number-facts warm-ups —
each defaults to a RANDOM Stage 4 topic. `src/data/schoolyard/schoolyardTopics.js`
holds the live assignment map + `rollSchoolyardTopic(npcId)` (keeps the nine
DISTINCT). `interaction.js` rolls a fresh topic + calls
`setSchoolyardMissionTopic` (missions.js) on each FRESH encounter, but ONLY when
`!completedMissions.includes(warmup-{id})` — so once a warm-up is done the NPC
stays in its "well done / key unlocked" state and a topic only reassigns next
reload. Same `warmup-{id}` missionId + rewards are reused, so keys/unlocks/
completion/boss-gating are untouched; the boss now also gets a random topic (still
awards the trophy). L1–5 adaptive. Teacher tasks still override (handled upstream
in interaction.js). Guarded by `runSchoolyardTopicChecks()`. Island NPCs (Pip/
Fern/Alby) unchanged.

## System checks (715)
`src/dev/systemChecks.js` → `runSystemChecks()`. Run headlessly: temporarily set
`package.json` `"type":"module"`, shim `localStorage/window/document`, import and
run; also babel parse-check `src/`, `portal/`, `functions/`. Restore package.json
after (`grep -c '"type"'` should return 0). No npm install; esbuild won't run here.

## Cloud / security
Completed attempts write a compact `achievements` record + a rich
`adventureAttempts` record (NO typed answers); demo/skip stays local. Sign-in is
via the secure code exchange (custom tokens). Never store typed answers; keep the
secure model. Firebase project `mills-maths-tools`, region us-central1. Since 2026-10-13
a signed-in student's whole save also lives in `adventureProgress/{code}`
(see "CLOUD PROGRESS") — one doc, read at sign-in, merged, autosaved. (The
Adventure is on `mills-maths-tools` — the `mmt-firebase-games` note in the website
brief is for the OTHER arcade games, not this one.)

## Teacher-set tasks (Phases 1–2, built 2026-07-01)
Teachers assign Adventure tasks from the Teacher Platform; students get them
roster-pushed by class. End-to-end and passing the full checks.
- **Collection `adventureAssignments`** (mission shape + `npcId`, `className`,
  `teacherCode`, `dueAt`, `active`). Written ONLY by the functions above; rules
  let a teacher read their class's tasks and a student read active tasks matching
  their `teacherCode`+`className` claims (block added to
  `firestore.phase3d.claims.rules` AND `src/cloud/firestoreRulesDraft.js`).
- **Game read path:** `src/cloud/cloudSession.js` `loadAssignments()` (after
  sign-in) → `firebaseClient.readClassAssignments` → registers each as a RUNTIME
  mission (`missions.js` `setRuntimeMissions`/`getMission`) and overlays it on its
  NPC via `npcQuestChains.js` `setRuntimeAssignments`/`getChain` (teacher steps
  PREPENDED so they surface even when the static chain is complete). Off-theme
  pairings get a generic intro in `mainQuest.js` `npcDialogue`; multiple tasks
  show "task N of M". Cleared on sign-out.
- **Completion tagging:** teacher-task attempts carry `taskId` (== assignmentId;
  `missionId` also == assignmentId) via `MathsEncounter.jsx` + `resultTypes.js` →
  mapper writes `taskId`/`adventureTaskId`, so the portal matches completion.
- **Teacher UI lives in the WEBSITE repo** (`portal/teacher/` + shared client +
  `adventureManifest.js`), not here. Full design: `docs/teacher-adventure-tasks-plan.md`.

## Player avatar (W3, built 2026-07-02)
Enriched customisable "shape" avatar for the player — outfit/skin/hair colour +
hair style/hat/glasses — with a live spinning 3D preview in the creator.
- **Options + renderer:** `src/game/characters/avatarOptions.js` (palettes +
  `DEFAULT_AVATAR`/`normaliseAvatar`) and `PlayerAvatar.jsx` (parametric primitive
  avatar). `Player.jsx` renders it in the fallback branch (used unless a
  `player.glb` is configured); `CharacterCreator.jsx` is the editor.
- **Persistence:** stored in the progress `profile` (`storage.js`) with a
  `created` flag, so the creator is NOT forced every launch (`App.jsx` skips it
  once on mount when `profile.created`). Re-open any time via the ⚙ HUD menu →
  "Edit character" (`sessionStore.openCreator()` — keeps all progress/position).
- **Cloud save (W3-B):** when signed in, the avatar is saved to the student's own
  `students/{code}` doc via the student-authed `setStudentAvatar` function
  (Admin-SDK write, so NO Firestore-rules change needed) and returned by
  `exchangeStudentCode`; `cloudSession.registerWithCode` applies it on sign-in
  (`applyCloudAvatar`) so the character follows the student across devices.
  Wiring: `firebaseClient.setStudentAvatar` → `cloudSession.saveAvatar`, called
  from the creator's Save when registered. Fire-and-forget; never blocks play.

## Touch controls (W4, built 2026-07-02)
> **2026-10-11:** largely SUPERSEDED — see "DONE (2026-10-11) — PHONE +
> iPad" (joystick + run, drag-to-look, Talk button, tap-to-talk without the
> confirm card, tap-vs-drag gestures, the ⟲ ⟳ buttons are gone). The store
> wiring below (touchMode, requestMoveTo, approachId, TouchKeypad, MathLive
> policy) is still how it works underneath.
Phone/tablet support ADDED ALONGSIDE keyboard (both always active). Auto-detected
via `pointer:coarse`, override in the ⚙ menu ("Touch controls"). `uiStore.touchMode`.
- **Tap-to-move (W4-B):** an invisible `GroundTapCatcher` plane (`TapToMove.jsx`,
  rendered only in touchMode) sets `playerState.moveTarget`; `Player.jsx` steers
  there each frame reusing the normal collision/bounds/step-up/ground code (with a
  stuck-abandon valve). Keyboard input cancels the target (`clearMoveTarget`). A
  pulsing `DestinationMarker` shows where you tapped.
- **Tap-to-interact (W4-C):** tapping a character (`Interactable.jsx`
  `onPointerDown`) walks to the edge of its interaction radius and sets the
  reactive `sessionStore.approachId`; on arrival `InteractConfirm.jsx` shows
  "Interact with X? [Interact]/[Cancel]". BOTH the tap-confirm and the desktop "E"
  key call the shared `triggerInteraction()` (`src/game/interaction.js`, extracted
  from App.jsx). "Press E" prompt is hidden in touchMode.
- **On-screen keypad (W4-D):** `TouchKeypad.jsx` for the `simple` numeric mode
  (SimpleAnswerInput goes readOnly + inputMode="none" in touchMode so the OS
  keyboard never pops); math questions use MathLive's own virtual keyboard
  (`mathVirtualKeyboardPolicy="onfocus"` on touch). Button modes need no keyboard.
- **On-screen buttons (W4-E):** `TouchControls.jsx` — camera rotate + Jump, writing
  to the shared `touchInput` object which `Player.jsx` OR-combines with the keyboard.
- Checks: `runTouchChecks()` (store wiring). Rendering/gestures verified live on a
  device (can't be headless). Note the viewport meta + `touch-action:none`/
  `overscroll-behavior:none` in index.html / index.css.

## Soft-cartoon graphics (W5, built 2026-07-03)
A "Zelda-lite" look gated behind a ⚙ **Graphics** toggle (`uiStore.graphicsQuality`
"high"|"low"; auto-low on touch). Low = fast default render; High = the full stack.
- **Lighting (W5-A):** warm key light + a cool rim/back light + a procedural
  drei `<Environment>` (Lightformers, no HDR download) for soft IBL — all in
  `World.jsx`. ACES exposure ≈ 1.0, dpr capped at 2 (`App.jsx` Canvas).
- **Post (W5-B/D):** `Effects.jsx` (`@react-three/postprocessing`, High only) —
  N8AO + subtle Bloom (emissive lava/portal glow) + a gentle HueSaturation/
  BrightnessContrast colour grade + SMAA + vignette. **This dep must be `npm
  install`ed** before building.
- **Outlines (W5-C):** `characters/outline.js` inverted-hull applied to glTF
  characters (`CharacterModel`) + the primitive player avatar (`PlayerAvatar`),
  High only; skinned meshes share the skeleton so it animates.
- **Sky/coast/grass (W5-E/F):** `SkyBackdrop.jsx` (gradient sky dome + distant
  islands w/ lighthouse+cabin), `WorldScenery.IslandCoast` (irregular wavy
  coastline), `WindGrass.jsx` (instanced short grass that BENDS from the player —
  no wind sway — mixed greens, High only; excluded from paths/zones/patches).

## World redesign (W6, built 2026-07-03/04)
> **2026-10-09:** the island MAP described here (the 38 m circle, the
> plateau + stairs, Integer Dunes / Fraction Volcano patches, the Algebra
> moat) is SUPERSEDED — see "DONE (2026-10-09) — NUMBER ISLAND REBUILT".
- **Cleanup (W6-B):** removed Area Meadow (+ its routes/checks) and the Island-
  Champion claim/podium; Champion's Grove now holds the **SchoolYard portal**
  (`regions.js` island portal at `[0,-32]`) as the progression. Fixed treasure
  chest → **random** collision-safe spot each load, +15 coins once/session
  (`interaction.js`).
- **Plateau (W6-C):** square straight-edged `PLATEAU` (`halfW/halfD`, `worldColliders.js`)
  with flush stairs BOTH sides; Mills moved to spawn, Board/Trophy spaced.
- **Bigger irregular island (W6-D):** `WALKABLE_RADIUS` 38 (bounds stay a circle
  for collision); zones translated outward (moat/bridge/gate moved together to
  stay aligned). Camera lowered (`CAMERA_HEIGHT` 4.5).
- **Themed zones:** Integer Dunes = **snow** (`SAND_PATCH`) with snowmen/xmas-trees
  + snow dunes; Fraction Volcano = **ash** (`ASH_PATCH`) with pebbles + an animated
  lava `Volcano` (crater + flow + pool); both use `SnowEdge` (grass→patch blend)
  and pooled fading `Footprints`. Landmark types live in `WorldScenery.Landmark`.
- **FPV toggle ("/", W6-A) is PARKED — not working** (camera ends up underground);
  code left in place (`uiStore.fpv`, `Player.jsx` FPV branch) to revisit.

## Question-bank expansion (Phases 3A–3G, built 2026-07-04→06, LIVE 2026-07-08)
Six NEW native Stage 4 topics in `src/maths/curriculum/stage4/` — part of the
14-topic Stage 4 set now LIVE. All pure generators (no adapters/legacy banks);
each topic has its own `run<Topic>Checks()` block in `systemChecks.js` and is
mirrored in the website's `adventureManifest.js` (committed + deployed). Passed
its checks + big random fuzzes; visuals were teacher-reviewed live in dev over
several rounds.
- **Topics:** `ratio/` (14 skills incl. distance–time graphs), `length/`
  (10, diagram-heavy: perimeter/circles/arcs/sectors/composites),
  `equations/` (11, linear → quadratic ax²=c), `probability/` (9,
  theoretical + observed/RNG-simulation + complements), `indices/` (14,
  notation → primes/factor trees → roots → index laws, unicode ²³/√/∛
  notation ONLY — a check bans `^`/`sqrt()` in student-facing text),
  `linear/` (12, Cartesian plane, patterns → rules → five representations →
  graphical solving/intersections).
- **New answer modes** (in `answerModes.js` + `ui/answer-modes/`): `ratio`
  (boxes with colons), `multipleChoice` (2–4 options, keyboard 1–4). Plus
  single-box coordinate entry "(a, b)" via custom checks (brackets REQUIRED;
  touch keypad gained `(` `)` `,`; `validateAnswerFormat` allows them).
- **New diagram renderers** (`ui/diagrams/`, all registered in
  `diagramTypes.js` + `DiagramRenderer.jsx`): distanceTimeGraph,
  lengthPolygon, compositeRectilinear, circleFeatures, circleMeasure,
  sectorArc, curvedComposite, factorTree (sketch-style branching),
  cartesianPlane (arrowheaded lines, half-unit subgrid, quadrant-aware
  labels), tilePattern (towers/row/L variety), valuesTable (real x/y cells).
  Shared pure geometry in `lengthDiagramUtils.js` (incl. collision-aware
  label placement — checks assert labels can never overlap) +
  `factorTreeUtils.js`. DoubleNumberLine was redesigned to a single line.
- **Grading conventions:** structural checks beat numeric where the FORM is
  the skill (index form rejects the evaluated number; prime products need
  prime bases any order; simplified surds k√m reject √(k²m); rules y=mx+c
  parse from y=3x+1 / 3x+1 / 1+3x). Numeric equivalence where form is NOT the
  skill (probability 3/6 == 1/2 == 0.5). Tolerant ±0.05 for "correct to 1 dp"
  circle/root answers. Exact-vs-approx is first-class (π and surd matchers).
- **Editor/UI upgrades:** MathLive toolbar has × ÷ + − ("Math symbols";
  grading accepts both × and *, ÷ and /); virtual keyboard lifted above the
  modal (`--keyboard-zindex: 2000`) and the modal reflows around it
  (`--vk-height` + `body.vk-open`); `.prompt-expression` uses a maths serif
  face; `.question-prompt` is `white-space: pre-line` (generators put one
  sentence per line); coordinates/ratios use non-breaking internal spaces.
  BUGFIX: `TableAnswerInput` never rendered `headerRow` — it does now.
- **Teacher UI fixes (2026-07-06, LIVE 2026-07-08):**
  (1) Math toolbar stripped to fraction/√/ⁿ√/power/×/÷/Clear — the x, + and −
  buttons were REMOVED globally (`math-input/MathAnswerInput.jsx`); students
  still type them via the physical / MathLive virtual keyboard, so the linear
  "type the equation" mode is unaffected. (2) `CartesianPlaneDiagram` line
  labels now sit ALONG the line (rotated), offset PERPENDICULAR above it (never
  on the line), colour-matched via `cp-line-a/b/c-label` — fixes labels
  spilling over lines. (3) `pointOnLine` L≤2 (Yes/No) no longer plots the given
  point (was a giveaway). (4) `compareLines` steeper + all cartesian line
  labels use "Line A"/"Line B" (options + answer too). (5) Coordinate-set MC
  options centre-aligned (`centerOptions` flag → `choice-grid-center`;
  whitelisted through `decorateQuestion`). (6) `optionsOf()` guarantees EXACTLY
  4 distinct MC options for rule/coord questions (patternToRule L≤2,
  representations L1–3) — no more 3-option questions; rule questions already go
  typed at L3+. New checks LR14–LR17 (→ 346 total).
- **Harness tip:** the stdin-ESM trick works well —
  `cat harness.mjs | node --input-type=module -` from the repo root resolves
  node_modules without creating temp files.

## Angle Relationships (Phase 3G, built 2026-07-06, LIVE 2026-07-08)
The 12th Stage 4 topic (`src/maths/curriculum/stage4/angles/anglesSkills.js`) —
native generators, full NESA angle coverage, `runAnglesChecks()` in
`systemChecks.js` (→ **358** total), mirrored in the website
`adventureManifest.js`. All logic fuzz-tested headlessly; the DIAGRAMS still
need a live visual pass in `npm run dev` (can't render headless).
- **12 skills (order = progression):** naming · conventions (marks, ⊥, ∥,
  transversal) · angleTypes → complementarySupplementary · adjacentVertical ·
  anglesAtPoint → protractor → namePair · parallelAngles · parallelReason →
  areParallel → multiStep. Bands: language/convention → one relationship at a
  point → protractor → parallel-line pairs (name + solve + reason) → reverse
  "are they parallel?" → chained multi-step (multiPart at L4–5).
- **Reasons (value + reason, teacher fix 2026-07-06):** single-relationship
  solve questions (anglesAtPoint, parallelAngles, complementarySupplementary L4,
  adjacentVertical L2) are `multiPart` "value + reason" — the student types x AND
  picks the correct angle-fact from 4 options drawn from ALL reasons (`R`);
  BOTH parts must be right. `MultiPartAnswerInput` renders a part with `options`
  as a single-select MC (`.multipart-choices`). Pure "which reason?" drills stay
  (parallelReason etc.). `multiStep` asks the VALUE ONLY (multiple valid paths —
  no reason instruction / no forced intermediate); feedback still shows one
  route. All MC guarantee exactly 4 distinct options (`optionsOf`). Equal-marked
  angles are DRAWN equal (GeometryFigure renders angle `ticks`).
- **Protractor (the point of it):** BOTH arms sit at non-zero readings; the
  answer is the DIFFERENCE of the two readings, with straddle-90° / choose-a-
  scale cases. Never "read the number the arm points at" (the old engine's bug).
  A check asserts arms are never pinned to 0°/180° and answer == |a − b|.
- **5 new diagram renderers** (`ui/diagrams/`, all in `diagramTypes.js` +
  `DiagramRenderer.jsx`, shared pure geometry in `angleDiagramUtils.js` — math
  convention, y-up): `angleAtVertex` (straight/point/right/complementary/
  supplementary/adjacent), `crossingLines` (vertically opposite), `geometryFigure`
  (naming/markings/⊥/∥/types, data-driven points+segments+angles), `protractor`
  (dual-scale), `parallelTransversal` (corresponding/alternate/co-interior, to
  scale via `sectorSize(θ)`; the reverse "are they parallel?" uses it as a
  labelled "not to scale" sketch). Clean unicode ∠ ° ⊥ ∥ throughout.

## Properties of Geometrical Figures (Phase 3H, built 2026-07-06, LIVE 2026-07-08)
The 13th Stage 4 topic (`src/maths/curriculum/stage4/geometry/geometrySkills.js`)
— built from scratch, the most diagram-dependent topic. Full NESA coverage.
`runGeometryChecks()` in `systemChecks.js` (→ **372** total), mirrored in the
website `adventureManifest.js`. Logic fuzz-tested headlessly; the DIAGRAMS need a
live visual pass in `npm run dev` (can't render headless).
- **Graphics engine = the centrepiece.** ONE shared, pure marking/geometry
  library `ui/diagrams/geometryShapeUtils.js` (fit-to-box, rotation, equal-side
  ticks 1/2/3, parallel chevrons 1/2, equal-angle arcs 1/2/3, right-angle
  squares, diagonal marks, convexity/parallel tests, collision-aware labels) +
  a property-verified shape factory `geometry/shapeCatalogue.js` (builds every
  triangle (7 side×angle types) and quad (square/rectangle/rhombus/
  parallelogram/trapezium/kite + convex/concave) FROM defining properties, with
  GUARDS so a parallelogram is never a rectangle, isosceles never equilateral,
  concave genuinely reflex; marks are computed GENERICALLY from the finished
  geometry so they always match). Two React renderers: `geometryShape`
  (data-driven polygon + all markings + diagonals + labels) and `geometryProof`
  (the 3 constructions: parallel-through-apex, extended-side exterior angle,
  quad diagonal split). `buildSpec(shape, opts)` turns a catalogue shape into a
  diagram spec.
- **12 skills (order = progression):** naming → triangleType, quadType →
  shapeProperties (select-all), verifyProperty → convexity → hierarchy
  ("more than one type") → angleSums → proofs → unknownAngles, unknownSides
  (value+reason) → multiStep (value only).
- **NEW `multiSelect` answer mode** (select-all checkboxes): `gradeMultiSelect`
  (exact-set) in `answerModes.js`, `MultiSelectAnswerInput.jsx`, AnswerRenderer
  case, `correctOptions` carried through `decorateQuestion`. Used by
  shapeProperties + hierarchy + triangleType L4.
- **Reasons:** classification/verify/hierarchy = MC; select-all = multiSelect;
  unknown side/angle = value+reason (multiPart, reason from all `R.*`); proofs =
  fill-the-reason multiPart on the construction; multiStep = value only. All MC
  reason parts guarantee 4 distinct options.

## Data Classification & Visualisation (Phase 3I, built 2026-07-06, LIVE 2026-07-08)
The 14th Stage 4 topic (`src/maths/curriculum/stage4/data/dataSkills.js`) — the
chart-heaviest topic. Full NESA coverage. `runDataChecks()` in `systemChecks.js`
(→ **386** total), mirrored in the website `adventureManifest.js`. Logic fuzz-
tested headlessly; the CHARTS need a live visual pass in `npm run dev`.
- **Chart engine = the deliverable.** A pure core `ui/diagrams/chartUtils.js`
  (nice-number auto-scaling from ZERO, value→pixel scales, proportional sector
  angles, equal-width histogram bins, frequency-polygon midpoints, dot stacking,
  ordered stem-and-leaf + key, pictogram icon maths, truncated-axis misleading
  transform) + a pure `data/datasetGenerator.js` (typed datasets in realistic
  contexts with title/source/unit metadata; a classification scenario bank) that
  ties the classify strand to the choice-of-graph strand. THREE renderers by
  geometry family, sharing furniture (title/axis labels/scale/key/source):
  `statAxisChart` (column/bar/line/histogram/frequency polygon + overlay +
  truncated-axis misleading), `statProportionChart` (sector/pie, divided bar,
  pictogram w/ key + partial icons + icon-size distortion), `statPlotChart`
  (dot plot, stem-and-leaf). All 9 syllabus graph types covered.
- **10 skills (order = progression):** defineClassify · discreteContinuous ·
  nominalOrdinal → readGraph → constructGraph → chooseGraph (two-part) →
  interpretTrend · compareGraphs → misleading (two-part) → infographic.
- **Answer modes reused:** select-all `multiSelect` (classify + infographic);
  two-part MC (chooseGraph = graph+reason, misleading = flaw+fix) via multiPart
  with MC parts; numeric reads/constructs (all whole numbers, guarded).
  BUGFIX: multiSelect self-check now identity-matches the canonical string so
  option labels may contain commas.

## Parts of a Whole Farm (F1–F2, built 2026-07-15, NOT yet deployed)
> **2026-10-08:** the farm's MAP (positions, paddocks, the flat 120×96
> ground, cameras) described in this and the follow-up farm sections is
> SUPERSEDED by the rebuild — see "DONE (2026-10-08) — FRACTION FARM
> REBUILT". The challenge mechanics, stores and panels below are unchanged.
The THIRD region — a large (120×96) flat farming world for fraction "in-world
challenges", reached via a Teleport Gate BEHIND the island spawn (island portal
at `[2.5, 29]`, clear of the tree at `[-2, 28]`). Farm look: barn + silo +
animated windmill, three fenced paddocks (cow/sheep/pig — interiors kept EMPTY
for future Meshy animals), crop field + scarecrow, duck pond, hay bales,
orchard trees, dirt lanes, welcome sign. `runFarmChecks()` (FA1–FA8, FB1–FB8, FC1–FC6, FD1–FD2, FE1–FE5, FF1–FF5, FG1–FG5, FH1–FH4 → **434**
checks). Progress is LOCAL-ONLY for now (best score in localStorage
`mma-farm-fence-best`; +XP/coins via `awardRewards`); cloud achievements can be
wired once the mechanic is proven in class.
- **Where everything lives:** layout (single source of truth)
  `src/data/farm/farmLayout.js`; colliders `farmColliders.js` (fence runs =
  circle rows with gate gaps; challenge fence NOT solid); pure challenge maths
  `fenceChallenge.js`; scenery `src/game/FarmScenery.jsx`; challenge 3D layer
  `src/game/FenceChallenge.jsx`; round state `src/game/farmChallengeStore.js`
  (zustand); 2D card `src/ui/FarmChallengePanel.jsx` (+ styles appended to
  `src/styles/index.css`); region entry `regions.js` (`farm-parts-whole`,
  `groundHeight: () => 0`); collider switch in `worldColliders.getColliders`;
  region render in `World.jsx`; sign interactables in `interactables.js` +
  fallback dialogues in `encounters.js`; the fence sign is INTERCEPTED in
  `interaction.js` → `useFarmChallenge.start()`.
- **Fence Challenge mechanic (the point):** a 40 m fence (1 unit = 1 m) with a
  RED west post (0 m) and BLUE east post (40 m). 5-round set, concept order
  fixed (halves/quarters → thirds/fifths → non-unit → tenths as DECIMAL →
  PERCENT), values randomised per set, distances asked FROM a named post. NO
  live tape measure — the marker tracks the PLAYER along the fence, then the
  fence REVEALS denominator ticks + the true spot (green flag). Movement
  stays LIVE (the panel is not a modal); leaving the region auto-exits.
- **Fence camera mode (teacher feedback 2026-07-15):** while the challenge
  runs, `Player.jsx` `fenceMode` LOCKS a smooth side-on camera that frames
  the WHOLE fence (distance computed from live fov/aspect, clamped 20–50 to
  stay inside the fog; look-at + position both eased), auto-walks the player
  onto a line 2.4 m in front of the fence, and restricts input to LEFT/RIGHT
  only (←→/A/D in WORLD x; the on-screen rotate buttons slide too;
  tap-to-move still works, z re-clamped). Jump + orbit + camera-lock chasing
  disabled in this mode; exits when the challenge status returns to idle.
- **Cog-load card pass (teacher feedback 2026-07-15):** both challenge cards
  dropped their grey helper paragraphs; instructions are now one idea per
  line in large type (`.farm-challenge-line`/`.big`) with the key value in a
  highlight chip (`.fc-value`) and the post name coloured (`.fc-red/.fc-blue`).
  The Round-Up also has its own locked camera: `Player.jsx` `roundUpMode`
  glides to a raised SE vantage looking DOWN ~45° framing the WHOLE field +
  pen (distance from live fov/aspect); walking stays free and `camYaw` eases
  to the view yaw so controls match the screen; the duplicate in-world pen
  label was removed (the static "Sorting Pen" sign remains).
- **Banded points (same feedback):** `SCORE_BANDS` in `fenceChallenge.js` —
  ≤1.25 % of length = **🎯 BULLSEYE! 25 pts** (gold verdict + gold marker),
  ≤4.5 % (the old "correct") 15, ≤9 % 8, ≤15 % 3, else 0. `gradePlacement`
  now returns `{correct, band, points, label, …}`; store `score` is POINTS
  (max 125/set) + `bullseyes` count; rewards xp=points,
  coins=points/5+3/bullseye. Checks assert bands are monotone, bullseye sits
  INSIDE tolerance, and the 15-pt band edge == PLACEMENT_TOLERANCE.
- **The Round-Up (F3, built 2026-07-15):** "fraction/decimal/percentage OF AN
  AMOUNT" via the EQUAL-GROUPS model. A grazing herd of WHITE MARKER cows
  (Meshy models later) in `ROUNDUP_FIELD` beside a gated `ROUNDUP_PEN`
  (sorting pen, south gate). Field cows AMBLE around their grazing spot
  (slow wander waypoints clamped to the field; task targets always override)
  and carry an enlarged INVISIBLE tap sphere (r 1.15) so they're easy to
  click/tap (teacher feedback 2026-07-15). Click/tap a cow within
  `HERD_RADIUS` (8 m) →
  it trots THROUGH THE GATE (waypoints `ROUNDUP_GATE_OUT/IN`, never through a
  fence) into the pen; click a penned cow to release it. 5-round arc: unit
  fractions → non-unit → fifths/eighths → tenths-as-DECIMAL → benchmark
  PERCENTS (25/50/75 → quarters; tens → tenths). SOLUTIONS-FIRST: herd
  N = d×groupSize (6–20) so answers are always whole cows; grading EXACT
  (discrete count, unlike the fence's estimation band); live pen count shown
  (the skill is multiplicative reasoning, not counting). On feedback the
  WHOLE herd walks into d columns × groupSize with the n counted groups
  ringed green — the reveal IS the model — plus divide-then-multiply
  reasoning text. Where it lives: pure maths `src/data/farm/roundUpChallenge.js`;
  state `src/game/roundUpStore.js`; 3D herd `src/game/RoundUpChallenge.jsx`;
  2D card `src/ui/RoundUpPanel.jsx`; pen scenery via `Paddock` in
  FarmScenery; sign intercepted in `interaction.js` (the two farm challenges
  are MUTUALLY EXCLUSIVE — starting one exits the other). Local best in
  localStorage `mma-farm-roundup-best`. Checks FB1–FB8 (`runRoundUpChecks()`).
- **Renames (2026-07-15):** the farm is now **"Fraction Farm"** and the
  schoolyard region is **"Retrieval Practice Playground"** (region `name`s +
  island portal labels + farm welcome sign/encounter; region IDS unchanged —
  still `farm-parts-whole` / `schoolyard`). Round-Up camera zoomed out
  (min dist 26, fit width 15).
- **Order the Parts (F4, built 2026-07-15):** ordering fractions/decimals/
  percentages ASCENDING in the carrot garden (SE pasture, `ORDER_GARDEN`).
  5 carrots with value chips; tap one to lift, tap another to swap (slide
  anim); "Check the order!" → correct = carrots PULL OUT + confetti burst,
  25 pts; wrong = decaying shake, 2 pts per carrot already in its right spot
  (max 6), then the row slides itself into the correct order (the reveal).
  Round arc: unit fractions → same denominator → benchmark fractions →
  decimals (0.09-vs-0.1 traps) → MIXED f/d/% (≥1 of each). Feedback always
  shows the sorted chain + percent equivalents (one shared scale). Locked
  front-on camera + player auto-parked at `ORDER_VIEW_SPOT` (`orderMode` in
  Player.jsx; tap-only, movement paused). Pure maths
  `src/data/farm/orderPartsChallenge.js`; state `src/game/orderPartsStore.js`;
  3D `src/game/OrderPartsChallenge.jsx` (incl. ConfettiBurst); card
  `src/ui/OrderPartsPanel.jsx`. Best in localStorage `mma-farm-order-best`.
  Checks FC1–FC6 (`runOrderPartsChecks()`).
- **Farm Records stand (F5):** a board (`farm-records`, model "board") by the
  entrance opposite the welcome sign — interaction.js builds a LIVE dialogue
  from the three localStorage bests (fence points / round-up n/5 / order
  points). All three challenge signs are mutually exclusive (starting one
  exits the others).
- **Feedback pass (2026-07-16, → 415 checks):** (1) all world Html labels
  (paddock names, interactable badges, chips) now pass `zIndexRange={[24,0]}`
  so they can NEVER overlay the challenge cards (z 28). (2) The farm sign
  posts became CHARACTERS via a new `characterId` field on interactables
  (Interactable.jsx passes it to CharacterAvatar): Mills greets at the
  entrance, Pip hosts the Fence Challenge, Fern the Round-Up, Alby Order the
  Parts (the island + farm copies never render together, so sharing the glbs
  is safe). (3) Esc quits any farm challenge (panel keydown). (4) All three
  challenges are now **15 rounds per set** — the 5-concept arcs unchanged,
  THREE rounds per concept via `stageForRound`/`roundUpStageFor`/
  `orderStageFor` (rounds carry `roundIndex` + `stage`; maxes: fence/order
  375 pts, round-up 15). (5) The fence marker is now a BIRD perched on the
  rail: `"fence-bird"` in characterModels.js → `bird.glb` (drop into
  public/models/characters/; "air squat" clip = idle, "headstand flip" =
  sliding; primitive fallback bird until the file exists — tune
  modelScale/rotationY on first look). (6) The records board became a TROPHY
  BENCH (`model:"bench"` in Interactable.jsx + live `TrophyShelf` cups in
  FarmScenery): gold 100% / silver 75–99 / bronze 50–74 per challenge, pure
  logic + dialogue lines in `data/farm/farmRecords.js` (checks FD1–FD2).
- **Crate Packing (F6, built 2026-07-16; v2 same day):** HCF via the
  COMMON-GROUPS model, in the barn yard (`CRATE_AREA` (13,-25), front-on
  locked camera `crateMode`, player parked — tap-only like the garden).
  **v2 (teacher feedback):** the number = a GROUP SIZE, made visible: piles
  are countable ARRAYS of fruit (rows of 6, ≤36 each), choice crates show
  their capacity as SOCKETS + a "groups of N" chip, and tapping ANIMATES the
  division — fruit fly one-by-one (staggered, with a hop) into groups of
  that size on trays in front of the pile; non-fitting fruit tumble to a
  spill row glowing red (the remainder made physical). Chips read
  "24 = 2 groups of 12". HCF = 25 pts + confetti; smaller common factor =
  splits but 8 pts ("bigger was possible"); non-factor = leftovers + shake,
  0 pts. 15 rounds, 3 per stage: HCF 2–3 → 4–5 → 6–8 → 8–12 → coprime traps
  (HCF 1 = only groups of 1) + large HCFs. The SIMPLIFY-fraction framing was
  REMOVED (didn't land). Solutions-first: hcf × coprime multipliers so gcd
  is EXACT. **v3 polish:** STEEP ~48° close camera (fruit/sockets read
  large), leftovers land on raised RED reject trays BESIDE each pile (west
  of apples / east of pears — never occluded), player parks off to the
  front-left by Pearce facing the area, hay bales moved west of the barn,
  prompt = teacher's wording ("both piles must use the same group size…").
  **v4:** the instruction card shows ONCE ("intro" store status → Start), then
  only a slim round/points strip remains; verdicts moved IN-WORLD (floating
  chip + per-pile confetti over the groups on HCF, leftovers EXPLODE in a
  golden-angle scatter on a red glow disc); rounds AUTO-ADVANCE after 3 s
  (Enter skips). Idle look = a HARVEST SCENE (big crates + scattered fruit)
  so the area reads on approach. The trophy stand moved to the crossroads
  (9, 7.5) and renders the teacher's **public/models/trophy.glb** (10 spaces
  + a grand-trophy top spot, criteria TBD; `TROPHY_STAND_SCALE`/`CUP_Y`/
  `CUP_Z` in FarmScenery need a live tune) with the 4 dynamic cups on top;
  Interactable gained a `"none"` model (interaction/badge only) for it. Host: **Mr. Pearce** (`characterId:"pearce"`
  — schoolyard + farm never co-render). Where it lives: pure maths
  `src/data/farm/cratePackingChallenge.js` (gcd/factorsOf exported); state
  `src/game/cratePackingStore.js`; 3D `src/game/CratePackingChallenge.jsx`
  (imports ConfettiBurst, now EXPORTED from OrderPartsChallenge.jsx); card
  `src/ui/CratePackingPanel.jsx`; best `mma-farm-crate-best`; the trophy
  bench has a 4th cup + records row. Checks FE1–FE5
  (`runCratePackingChecks()`, → **420** total). 4-way exclusivity via
  `exitFarmChallengesExcept()` in interaction.js.
- **World dressing (F7, built 2026-07-18):** the farm runs on LATE-AFTERNOON
  light (warm sky `#f6d9a8` in regions.js + a low golden sun/hemisphere in
  World.jsx via `isFarm`). New in FarmScenery: `BoundaryFence` (tall 3-rail
  fence at ±58/±46), `HorizonHills` (10 hazy hill domes out in the fog, on a
  pasture plane extended +100), `AutumnTree` liquid ambers (`AUTUMN_TREES`
  in-bounds w/ colliders + `DISTANT_TREES` past the fence), and
  `BigLiquidAmber` at (-30, 20): a 2.1× amber over a 44-leaf carpet whose
  leaves FLUTTER (kick + spin + settle) when the player walks through.
  Crate Packing layout pass: piles moved beside the crate row, fruit r 0.24,
  BIG `.fc-count-chip` labels BELOW the row.
- **Main character swap (W7, built 2026-07-18):** the player is now the
  teacher's rigged **main1.glb** (public/models/characters/, config
  `player` in characterModels.js) via `characters/PlayerCharacter.jsx`:
  movement-driven clips — idle / walk / run / "jump over obstacle" — from
  `playerState.animMode`, published each frame by Player.jsx (airborne → jump;
  displacement → walk/run; else idle). Controls changed: **Space = jump**
  (was Shift; Space preventDefault'd), **Shift = run (2× speed + run
  clip)**; HUD hint text updated. The CHARACTER CREATOR was retired:
  CharacterCreator.jsx is now a simple welcome screen (name + optional
  student code + a spinning main1.glb preview); the avatar-customisation UI
  is gone but avatarOptions/PlayerAvatar remain as the model's fallback and
  the cloud-avatar plumbing (W3-B) is untouched. ⚙ menu label → "Edit name".
  ALSO: fence sets now guarantee consecutive targets differ (> 2× tolerance
  — the bird must move every round), horizon hills pushed fully OUTSIDE the
  boundary fence (footprints clear of ±58/±46; pasture plane +160).
- **The Milk Splitter (F8, built 2026-07-18):** terminating vs recurring
  decimals — the machine in the NW "dairy corner" (`MILK_AREA` (-40,-28),
  milk truck parked beside, locked front-on `milkMode` camera) SHARES n L
  among d cups by performing the division: the display grows digit-by-digit
  (long division live), the tank drains, cups fill; terminating → tap stops
  (✋ green); recurring → the drip + digits LOOP forever (🔁 pulsing) — the
  loop IS the concept. Two-part rounds: A) predict by tapping the STOPS
  (green) / REPEATS (purple) chute (+10); B) pick the correct DOT-notation
  jug from 3 options (+15; distractors = truncated-no-dots + misplaced-dot /
  spurious-dot + digit-mash) — so a coin-flip can't carry a round. 15
  rounds, 3/stage: terminating units → recurring units → mixed (1/8) →
  non-unit → simplify traps (3/6 STOPS) + the 1/7 six-digit showpiece.
  Correct jugs shelve up on their chute with a count. Host: **Milkman
  Pearce** (pearce, freed from crates by Peck). Pure maths (long-division
  `decimalExpansion`, 2s-and-5s rule, combining-dot `milkNotation`)
  `src/data/farm/milkSplitterChallenge.js`; state
  `src/game/milkSplitterStore.js`; 3D `src/game/MilkSplitterChallenge.jsx`;
  card `src/ui/MilkSplitterPanel.jsx` (crate-style pacing: full pour → 1s →
  `applyCamShake` + reason card; celebrate auto-advances). Best
  `mma-farm-milk-best`; trophy stand has a 5th cup. Checks FF1–FF5
  (`runMilkSplitterChecks()`, → **425** total). The parked truck renders the
  teacher's **public/models/milk-truck.glb** (Meshy tanker, ~9.9 MB —
  consider a leaner re-export; `MILK_TRUCK_SCALE` in FarmScenery needs a
  live tune), primitive-truck fallback if it fails.
- **The Weigh Station (F9, built 2026-07-18):** rounding + ≈, in the
  BACK-RIGHT (NE) corner (`WEIGH_AREA` (48,-38), locked front-on `weighMode`
  camera). A big analogue scale (trembling dial needle) with a ZOOMED
  NUMBER-LINE BEAM above it: lower candidate ← ticks + red pointer at the
  exact reading → upper candidate — rounding as LOCATING ("tap the closer ≈
  sign"), not a digit rule. 3 tappable ≈ signs (3rd = misconception:
  wrong-place / midpoint / "pay the exact amount"). 15 rounds, 3/stage:
  whole kg → 1 dp → 2 dp incl. EXACT-HALFWAY ties (round UP) → money to 5c
  ("tap what they pay") → JUDGEMENT rounds (3 scenario cards, tap the job
  where exact/≈ fits; bank in `WEIGH_JUDGEMENT_BANK`). **v2 (teacher
  feedback, Decimal-Zoom-tool flow):** numeric rounds are TWO-part — A)
  DRAG the estimate marker on the beam (click/drag or ←→ nudge; NO pointer
  shown) then "Lock it in" → fence-style bands `WEIGH_LOCATE_BANDS`
  (🎯 BULLSEYE 10 / 6 / 3 / 0) + the TRUE green pointer reveals; B) TYPE
  the rounded value into the input box (+15; `checkRoundedInput` accepts
  $/kg/equivalent forms). 10+15 = 25/round. ALL values integer
  thousandths/cents — zero float dust. Host = generic placeholder NPC
  ("weigh-host", no glb yet). Pure maths
  `src/data/farm/weighStationChallenge.js`; state
  `src/game/weighStationStore.js`; 3D `src/game/WeighStationChallenge.jsx`;
  card `src/ui/WeighStationPanel.jsx` (celebrate auto-advance / shake +
  reason card). Best `mma-farm-weigh-best`; trophy stand has a 6th cup.
  Checks FG1–FG5 (`runWeighStationChecks()`, → **430** total).
- **Milk polish (same day):** jugs are churn-sized in 1–2 rows (7 = 4 back +
  3 front, `jugPos`), churns idle-only + moved beside the machine, dots on
  recurring notation now drawn by CSS (`ui/MilkNotation.jsx` DottedText —
  the combining char rendered off-centre), the pour is DROP WAVES (one drop
  into EVERY jug per decimal place, shrinking each place; single-digit
  cycles show 5 repeats, 1/7 one cycle then the endless small loop), and
  the "Press E" prompt/tap-confirm are suppressed during ANY farm challenge
  (`game/farmChallengeActive.js`). Milk host is now a generic placeholder
  ("milk-host") awaiting a teacher glb.
- **The Trading Post (F10, built 2026-07-18):** FDP conversions as commerce,
  in the eastern gap BETWEEN the pig pen and sheep paddock (`TRADE_AREA`
  (38,-1), locked front-on `tradeMode` camera, player parked). THREE stalls
  in an arc — Fraction Fred (blue) / Decimal Dot (orange) / Percent Penny
  (green) — each pricing in its OWN notation. A crate lands on the trading
  table priced in ONE notation; the student taps the SAME-value tag at each
  of the other two stalls (3 tags each; distractors = ×10/÷10 scale slips —
  60% vs 6%). Both right → +5 bonus, confetti + the full chain chip
  ("3/5 = 0.6 = 60%"); any wrong → shake + chain reason card. 10+10+5 =
  25/round, 15 rounds, 3/stage: benchmarks → fifths/tenths → twentieths +
  eighths (12.5%) → BULK DEALS (improper fractions, always
  fraction-sourced; chain shows the mixed form "7/4 = 1 3/4 = 1.75 = 175%")
  → fluency mix. ALL values integer thousandths of a coin — exact. Host =
  generic placeholder NPC ("trade-host", no glb yet); stall keepers are
  primitive bodies. Pure maths `src/data/farm/tradingPostChallenge.js`;
  state `src/game/tradingPostStore.js`; 3D `src/game/TradingPostChallenge.jsx`;
  card `src/ui/TradingPostPanel.jsx`. Best `mma-farm-trade-best`; trophy
  stand has a 7th cup. Checks FH1–FH4 (`runTradingPostChecks()`, →
  **434** total).
- **Future:** more in-world challenges (share the feed, partition the paddock
  area), cloud save + a portal topic entry, farmer NPC delivering the
  missions, Meshy cow/pig/sheep models replacing the marker cows; a Meshy
  trophy-STAND glb to replace the primitive bench (wire like the characters:
  keep the cups dynamic).

## Rules of thumb
Don't break: story/onboarding/missions/badges/unlocks/MathLive/diagrams/
answer-modes/collision/jump/camera/gates/touch-controls/graphics-toggle. Run the
full system checks after changes. Re-export any new glTF characters as Meshy
Low-Poly (~7MB) before deploy; keep `public/models/characters/` lean.
When adding curriculum topics: solutions first, coefficients built backwards;
skill ORDER carries the concept progression, levels 1–5 carry numeric
difficulty per `DIFFICULTY_INTENT`; mirror new topics in the website
`adventureManifest.js`; add a `run<Topic>Checks()` block; never let a diagram
datum leave its plotted range.
**The journey (2026-10-13):** a NEW world gets a slot in `JOURNEY_WORLDS`
(data/journey.js — its place in the order, its island portal id, gate words)
and a first-visit card in `WORLD_INTROS` (data/training.js), or its gate is
simply open. Which gates are open is DERIVED — never store it. New fixed
coach / card strings need Farsi + Arabic (JY7 checks the coach's).
**Cloud progress (2026-10-13):** a new per-student thing kept in
localStorage only travels between devices if its key matches `SYNCED_KEY`
(cloud/progressMerge.js) — a new world's `mma-<world>-<id>-best` keys do if
the world is added to that pattern; a new progress-store field travels if
it's in `PROGRESS_FIELDS` and has a merge rule in `mergeProgress` (and in
`applyCloudProgress`'s list). Never write the cloud doc from anywhere but
progressSync.js.
**Dialogue + training (2026-10-13):** every conversation goes through
`ui/dialogue/DialogueBox.jsx` (never a bare `.modal-card` again); a NEW
speaking character gets an entry in `ui/dialogue/speakers.js` (colour,
role, and a portrait rendered from its glb into `public/portraits/`). A new
training step needs `done` + `prompt` ({keys, touch, near?}) in
training.js, and the TrainingPrompt knows how to draw it.

**Hazards + keys (2026-10-13 evening):** deep water is a WIPE-OUT to the
spawn (a region marks water with `hazardKind: "water"` or
`hazardInfo().kind`, plus `waterLevelAt` so a fall triggers at the
surface); lava is a GUIDED hop (never put the old ballistic bounce back —
it looped). ENTER is the interaction key: a new Enter handler must
`preventDefault()` when it uses the press, and interaction never fires
from a text box, a focused card button or within 0.5 s of a conversation
closing. A new challenge screen uses the `.qcard` / `.fincard` look
(polish.css), never a bare first-version modal.

### Challenge demos (STANDING RULE, 2026-10-24)
Jeff's instruction: every challenge teaches its rules with a **live
demonstration — two worked examples — never written instructions**, with a
way to watch it again mid-game and to skip it. Before calling a new
challenge done:
- **Write its demo** in `src/game/demo/scripts/<world>Demos.js` and add it
  to `registry.js`: `{ key, name, icon, host, store, rounds(), examples:
  [ex1, ex2] }` (+ `setup` if `start()` derives per-round state from
  rounds[0], `endsOn: "feedback"` for one-answer rounds, `maxPoints` if a
  round isn't worth 25). The host must have a face in
  `ui/dialogue/speakers.js`.
- **Two examples, gradual release:** example 1 thinks aloud through every
  step; example 2 asks the watcher to predict (`d.think`) before each
  decision, then shows it. One idea per caption, the numbers in `**bold**`,
  name what's on screen, a `d.step(n, "title")` per part of the round.
  Pick REAL rounds from the challenge's own generator with `roundWhere`
  (friendly numbers, no traps — the demo teaches the rules, the game the
  rest). End each example on the right answer with full marks.
- **Every action through the helpers**, aiming at what a student would
  touch AND naming the store action it stands for:
  `d.tap(d.btn(/Throw/), () => st().throwSplit())`,
  `d.type(d.input(), 13, (t) => st().submitSum(t))`,
  `d.drag(from, to, (t) => …)`, `d.until(pred, { dry })` for anything an
  animation or a panel timer finishes. Small 3D things get a named
  `<DemoPoint>` (or `ref={demoAnchor(name)}`) on the stage; card buttons
  are found by their text (or a `data-*` tag). Never set store state behind
  the student's back where a button exists.
- **No written how-to on the card:** the challenge opens on `SnowIntro` /
  `DemoStartCard` (the ready card), its round header carries `DemoButton`
  (`SnowRoundHead` has it already; farm-style heads add `<DemoButton />`
  and wrap the round text in `<DemoRound>`). A card keeps its task prompt,
  live counters and feedback — not "tap X, then Y".
- **Panel timers that advance a round** must respect
  `useDemo.getState().hold` (RoundCelebrate does). Anything a demo holds
  down (a key, a walk target) gets a `d.cleanup(fn)`.
- **Words that fit the device:** never name a key in a caption without a
  touch version (`useUI.getState().touchMode` → "joystick", "tap"). An
  answer box a challenge pins OUTSIDE its panel must be added to `PANEL`
  in demoRunner.js (targets) and to `useConsoleSide` in DemoOverlay.jsx
  (so the console never covers it).
- **Verify:** DM1–DM5 pass (they run every demo headlessly), then play it
  in the browser harness at desktop + phone + iPad — walk the player to
  the challenge first (stages only mount nearby) — and read the DEV
  console for `[demo] no target:` / `[demo] finished early` warnings.

### Phone / iPad / small-screen compatibility (STANDING RULE, 2026-10-11)
Jeff's instruction: **all future challenges and updates include iPhone / iPad /
small-screen compatibility.** Students play on school iPads and their own
phones as well as computers, so nothing ships that only works with a keyboard
and mouse. Before calling any change done:
- **Every action has a touch path.** Anything bound to a key (E, Space, Shift,
  arrows, Enter, Esc, number keys, M, Q, /) also has an on-screen button or tap
  target. Never show keyboard-only instructions to a touch player (check
  `useUI.touchMode` and give touch wording instead).
- **Tap targets ≥ 44 px** (Apple's minimum) for every button, chip, choice and
  3D object the student taps; give small 3D objects a bigger invisible hit
  mesh. Drags must work with a finger (pointer events + `setPointerCapture`,
  `touch-action: none` on the drag surface only).
- **Fit the screen, never clip.** Test the layout at iPhone portrait (390 × 664),
  iPhone landscape (844 × 390), iPad portrait (810 × 1080) and iPad landscape
  (1080 × 810) as well as desktop. Use `dvh` (with a `vh` fallback), never a
  bare `100vh`; respect `env(safe-area-inset-*)`; long cards scroll inside
  themselves; nothing important sits under the on-screen controls or the
  notch. Bottom-docked challenge cards must leave the 3D stage visible.
- **Typed answers on touch:** avoid the OS keyboard covering the card — use
  `inputMode` (numeric/decimal) at minimum, or the on-screen keypad.
- **Camera framing:** challenge cameras fit from the live aspect — check the
  stage still reads in portrait and in the short landscape phone view.
- **Verify** with the Playwright phone/iPad emulation harness (screenshots at
  the four sizes above, driven with touch taps) before syncing, and note any
  device-only checks still needed in the DONE section.
- **Use the kit (2026-10-11):** put a new challenge's card inside a
  `.farm-challenge-panel` (bottom dock = add `snow-dock`) — the stage-viewport
  tracker then frames its locked camera into the free screen area on phones
  for free, and mobile.css fits / scrolls / pins its buttons; wrap button
  labels that mention keys in `kh("… (Enter)")` and story lines are passed
  through `touchWords()`; if the scene asks for taps on small 3D objects,
  give the card the same choices as buttons when `useUI.touchMode`; world
  tap handlers must go through `queueTap()` (game/touchGesture.js); anything
  that should hide the joystick/Jump goes through `playerState.touchCaps`.

