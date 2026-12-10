# BIN TOSS: STUDENT INTERACTIVE — a 3D game

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-28. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-28): BIN TOSS: STUDENT INTERACTIVE — a 3D game** at
`interactive-tools/stage-4/statistics-probability/bin-toss/student-interactive/` (index.html + vendored `three.module.min.js?v=954c1c22`,
three r170, MIT; plain three.js, NOT R3F — no build step). Under MA4-PRO-C-01 (toolLinks kind "Game", toolFamilies folds it into the
Bin Toss row, homepage Interactive card, pill 47 → 48); first row of the teaching tool's Tools menu. No Firebase / sign-in;
localStorage `mmt.binTossGame.v1`; test hook `window.__BTG__`. **SOURCE: `tools/bin-toss-student-interactive/`** (`parts/` physics.js,
game.js, style.css, body.html → `python3 assemble.py` next to a copy of three.module.min.js; `mc.js`/`mc2.js` Node calibration,
`behave.py` Playwright, needs `--use-angle=swiftshader`). Edit the parts, re-assemble, copy index.html across.
* **Flow:** intro → choose spot (Front 2 m / Middle 4 m / Back 6 m; cards, floor markers or keys 1–3; data kept per spot) → practice in
  batches of 10: vertical ANGLE slider (15–75°, ↑/↓) → Lock in → POWER meter (triangle wave, 2.4 s) → THROW (Space) → results (fraction,
  decimal, %, table of all spots) → set the cost to play ($1–$49) → stall day (customers auto-throw at ×1.9, Skip button) → day report
  (collected − paid out, expected winners from the data, break-even = P(in) × $50, verdict, stars at $1/$75/$150, log).
* **Physics is DOM-free** (`<script id="btPhysics">`, `var BTP`): bin rim R 0.2 m, H 0.42, ball 0.05, drag, rim/side/floor/wall/ceiling
  (2.8 m: steep throws from the back hit it). `BTP.band(spot, angle)` = the widest run of meter values that go in with no wobble = the
  green SWEET SPOT drawn on the meter (cached; none at some angles). Randomness = launch noise `NOISE {speed 1.4%, yaw 0.027 rad}` +
  the student's timing. Calibrated (mc.js): average timing ≈ 67% front / 39% middle / 22% back. Change R, NOISE or METER.period → re-run mc.js.
* **Cost to play (design decision):** the student OWNS the stall. Queue length falls as the price rises: `queueFor(p) = round(28 × (1 − p/50))`,
  so charging $50 is not the answer; best expected price sits halfway between break-even and the prize. **Customers throw "about as well
  as you"** (`customerModel`): the student's median angle + power ~ N(sweet-spot centre, σ) with σ = median |miss| / 0.6745 clamped
  1.6–7. The median makes deliberate bad practice throws useless (sandbagging 0/10 from the front still gives ~33% customers). mc2.js:
  customer rate tracks the player's own rate within a few points at every spot.
* **CHOOSE YOUR CHARACTER (2026-11-28): the 21 Adventure characters, with a throw made in code.** The game loads the glbs straight from
  `game-platforms/mills-maths-adventure/models/characters/<id>.glb` (relative `../../../../../`; nothing copied — **do not rename or
  remove those files** without updating `CHARS` in game.js). All 21 share one Meshy 24-bone skeleton with the same bone names, but none
  has a throwing clip, so no clip is played at all: `poseActor()` AIMS RightArm and RightForeArm (world-space, `aimBone`) at four key
  directions — hold, wind up, release, follow through (`POSE`) — and leans the lowest spine bone; everything else stays in the bind
  (A-) pose. One scalar `armX` (3.7 wind · 3.3 hold · 2.786 release · 1.7 follow) drives both the Adventure models and the block-kid
  fallback. The ball rides the hand and is eased onto the exact physics release point during the swing, so every character throws
  identically. Size: `clamp(1.05/shoulder, 1.25/h, 1.5/h)`. `Fig` = a figure that shows the block kid until its model loads (or if it
  fails). Stall customers = 4 random other characters (`stallPool`, preloaded on the price panel), cloned with SkeletonUtils; queue shows 9.
  Vendored beside index.html (three r170, imports patched to `./three.module.min.js?v=954c1c22` — the SAME URL as game.js or three loads
  twice): GLTFLoader.js, BufferGeometryUtils.js, SkeletonUtils.js, meshopt_decoder.module.js (the glbs are meshopt + webp). Picker
  thumbnails = one sprite `chars.webp` (7 × 3, order = `CHARS`), rendered by `tools/bin-toss-student-interactive/thumbs.html`; a new
  character needs a `CHARS` row and a re-rendered sprite. Saved as `S.char`.
  Winners celebrate (Jeff 2026-11-28): `poseCheer()` aims BOTH arms up and the figure hops for ~1 s (`cheerT`), in practice and for stall customers. Staff stay in the picker (Jeff's call).
* Missed balls stay on the floor and each throw's arc stays in the air (green in, red out) until the next batch. Sound = WebAudio synth, toggle.
* Verified: 29 Playwright checks (keys, real drag, lock/unlock, meter, 10 throws, reload keeps data, price, queue, skip, a full animated day,
  money adds up, reset), screenshots at 1366×768 and 390×780. Not done: saving results to the Student Platform, AR/FA, a hide-the-sweet-spot hard mode.
