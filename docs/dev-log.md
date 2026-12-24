# Sugar Fighting | Development log

[Game vision](00-game-vision.md) · [Platform roadmap](platform-roadmap.md) · [Original plan](project-plan.md)

## Current progress

Updated 2026-12-24 · Ten-stage private playtest

| Work | Status | Evidence or next checkpoint |
| --- | --- | --- |
| Preserve the prototype | Done locally | [Original snapshot](../legacy/SugarFighting_prototype.py) and assets retained in the checkout. |
| Campaign | Playable | [Player guide](../experiments/strawberry-lake/PLAYER.md): ten stages, five bosses, a practice drill and thirty mastery stars. |
| Runtime and tooling | Playtest | [Offline browser build](../experiments/strawberry-lake/build.cjs) with separate Node and Chromium tests. Python work remains separate. |
| Desktop delivery | Private preview | [Hosted tests at 8586bf4](https://github.com/ingrid-liu/Small-Side-Project-1-SugarFightingGame/actions/runs/51648496835) passed Windows Edge, Mac Chromium and isolated WebKit. Check visible desktop play and signed distribution on clean machines. |
| Gameplay and audiovisual tests | In progress | Verify difficulty with human players, review the mix by ear and check scene movement. |
| Public release | Not cleared | Resolve media rights and distribution requirements before publishing. |

## 2026-12-24 | Sugar Evil and variable rain | 0d3598fc6eb3

- Added a postgame stop with five returning bosses and a 144 HP black cell. The 180-second clock, gear and spent protections carry across phases. Fire locks, splits at half health, and broods grow from two to eight. A fixed-input replay cleared with dodging and lost when stationary. Human balance is still open.
- Added travel, stage selection, recap, album, return story, score, Hell stars and portable progress without changing the main 30-star goal. Older clears fall back to the stage-ten kit. Sound originals could not be saved; this build uses retimed in-game recordings.
- Clipped the stage 3 and 7 dessert animation layers and fixed their lighting. Compared photo pixels in both story directions.
- Removed fixed opening positions and periodic targeted rain. In 10,000 seeded samples (seed 19), 1,934 openings had a sweet within 45 pixels of the starting lane; 1,228 independent extra drops landed there. Telegraphs still target the player.
- Full suite passed 384 tests before final refinements. Rechecked route, recap, album, photos, opening distribution and campaign inputs after changes. Explicitly select Outfits during package checks because a 30-star replay opens the badge shelf.

## 2026-12-24 | One score panel and last-heart forecasts | cd90b3a61c9e

- Keep personal best and current score in the clear dialog. Enable Continue only after all earned stars settle. The return photograph keeps cumulative mastery, unlocks, story and destination without repeating the score. The frozen player pose no longer retains a hit flash, recoil or press shake.
- Chain previews now account for lethal contact, locked strikes, vents, existing immunity, unused defenses and pending Mint Patch healing. Same-tick hits still score. This remains a stationary forecast, not a guarantee about future spawns or movement.
- Verified the packaged browser replay, restart and recap for local and HTTP installs. Checked four return scenes at gameplay scale.

## 2026-12-24 | Stage celebrations | aabba63d875b

- Every campaign win now saves the settled score, holds the arena and waits for Continue. The final five seconds of survival use a gold timer. Boss fragments settle before the result appears. Story returns and the final homecoming still follow the summary.
- Award contiguous stars for this attempt only. Show the objective, score, personal record, chain, close dodges, health and individual goals. Use the existing Sound card, reward and spark recordings with the effects setting. No new audio files.
- Special enemies can occupy any formation slot. Concurrent cannon and ground warnings expire independently. Split sweets near walls fan inward instead of hiding a projectile behind its sibling.
- The packaged offline and HTTP campaigns passed locally. Hosted Windows and Mac WebKit passed on the prior warning mix build (4760323); the new celebration still needs hosted verification.

## 2026-12-24 | Optional warning mix | 55af6e0985ef

- Added an opt-in warning dip in Settings and Sound Lab. A playing warning halves the music briefly without restarting it. Retriggers refresh the release instead of stacking. Muting, changing tracks or opening a draft cancels recovery.
- Covered accepted and rejected cues, playback recovery, preference persistence and offline track changes. Replayed the browser archive and both web layouts through all ten stages locally. Mac bundle verification passed without an app launch.
- Compare Sugar Rush with and without the dip before deciding whether to change the default. Automated volume checks cannot assess listening comfort.

## 2026-12-24 | Gummy Forest approach timing | e1b846e75404

- Stage 4 keeps its bounce above the field but settles into the landing lane by y=170 instead of y=269. No changes to HP, shots, armor or rewards.
- Split draft and formation random draws per stage. Compare three gear priorities, five seeds per batch and two steering rates using tests/bench/campaign.cjs. Both builds use the same benchmark. Do not compare directly to older shared-RNG runs.
- At 5 Hz steering, forest clears among arrivals rose from 4/15 to 13/15 on the initial batch and 4/12 to 9/12 on a separate holdout. Holdout damage per forest attempt fell from 2.83 to 1.42. At 15 Hz, holdout forest clears rose from 14/15 to 15/15.
- On the new build, all 44 attempts reaching Molten Pudding across both batches won with at least 16.7 seconds left. Leave the timer alone until human feedback. The bot steers in discrete steps, holds fire and spends charge immediately. These are not human win rates.
- 37 targeted checks passed, plus local desktop verification of offline and HTTP campaigns, restart, recap and Mac bundle contents. Hosted PR checks passed on the preceding milestone 95b2ce3.

## 2026-12-24 | Private review build 87f0d331f91d

- Reproduced the failed three-stage replay at 38.175 seconds: the script stayed on the locked Queen lane with one heart. Keep the encounter unchanged and react to the displayed gap after 300 ms. A separate control checks that standing still costs a heart.
- Added attempt-local first-event times to the optional report and a [five-player observation sheet](playtest-review.md). Updated current entry points and identified historical rules.
- All 362 local checks passed. Local desktop verification covered offline, loopback and split builds, ten stages, restart, recap and Mac bundle integrity. GitHub Windows succeeded on b777dfb; the Mac job was cancelled without a runner, not a pass. Native launch, human observation and public release clearance remain open.

## 2026-12-24 | Macaron Queen: cracked shell and aimed pairs

- At 12 HP or below, keep the Queen's current warning, then alternate aimed and standard volleys at the original cadence. Brackets mark the captured position; the mint arrow identifies the reachable gap between pairs.
- Passed 39 targeted checks including all 677 integer lock positions, threshold skips, freeze, practice retry, boss rush and both campaign replays. Captured and inspected the shell change and escape marker in a staged combat replay.

## 2026-12-24 | Local playtest reports and build identity

- Build b3edff5d1f92 identifies the assembled HTML, English text, scripts and game media across both exports. Settings offers an optional difficulty rating and a copy-only attempt summary. No automatic submission or save data is included.
- Passed 20 focused tests plus local desktop checks for the offline archive, HTTP builds, campaign replay, reinstall, restart, recap and Mac bundle. Native Finder launch was not tested. The earlier hosted Windows check at 5b86ad4 passed; GitHub cancelled its Mac job before allocating a runner.

## 2026-12-24 | Twin Scarves at 15 stars

- Unlock a matching pair halfway to Star Master. Choose the scarves in Keepsakes without replacing boots, clips or badges. Show them on the shelf, in combat and along the route. Preserve the choice in optional version-one save data.
- Passed 59 checks covering the 15-star crossing, replay, 44 Taro frames, Mochi’s ready charm, save transfer, layout and two complete campaigns. Verified the shelf and running sprites visually.

## 2026-12-24 | Gummy Forest: follow the red thread

- Stage 4 introduces two gummy bears linked by the story thread. A direct shot clears the pair for one hit plus 100 bonus points; a charged shot prioritizes the twin. The guide and introduction explain the choice.
- Verified 38 unit checks and 11 browser checks, including simultaneous shots, piercing, prediction, two complete campaign runs and all 30 stars. Checked pixel sprites and the 200-point result in a captured replay.
- Earlier enemy drill revision f586e85 passed all 346 tests in [six hosted suites](https://github.com/ingrid-liu/Small-Side-Project-1-SugarFightingGame/actions/runs/51656280392).

## 2026-12-24 | Practice late enemies from the Field Guide

- From the title or a paused run, rehearse three clean waves of Ricochet, Split Sweet or Cherry Cannon. Keep split targets and active shots in the drill until resolved. Restore the selected guide entry, stage, loadout and frozen campaign on exit.
- Use fixed 120 Hz combat steps to match charged-shot previews. Verified a grazing two-target shot at simulated 60, 90, 120, 144 and 165 Hz. Browser tests also cover three drill types, replay, contact retry and a narrow paused-game round trip.

## 2026-12-24 | Choose a replay from Home Again

- Select any cleared stop by pointer or arrow keys. Show its missing goals before walking back across the map. Keep campaign records untouched until the next clear.
- Cover scaled hit targets, double clicks, keyboard focus and both recap rows in browser tests. Local desktop checks passed offline and loopback campaigns, reinstall, restart, recap and Mac bundle verification. Finder launch remains a manual check.

## 2026-12-24 | Keep combat audible without Web Audio

- Route existing clips through a shared four-voice budget even when the browser lacks Web Audio, rejects initialization or cannot decode a sample. Restore the trimmed shot, pop, chain and vent cues, including their playback speeds. Cancel pending tails across scene changes and mute.
- Passed 172 audio and unit checks, including real media playback without an audio context and delayed start cancellation. Verified all ten stages offline and in both loopback builds on Mac Chromium. Human listening review remains open.

## 2026-12-24 | Hold Space into combat

- Reproduced a held Space starting the opening but leaving the launcher idle. Carry the physical hold through the kitchen or chapter wipe, including Skip and reduced motion. Release, focus loss, pause or drafting clears it. Other focused buttons retain their own actions.
- Passed 57 interface and story tests, including keyboard-only starts, cancellation and held Space across card selection. Verified all ten stages and restart in the offline and both loopback builds on Mac Chromium.

## 2026-12-24 | First hosted gameplay gate

- [Run 51651407228](https://github.com/ingrid-liu/Small-Side-Project-1-SugarFightingGame/actions/runs/51651407228) verified 436a8ad on Ubuntu with Node 24: 148 unit, 61 combat, 49 progress, 21 audio, 33 interface and 21 story checks. All 333 passed without skips. No game archive was uploaded. This is separate from desktop packaging and human playtests.

## 2026-12-24 | Modular gameplay checks

- Split rule, combat, progress, story, audio and interface checks into independent jobs. Build one temporary offline HTML per browser invocation, retaining fresh browser profiles and the single-file fallback. Keep diagnostic frame timing and long balance runs opt-in.
- The first full run exposed an outdated Truffle marker probe. Updated the outer-lane height and added a second pixel check for the dot. All eight encounter and guard tests passed on rerun. Local unit suite: 148 checks in about 1.25 seconds.

## 2026-12-24 | Boss finish and return to the kitchen

- Capture the final campaign frame with settled score and empty boss bar. Scatter pieces of the actual boss sprite within the existing 1.2-second red thread wipe. Keep practice and survival separate, suppress shards with reduced flashes and bypass the wipe with reduced motion.
- Passed 178 checks before the final warning cleanup. Reran 13 focused checks including all five boss finishes, motion changes, recap, 30-star replay and wipe boundaries. Verified ten stages and restart in offline and both local web builds on Mac Chromium.

## 2026-12-24 | Opal Star for complete mastery

- Unlock a fourth keepsake on earning all 30 stars. Equip the new badge once, including on a replay clear. Existing perfect profiles retain their look. Store the optional selection in version 1 backups only for eligible players.
- Passed 177 regression checks and 17 focused checks (overlapping), including the full 30-star replay, 44 pixel poses, switching back to felt, outfit changes, reload and backup validation. Verified ten stages and restart offline and over both local web formats on Mac Chromium.

## 2026-12-24 | Truffle summons Cocoa Guards

- Three one-hit guards escort Truffle during alternate attacks. Punch a hole, pierce the line or cash it in as a Chain. Keep boss health and the deadline unchanged. The guide now has nine portraits.
- Compare five fixed seeds per steering strategy against a3da6c2. Mean stage 5 kill times: baseline 7.23 to 7.92 seconds, offense 8.91 to 9.68, survival 13.88 to 16.10. Both versions finished 14 of 15 campaigns. These are automated comparisons, not player win rates.
- Passed 196 tests including the steering comparisons, 30-star replay, five visible lane markers, temporary escort timing, piercing and aim parity. Verified offline and both loopback campaigns in Mac Chromium. Reviewed a charged three-guard clear for 600 points and zero direct boss damage.

## 2026-12-24 | Direct boss practice

- Revisit any cleared boss intro and borrow a stage-eligible card for practice. Retain it for retries. Exit restores the stage entry without the loan and waits for Play. Failed campaign attempts still restore their original loss.
- Passed 168 targeted tests covering all five time windows, cancellation, retry, keyboard focus, automatic playback, save isolation and existing Boss Rush behavior. Replayed all ten stages offline and over both local HTTP formats on Mac Chromium.
- Confirmed hosted Windows and Mac checks for 8586bf4, before the guide and direct drills.

## 2026-12-24 | Enemy field guide

- Add eight portraits using combat sprites, first stages and counter tips. Select a present threat on pause, including surviving split sweets and cannon shots.
- Correct the Chain cap in the guide and compare it to actual routes. Remove false ice cues from moving swarms.
- Passed 180 targeted tests plus the 335px portrait and pause check. Verified all ten stages offline and in both local HTTP builds in Mac Chromium. The earlier boss update passed Windows Edge; hosted Mac checks were still queued.

## 2026-12-24 | Late boss movement

- Molten Pudding bounces on the attack clock. The Sugar King reflects independently on both axes, above Taro's lane. Keep warnings, health and deadlines unchanged.
- Practice exposed a first-frame miss. Initialize every boss on its actual path. Check continuous movement, turns, timing and all five practice windows.
- Verified the ten-stage offline archive and both loopback formats in Mac Chromium including restart and recap. Mac bundle checks passed without a visible launch.

## 2026-12-24 | The thread reaches the crown

- Restore the story of Mochi joining the party in the first clear and its spoken announcement. Rotate the fairground spokes without moving the foreground. Pull the crown thread in sync with Taro's hand.
- Check the prop boundaries and still frames in Chromium, and review captures of chapters one, eight and ten.

## 2026-12-24 | Cherry Cannon

- Add a ranged cherry in stages nine and ten. It locks for one second, fires a destructible striped shot along a visible arc and falls. The shot can start a Chain. Freeze suspends both lock and travel.
- Checked 162 unit, campaign, hazard and dodge tests. After adjusting the barrel and floor marker, checked the rendered frame and reran 16 focused tests including a 30-star replay.

## 2026-12-24 | Playtest revision: swarms, armor and reactive enemies

- Vary wave placement, timing and shape. Add twelve-target swarms, triple armor, floor and wall ricochets, and telegraphed pairs of destructible minions. Leaks cost no hearts. Leave a four-second handoff before the Macaron Queen.
- Charge 8/8/20 on quick direct kills, 35 on ordinary grazes and 50 on stage hazards. Extra jumps grant no charge. Resolve up to 12 or 16 targets before dealing cards and preserve the new records in backups.
- Separate shield and revival offers when possible. Restore two hearts on lethal rescue. Mark the extra graze range and add flame, rain, lightning and press feedback with comfort overrides. New Sound files failed to download; the game uses retimed existing recordings.
- 310 of 311 tests passed before the stage 3 handoff. The failed three-stage replay and the thirty-star replay both passed after that change. All three desktop browser delivery checks passed. Earlier simple steering benchmark: 13 of 15 clears, not a human win-rate estimate.

## 2026-12-24 | Postgame Boss Rush

- Unlock a five-fight time challenge on the completed recap. Draft one card between bosses, reset hearts and defenses per round, and retain cumulative points and combat time.
- Keep the fastest clear separate from campaign data. Check exits from drafts, pauses and results, restarts and slower clears after reload.
- All 297 unit, browser and dodge tests passed, including a five-boss movement replay. Verified ten-stage offline and both loopback builds on Mac Chromium. Native package checks passed; visible launch was not tested.

## 2026-12-24 | Map turns and destination feedback

- Redirect a walk with arrow taps or unlocked markers. Preserve the current position and animation clock, ease Mochi across turns and draw directional signs only along the remaining route.
- Announce the selected stop, correct focus after Back or Mute, allow clicks on standing Taro and prevent a second click from skipping the story.
- Passed 155 unit and targeted browser tests including scaled pointer input, reduced motion, map progression, keyboard navigation and ten-stage persistence.

## 2026-12-24 | Charged boss aim

- Show predicted direct damage in the charged prompt and mark that portion of the boss bar in gold. Bracket a single visible blocker. No damage or difficulty changes.
- Model imminent volleys, boss arrival, freeze, boss defeat and time limits. The prediction assumes no future player inputs.
- Passed 143 targeted tests including live comparisons across all five bosses. Replayed all ten stages on Mac Chromium offline and over both loopback formats with restart and recap.

## 2026-12-24 | Private web export and on-demand sound

- Added a separate HTTP build with verified, cacheable media, retaining the self-contained desktop archive. Muted starts defer effect downloads until sound is enabled.
- Mac Chromium loopback: 9,741,565 bytes at first title readiness and 199,795 on restart. These are local transfer measurements, not a WAN benchmark.
- Passed 122 unit and focused audio tests and ten-stage offline, embedded HTTP and split HTTP checks. Public hosting and rights review remain open.

## 2026-12-24 | Portable save recovery

- Export a readable previous journey without swapping or overwriting a damaged active save. Check legacy keys for concurrent edits before replacing progress.
- Validate portable codes against import rules and report incompatible legacy cards without changing local play.
- Verified 122 unit and focused browser tests, including narrow-window recovery and two-window conflicts. Recorded the prior Mac cross-process check in the platform roadmap.

## 2026-12-24 | Check native relaunch separately from reload

Added isolated macOS 14+ WebKit profile checks with separate restore and
cleanup processes. macOS 13 keeps the in-process smoke test. Reconcile
system motion preferences after missed notifications. 262 local checks
passed plus both browser package paths and native compilation. Hosted
Windows passed on 8f591f1; the new cross-process check needs a Mac runner.

## 2026-12-24 | Finish replacing legacy gameplay effects

Six new Sound effects distinguish a graze, full charge, launch, portal,
card reveal and reward. Start the portal cue once per animated entry.
Restrict the classic comparison to Sound Lab and check every sample in
desktop browser readiness. Verified 126 checks and the six-case sample
suite with a new cue-order test. Both packaged browser campaign paths
passed; Mac bundle checked without a native launch. Confirmed none of
the three original effect recordings are embedded in the game. Original
battle music remains selectable. Human listening review is still pending.

## 2026-12-24 | Separate danger cues from defeat

Replaced all shared game_over.wav windows with four independent Sound
effects. Both the game and Sound Lab use the new clips. Verified trimmed
onsets, levels, source selection, lane warnings while muted, fallback,
pause and retry. 126 checks passed plus both packaged browser campaign
paths. Local Mac bundle checked without launching. Audition fatigue and
audibility over music before release.

## 2026-12-24 | Player-controlled reduced motion

Settings now remembers Reduce motion independently of Reduce flashes and
story auto-play. A system request takes precedence without overwriting the
player preference. Suppress idle movement, orbit trails, particles and
card lifts while keeping aim, warnings, damage, movement and timing intact.
Checked 140 unit and browser cases, then four comfort cases including the
new card focus regression. Verified narrow settings layout and both browser
archive campaign paths. Mac bundle verified without a native launch.

## 2026-12-24 | Motion in the real-world scenes

Added localized movement to the tea steam, macaron stack, chocolate drip
and caramel pudding using the existing photographs. Campaign and album
share the rain and kitchen return paths. Pausing the last unlocked beat
now resumes it; replay is reserved for a finished story. Browser pixel
checks isolate props from faces and lighting and verify still-mode stability.
33 focused checks passed, plus both packaged browser campaign paths.
Mac bundle and signature checked without local launch.

## 2026-12-24 | Caramel vents reward deliberate sidesteps

Molten Pudding alternates volleys with aimed ground eruptions in campaign
and boss rehearsal. Vents replace a volley rather than stacking with it.
The original 54 HP and 39-second fight window remain intact. At 120 Hz,
a six-card Storm kit lost at 33.5 seconds standing still and won at 32.9
seconds with sidesteps. A defensive kit still cleared before 58 seconds.
The dodge benchmark now uses ordered stage-entry kits without the previous
early Star Stitch. All four stationary samples lost and all four steering
samples won without damage. 125 checks passed including 30 stars, freeze,
graze and shield. Both browser archive paths passed; Mac bundle and signature
verified without local launch. Human timing feedback remains open.

## 2026-12-24 | Falling crowns before the Sugar King

A stationary Storm / Double Greens / Juicer build previously cleared stage
10 without damage in 46.8 seconds. Six aimed crowns now punish staying put
without reducing damage output. The same simulated loadout lost at 26.4
seconds standing still and won at 46.8 seconds with sidesteps and no damage.
The first lock moved from three to five seconds after the early wave cost
a clean star. Two campaign replays still earn 30/30 together. Verified 120
targeted tests and both packaged browser campaign paths. This is simulation
evidence, not a human difficulty rating. Stage 7 still needs a separate pass.

## 2026-12-24 | Berry Bounce and original battle music

Added a new 60-second default battle track with an independent, persistent
original recording option. Story and boss overrides return to the chosen
battle track. Playback failure falls back without rewriting preferences.
Sound Lab includes both recordings. 127 targeted checks passed, including
the loop boundary and offline fallback. Both browser archive campaign
paths and the Mac bundle verification passed; local native launch was
not tested. Loop feel, long-session fatigue and warning audibility still
need human listening.

## 2026-12-23 | Protect important sounds during volleys

Rank playback requests within the existing four-voice limit. Charge, launch,
boss arrival and results can displace ordinary gunfire. Separate warning,
damage and arrival with different playback rates and adapt the gain envelopes
to real playback time. The source remains the original defeat recording.
Sound Lab now exposes all 15 cues. Verified 111 unit and focused browser
checks plus the offline Sound Lab test. A storybook motion-change timeout
during the broader run passed both isolated and focused reruns. Subjective
listening and audio rights review remain open.

## 2026-12-23 | Measure combat rendering and skip frozen paints

Added an opt-in Chromium frame diagnostic and browser regressions for map labels,
chain charge, paused settings and resume. Avoid rewriting stable footer controls;
paint frozen combat frames again only after invalidation. In one muted 720p
headless comparison, one second of settled pause went from 62 paints and 124
footer mutations to zero of each. Stage 8 and 10 samples still reached 41
projectiles at about 60 callbacks per second. This measures browser scheduling
and JavaScript work, not physical display performance. Browser archives passed
both full campaign paths; Mac bundle and signature checked without local launch.

## 2026-12-23 | Story replay in the journey album

Album > Story replays two captioned scenes per cleared chapter on its own canvas and clock. It supports manual steps, chapter selection and five-second playback. Reduced motion starts paused. Credits from Settings cannot enter the viewer. Verified locked chapters, all 20 beats, return to defeat with progress and audio restored, and three viewport sizes. Passed 26 tests and both local packaged campaigns plus Mac bundle checks. Native launch not repeated.

## 2026-12-23 | Thread Combo

A campaign graze opens a two-second window on the simulation clock. Launch X in that window to thread three or more sweets together. A red route, stitched stars and a score callout celebrate the move without changing damage, points or mastery. The window is captured on launch, not on impact. Verified 22 tests, two local packaged campaigns and the Mac bundle. Captured a staged four-target sequence with the actual game simulation (1,000 points).

## 2026-12-23 | Sugar Rush boss soundtrack and draft focus

Boss fights and drills have an independent soundtrack switch. Sugar Rush starts at arrival, loops, ducks for drafts, resumes after pauses and falls back to the original battle track if playback fails. Included in Sound Lab. Measured levels and playback only; a listening review is pending. Fixed a stale draft key handler swallowing Escape immediately after a pick. Eight rapid input probes and 32 regression tests passed after the fix; both local packaged campaigns and Mac bundle checks passed.

Earlier [838b83c hosted run](https://github.com/ingrid-liu/Small-Side-Project-1-SugarFightingGame/actions/runs/51529498768) passed both Windows Edge and Mac including isolated native WebKit through the ending, reload and recap. That run predates the new track.

## 2026-12-23 | New Journey after the ending

Completed saves can start again from the title, recap or victory settings. The old journey moves to Previous save, while settings stay on the device. New journeys and imports require separate consent to replace an existing recovery point. Identical imports cannot rotate it. Fixed unresolved transfer labels in offline builds. Verified 29 targeted tests, including cancellation, replay, restore, storage errors and compact layout, and both local packaged campaigns and Mac bundle validation. Native launch not repeated.

## 2026-12-23 | Readable Juicer shots and safer draft input

Juicer adds a carrot muzzle and orange tips to individual unspent regular shots. Tips disappear on first contact; damage, boss caps, companions and chains are unchanged. Fixed the second barrel palette. Verified all 44 pose and recoil combinations and inspected a mixed ten-shot volley. Drafts ignore IME composition, modifiers and key repeats, expose numbered shortcuts and no longer repeat icon descriptions. Two overlapping suites passed (22 and 24 tests). Both local packaged campaign runs and Mac bundle checks passed. Hosted native replay for 838b83c was still queued.

## 2026-12-23 | Held movement and a full native replay

Held directions now survive the entry wipe, but not release, pause or loss of focus. Mac smoke mode compiles the shared replay into the isolated launcher and checks the ending and restored snapshot after a WebKit reload. The launcher never reads an external script.

838b83c: 227 local tests passed including four dodge benchmarks, plus both packaged Chromium campaigns and Mac signature and bundle checks. The replay script also passed a Chromium reload with normal motion. [Desktop checks](https://github.com/ingrid-liu/Small-Side-Project-1-SugarFightingGame/actions/runs/51529498768): Windows Edge passed; the Mac job was queued at this checkpoint. Native replay and visible Finder testing are not established by the Chromium result. All 18 media digests matched, but attribution and permission records remain incomplete. Private preview only.

## 2026-12-23 | Lightning and press impact audio

Two Sound recordings play on the strike, including clean dodges. A fatal strike leaves the loss cue clear. Under voice pressure, impacts may displace basic shots or hits, never damage or warnings. Sound Lab now includes Lightning and Press. Verified 20 targeted tests and 11 after extending mixer and browser coverage (overlapping), both local campaign builds and the Mac bundle. Levels and decoded playback checked programmatically; subjective listening and native launch still pending for this version.

## 2026-12-23 | Sky lightning and factory presses

Stages 8 and 9 now lock single and paired hazard lanes for 1.4 enemy seconds. They share the boss stripe vocabulary, respect shields and freeze, and grant one graze per dodge. The presses leave a 75 px gap. Storm is unchanged.

With the same seven cards and sustained fire, stationary runs lost after 34.4 s and 28.4 s. At 15 Hz, moving roughly 80 px on each warning cleared both without damage (tests/bench/dodge.cjs). These are scripted runs, not human difficulty ratings. Both campaign strategies together still earn 30 stars. Passed 15 focused tests, four dodge cases, campaign replay, offline and HTTP archive runs and Mac bundle verification. Native launch not repeated.

## 2026-12-23 | A loose thread in the kitchen

The first title screen now shows the lake prologue. The thread unwinds from the felt star into the title without delaying play. The live region includes the opening objective, every campaign return and Home Again, excluding boss drills. 27 opening and campaign tests plus seven return and recap tests passed. Inspected the title render and verified local HTTP and offline campaigns and Mac bundle. Native launch and real screen reader playback not tested here.

Balance finding: a stationary sustained-fire simulation with Storm, Dash, Magnet, Rush, Shake, Pierce and Parry cleared both stages 8 and 9 without damage. Test telegraphed movement pressure before weakening a rare weapon.

## 2026-12-23 | Chain contact performance

Reject vertical misses before computing radial distance. An in-memory Node 25.9 M5 comparison across 7,689 simulated frames matched predicted routes; busy preview p95 fell from 1.20–1.50 ms to 0.32–0.56 ms, excluding rendering. Six contact and browser chain tests passed. Both local campaigns and Mac bundle validation passed; native launch not rerun.

## 2026-12-23 | Mochi joins the journey

Mochi runs into the first result panel, celebrates and explains the shooting assist. Reduced motion skips to the settled portrait. The study scene and screen reader announcements carry the story forward. Two targeted suites passed (30 and 10 tests, overlapping), plus offline and HTTP campaign checks and Mac bundle validation. Windows Edge and Mac WebKit passed on ecf89ab before the portrait change.

## 2026-12-23 | Contextual loss tips

Campaign losses show one English tip based on the final collision, movement, charge and boss health. A possible finishing shot uses the same damage rules as combat. Pause and practice stay separate. Verified 45 related tests, four retry cases again after adding the simultaneous knockout check, offline and HTTP campaigns, restart and Mac bundle. Native launch not repeated.

## 2026-12-23 | Red Thread story soundtrack

Map, story and campaign victory scenes crossfade to a new Sound instrumental. Combat keeps Ingrid’s track. The Story soundtrack preference persists separately from scene EQ. Replaced the initial FLAC after reproducing a Chromium seek failure. The final PCM file measured -26.84 dBFS RMS and -8.24 dBFS peak. Verified loop rollover, fallback, mute, EQ and switching in Sound Lab; subjective listening remains open. 32 focused tests and both packaged campaigns passed locally. Mac bundle verified, new native build not launched.

## 2026-12-23 | Chain aiming and refreshed combat effects

Charged shots preview a dotted route calculated from moving sweets and shots already in flight. New arrivals and player input can change the result. Sound Lab compares three distinct combat recordings with the original clips independently of music EQ. Checked decoded source durations, playback offsets and signal levels; subjective listening is pending. Of 203 tests, 190 passed initially and 13 timed out on navigation. All 21 cases in the six affected suites passed on a two-worker rerun. Packaged offline and HTTP campaigns, restart, recap and Mac bundle checks passed.

## 2026-12-23 | Mochi collar cue

The companion cue plays only on a successful assist and is available in Sound Lab. Source peak -4.11 dBFS, RMS -24.87 dBFS. Listening review pending. 33 focused checks passed plus an additional muted/cooldown case. Local packaged Chromium campaigns passed offline and over HTTP, as did Mac bundle checks.

## 2026-12-23 | Contiguous star ratings

Unlabelled stars on results, map stops, recap and album fill from the left. Labelled objectives retain their identities. Reproduced 13,700 points, zero chain, a clean clear and 25/30 stars. Six mastery checks passed. No save migration.

## 2026-12-23 | Hosted desktop checks passed

[Run 51519072593](https://github.com/ingrid-liu/Small-Side-Project-1-SugarFightingGame/actions/runs/51519072593) at 2a346b1 passed both archive and loopback ten-stage campaigns, reinstall, restart, save and recap. Windows x64 build 26100, Edge 159.0.4402.55: first ready 1415 ms offline / 3245 ms HTTP. Mac arm64 Darwin 24.6.0, Chromium 151.0.7922.34: 829 ms offline / 2657 ms HTTP. The Mac app launched with isolated WebKit storage and passed controls, rendering, draft and retry. Local sandbox SIGABRT remains unexplained. Visible Finder launch, real keyboard focus, speaker output, scaling, signed distribution and hosted delivery still need verification.

## 2026-12-23 | Windows archive path fix

Hosted Windows tar lost a star character in an absolute path. Pack using the working directory and read archives through a Node-opened file descriptor on Windows. Retained Unicode coverage and asserted ZIP format. The Mac smoke test now clicks Start and Retry and reports startup errors. Local archive tests and Mac bundle checks passed; hosted retest pending.

## 2026-12-23 | Cross-platform playtest entry point

Added a Windows Edge and Apple silicon test matrix without publishing artifacts. Local Chromium offline and HTTP campaigns and five packaging/server tests passed. Verified the Mac architecture, icon, signature and embedded HTML. The local isolated native launch still exited with SIGABRT without diagnostic output. Hosted checks pending.

## 2026-12-23 | Reversible save imports

Confirmed replacements keep one prior campaign in the same local write. Settings can compare and swap the two; checkpoints retain the previous save and portable codes exclude it. Refuse replacement of unreadable saves or detected stale legacy progress. Verified cancellation, restart, ordinary play, storage failures, narrow layout and recovery. All 196 tests passed. HTTP and offline archive playthroughs and Mac bundle checks passed; native launch not verified.

## 2026-12-23 | Readable boss volleys

All five fights share the 45 px collision radius with their warning bands. Merge overlaps and mark the widest playable opening in this volley only. No attack timing or damage changes. Checked 100 volleys, including rage. All 191 suite cases passed, followed by five encounter cases including a new 44.99 vs 45 px boundary check. Web and offline campaigns, restart, recap and Mac bundle checks passed. Native launch remains unverified.

## 2026-12-23 | Fixed story cameras and local expressions

All ten journey stops and Home Again hold their framing. Taro blinks or smiles using local yarn details. The lake victory reuses the isolated kitchen doll. Reduced motion keeps stills. Inspected all eleven expression pairs and the study framing. 188 tests passed; return crop checks also passed separately. Both web and offline campaigns passed through restart and recap. Mac bundle verified, native launch outstanding.

## 2026-12-23 | Grounded launcher recoil

Taro folds the launcher and hand inward on shots, including Double and Storm. Chain fire has a stronger kick. Boots, clasp and face stay anchored. Reduced motion or reduced flashes disable recoil. All 187 tests passed at concurrency four. HTTP and offline archive campaigns, restart, recap and Mac bundle checks passed; native launch not verified.

## 2026-12-23 | Boss lane warning cue

Play one 160 ms excerpt from the original loss recording when a boss marks danger lanes. Preserve the voice cap by preferentially replacing a shot. Verified five encounters, freeze, pause, muted visual markers and voice priority. 105 checks plus HTTP and offline campaign reinstall passed. The Warning pad in Sound Lab is ready for human listening; cue choice and loudness remain provisional.

## 2026-12-23 | Battle and collection text

Added 74 English HUD and collection resources. Constrained scores, boss labels and edge hits to their available space. Kept locked outfit focus visible and fixed one-star album descriptions. Final checks: 86 unit tests, 28 targeted Chromium cases, HTTP and offline campaign reinstalls. The game remains English only.

## 2026-12-23 | English interface resources

Moved 113 navigation, static label, practice and save transfer messages into the English catalog. Render escaped HTML labels at build time and substitute named runtime fields without changing save data. Remaining work includes combat overlays, collection text and album details. Passed 86 unit and 94 browser tests plus HTTP and offline campaign reinstall checks.

## 2026-12-23 | Verify desktop web delivery

On macOS 26.4.1 arm64 with Chromium 151.0.7922.34 the extracted browser ZIP passed all ten stages, persistent settings, restart, replacement, recap and gear restoration over both gzip loopback HTTP (684/749 ms to ready) and offline file URLs (304/308 ms). All 84 unit checks passed, including archive replacement on a non-ASCII path. Updated both player guides. Mac verification passed signature and content, but --launch terminated with SIGABRT before the WebKit result. Windows Edge, native launch and public hosting remain unverified.

## 2026-12-23 | Mochi walks the road

After the lake clear, Mochi follows Taro along the sampled map road in either direction. A gold marker shows the destination during travel. The map uses the combat sprite at native resolution without touching combat state. Verified all 100 stop pairs, skip, reduced motion, map interaction and campaign navigation; 97 targeted checks passed.

## 2026-12-23 | Follow the red thread into battle

Replace the full-screen mosaic crossfade with a directional stitched transition. Preserve the title or story shot at entry and the last combat frame on return. The clock remains frozen; reduced motion skips the wipe. Checked both directions, exact endpoint pixels, campaign progression and archive integrity.

## 2026-12-23 | Boss practice after a loss

Rehearse the five boss encounters with the failed kit and the original time window. Compare damage, repeat or restore the loss. Practice cannot advance the campaign. Verified 76 unit tests and 89 browser tests, plus a separate shield, heart and retry regression. Browser archive and Mac signature checks passed.

## 2026-12-23 | Home Again

Journey opens a read-only recap from the final victory. Completed profiles can return from the title and backpack without restarting stage ten. View map targets the first missing star. The ending resolves the red thread. Verified 76 unit cases, 87 browser cases at concurrency five, and offline campaign reinstall with gear restored. One startup retry timed out at default concurrency and passed both in isolation and in the limited suite.

## 2026-12-23 | Protect the finale and offer scene EQ

Reproduced a fresh Space press resetting the final boss immediately after victory. Keep the ending until explicit Replay, drop inherited button focus, and prevent fire from advancing results. Tested a real last shot, repeat input, taps, persistence and explicit replay in both motion modes. Optional Scene music mix shares the lab presets; offline Chromium signal, mute and routing failure checks passed.

## 2026-12-23 | Finale draft rewards

Mint Patch (Gold, stage 9) heals a missing heart once per stage on a 3+ chain without undoing damage history. Star Stitch (Purple, stage 10) adds two direct Chain damage, including on a parry. Earlier pools are unchanged. All 72 unit and 82 Chromium tests passed. Browser archive and Mac bundle/signature checks passed; native launch still requires manual QA.

## 2026-12-23 | Check draft slots on import

Imported gear must fit distinct eligible drafts within each checkpoint. Replay can replace earlier kits independently. Existing local saves still load under the original rules. Verified 71 unit cases and four transfer workflows.

## 2026-12-23 | Follow the chain

A spark travels between locked targets. Individual awards float over the candy and the HUD shows the latest chain subtotal. Pending targets disappear when settled on defeat. Tested concurrent chains, reduced motion and defeat; 70 unit and 76 browser cases passed.

## 2026-12-23 | Anchor the opening kitchen

Replace moving photographic strips with a cached kitchen plate and a masked Taro foreground. Anchor the lean at the boots and blink on the foreground only. Chromium compares two poses for facial movement and unchanged kitchen, cake and boot samples, plus identical reduced-motion frames.

## 2026-12-23 | Private sound lab

Credit Ingrid for the original score. Compare four non-destructive EQ presets against the original recording offline, with six game cues and independent levels. No game mix or distribution permissions changed. Verified offline playback, EQ switching, cue decoding and narrow layout in Chromium.

## 2026-12-23 | Preview asset inventory and media checks

- Traced the six bundled PNGs, Mac icon source and four original audio files to repository commits. Recorded their uses and checksums in the [media inventory](../experiments/strawberry-lake/ASSETS.md). Source history does not establish redistribution permission.
- Private packaging now checks media references and source bytes. The separate public-readiness command reports unresolved credit and permission records and intentionally fails today. No assets were replaced or published.
- The resulting game HTML matched the previous ZIP byte for byte. Passed 70 unit tests and the extracted Chromium campaign, reinstall and Continue test. Verified Mac bundle and signature, not native launch.

## 2026-12-23 | English campaign and equipment catalog

- Moved ten stage titles, story captions, ending, boss and wave previews, encounter messages and sixteen card names, effects and notes to locales/en.json. Inline the validated data in the offline build. Menus, settings and additional HUD copy remain to migrate. No language selector yet.
- Keep stage count, boss gates, camera metadata, rarity and card IDs independent from translated text. Missing copy now fails the build rather than changing win conditions.
- Passed 67 unit and 71 Chromium tests. Verified both archives and an offline browser upgrade from 31f3356 with matching saves and settings. Mac native launch remains unverified.

## 2026-12-23 | Keyboard navigation and leaving a stage

- Enter activates focused controls, including Retry on startup failure. Space fires during play even when a previous mouse click left focus on the sound button. Open dialogs own keyboard input.
- Escape returns from the story to the map and from the map to the title. Leave stage requires confirmation from pause, defaults to staying paused and discards only the current attempt. Practice still uses its dedicated exit.
- Passed 65 unit and 71 Chromium tests, plus a targeted keyboard-only startup retry. The extracted archive passed offline campaign, restart and Continue verification; Mac archive verification does not include native launch.

## 2026-12-23 | Journey album and closing credits

- A cleared stage adds its existing story photograph, mastery stars and personal best to the album. Select a photo to travel to its map stop. No additional save data or duplicate art assets.
- Credits are available from Settings without leaving a paused battle. Defeating the Sugar King reveals the homecoming postcard. Credits do not imply media clearance.
- Checked the album at narrow, landscape and desktop sizes. A ten-stage deterministic replay unlocked all photos with 27 stars and a five-target chain. Passed 65 unit and 68 offline browser tests, including album navigation and spoiler checks, plus the extracted browser reinstall and Mac archive checks. Native Mac launch remains untested.

## 2026-12-23 | Offline archive restart and upgrade checks

- Added a browser ZIP path using tar.exe on Windows and BSD tar on macOS. Retained Info-ZIP fallback on Unix and Mac app packaging. Validate the expected archive member list and compare both documents and the game.
- Added an opt-in offline verification using an isolated persistent profile. Ran on Apple silicon macOS with Playwright Chromium, including same-version replacement and a real upgrade from 31f3356 to d9eef71 game content. Both runs completed ten stages, closed the browser, replaced the game at the same path and resumed stage 10 with matching snapshot, cosmetics, volume, mute and reduced flashes.
- Passed 65 unit and 65 browser tests. Mac archive and signature passed. Native Mac launch, Windows tar.exe and Edge are not verified on this host. The Windows preview is the portable browser ZIP.

## 2026-12-23 | Late-game graze counters and longer chains

- Added Gold Berry Parry from stage 7 and Silver Vine Link from stage 8. The first six pools and rarity weights are unchanged. The guide now contains sixteen cards.
- A graze primes one X shot, even at full charge. The bonus doubles chain points (including late links at the stage cutoff) or deals six damage on a direct boss hit. Misses spend the bonus. Vine Link extends jumps by 40% without adding targets.
- First saved entries are stages 8 and 9 respectively. Older builds cannot interpret these new IDs. Backup before switching builds.
- Passed 63 unit tests and 65 offline Chromium tests, including three viewport sizes, save gates, defensive play and thirty stars. Both archives verified; native Mac launch remains untested.

## 2026-12-23 | Sample-based gameplay mix

- Replaced oscillator cues with short windows of the original project recordings. A single low-level shot cue covers the entire volley; hits, chains, grazes and ability cues share the four-voice budget.
- Clear tails on state changes, including immediate retries. Settings can preview effects during pause without restarting the backing track. Failed decodes leave gameplay usable and retain whole-clip media fallback for rewards and defeat.
- Verified 62 unit and 61 offline Chromium tests and both archive checks. Automated checks cover routing, levels and cancellation, not listening quality. Final audio and redistribution clearance remain open.

## 2026-12-23 | Taro wakes in the kitchen

- Reused the existing kitchen photo for a short title animation: eyelids open, the doll leans toward the berry and the red thread underlines the title. This is 2D deformation, not a skeletal 3D rig. Cache the current pose and keep the same scene clock through the first dissolve.
- Kept instant start, first encounter forecast, Practice, Continue and reduced motion. No new assets or audio dependencies.
- Verified 61 unit tests and 58 offline Chromium tests. Sampled fixed props, moving eyes, hand and thread, and checked the first dissolve frame against the title. Both archives verified; Mac desktop launch remains untested.

## 2026-12-23 | Encounter cues and readable attack lanes

- Added wave forecasts to survival intros and arrival times to boss intros. Five-second alerts use stage time, including during Deep Freeze. A shared health display shows remaining HP and the King's rage state.
- Moved warning symbols above sprites and countdown bars below the boots. Reduced motion suppresses decorative boss movement without suppressing attack telegraphs.
- Added dynamic canvas names and live announcements for encounters. Verified DOM messages, not speech output on a device.
- Passed 60 unit and 56 Chromium tests, including five-boss pixel sampling, pause, draft and freeze. Browser and Mac bundles verified; native launch still untested.

## 2026-12-23 | Caramel timing, ice cues and return scenes

- Playtest feedback: repeated Caramel Volcano timeouts. Two isolated solo-shot tracking runs (300 and 400 ms steering, damage disabled) left 11 HP. Move Molten Pudding from 30s to 21s, keeping 54 HP, attack patterns and the 60s limit. Both now clear. A separate defensive-kit regression with damage enabled clears in about 55s without chain shots or weapon upgrades.
- Show ice shells during Ice Cream Mountain's existing 0.45s stop, including armored and chocolate sweets. Keep the subsequent 12% acceleration.
- Dissolve from each victory to the real-world scene. Stages 2-9 now have reverse camera movement, a finishing stitch and a short lead-in to the next destination. Reduced motion skips the dissolve.
- Verified 59 unit tests, 53 offline Chromium tests and both archive checks. Native Mac launch remains unverified.

## 2026-12-23 | A no-pressure chain drill

- Added optional title-screen Practice with a paired graze lane and four stationary targets. Practice uses the campaign's movement, graze, charge, collision and delayed link rules. A missed shot recharges automatically.
- Disabled normal fire, health loss, waves, boss, draft and results in practice. Exit returns to the title without changing records, unlocks or stars.
- Added an offline player guide to both bundles. Checked 59 unit tests and 49 Chromium tests, including four new practice cases. Inspected the practice, aiming and completion frames.

## 2026-12-23 | Thirty optional stage stars

The map and results show one star for a clear, a chain of three or more
sweets on a clear, and a clear without heart loss. Defense can prevent a
loss, but Berry Heart cannot erase one. Separate wins accumulate stars.
Older saves receive clear credit only; backups now preserve the other
marks. Pending chain targets count even when time expires during the effect.

59 unit and 45 Chromium tests passed. Two consecutive ten-stage replays
with fixed drafts, ordinary controls and no health or clock edits reached
30/30 after a reload. The first used immediate chain shots; the second
waited for groups. This checks feasibility, not player difficulty.
Inspected the map, star row navigation and perfect ending. Both preview
archives match the current game. Native launch remains unverified.

## 2026-12-23 | Portable progress and save recovery

Campaign progress, stage-entry loadouts, records and cosmetics now use
one versioned storage write. Legacy keys are read without deleting them.
Invalid or future snapshots block automatic replacement. A pre-write
comparison detects stale windows; it is not a lock against concurrent
writes. Settings supports selectable backup codes, restore preview and
explicit confirmation. Device preferences and unfinished fights stay local.

56 unit and 43 Chromium tests passed. Two independent Chromium processes
transferred stage six with a shield, mint boots and a copper clip while
preserving muted music on the destination. Verified clipboard fallback,
quota errors, malformed imports and cancellation. Replacing the previous
HTML at the same path retained stage two, a shield and 4500 points.
Rebuilt and verified both archives. The Mac Edit menu compiles but native
launch and real Windows playback remain unverified.

## 2026-12-23 | Desktop preview packaging

Built the standalone browser ZIP and an Apple silicon Swift/WebKit
preview on macOS 26.4.1. Both archives unpack and match the current
HTML byte for byte. Ad hoc signature, executable permissions, property
list and icon decode were checked. Direct Mac launch aborted in AppKit
application registration before WebKit started. Launch Services also
failed to open it. Native launch, audio and persistent saves are NOT
validated. Recheck from a graphical session with the documented launch
test. No Windows executable, Windows machine test or public release yet.

52 Node and 39 Chromium checks passed, including startup retry after an
image decode error. The extracted browser build entered combat with HTTP
and HTTPS intercepted and no external requests. An isolated persistent
Chromium profile cleared Shortcake in 46.3 seconds, closed and reopened
after replacing the previous HTML at the same path. Continue restored
stage two with Fiber Shield and the stage-one record of 4500.

## 2026-12-23 | Story pacing and sound mix

Stage introductions now wait for Play by default, show the objective,
and support optional five-second advance. A moving thread closes each
stitch; the study has rain. Blur freezes the story and pauses combat.
The original point_get.flac supplies short impact cues. The mixer ducks
music outside combat, caps overlapping feedback and stops muted tails.
The new Sound launch effect could not be saved and is not bundled.

52 Node tests and 38 Chromium tests passed. Inspected the ten-stop
storyboard, rain and thread. With HTTP(S) blocked the standalone build
entered play, rendered eleven poses and decoded both the impact and
backing track without an external request. Listening tests, music
rights and native platform packaging are still outstanding.

## 2026-12-23 | Seven wearable rewards | Backpack and combat

Stage 4 through 10 now grant four pairs of felt boots and three button
clips. The study case switches between Keepsakes and Outfits. The selected
look carries through the map and all eleven combat poses. Dinner Dash
keeps its stripe. Awards follow stage completion, so older saves qualify
without replaying. A failed outfit write shows a session-only warning.

48 unit tests and 34 Chromium flows passed. Checked the study with mint
boots and a gold button against the same combination at Candy Waltz.
Phone-width checks cover the collection, not touch combat. The photo
uses a tint mask on the existing felt boots and a button overlay. Other
story photographs still show their original clothes.

## 2026-12-23 | Late boss pacing | Repeatable draft benchmark

Use `node --test tests/bench/campaign.cjs` with the browser suite environment.
Five identical seeds per strategy, 15 Hz steering, 120 Hz simulation, no HP
or inventory edits. Raised Molten Pudding from 42 to 54 HP and the Sugar King
from 60 to 76 HP. Kept the first five stages unchanged.

| Strategy | Stage 7 mean seconds before / after | King before / after | Clears before / after |
| --- | --- | --- | --- |
| Baseline | 5.72 / 7.25 | 7.49 / 9.90 | 5 / 5 |
| Offense | 5.59 / 7.21 | 7.97 / 10.12 | 4 / 4 |
| Survival | 12.46 / 16.29 | 8.63 / 11.68 | 5 / 5 |

Only victories contribute to fight means. Offense lost in stage four on
seed 1. These are automated comparisons, not player win probabilities.
45 unit and 29 browser checks passed; all 15 benchmark runs completed.

## 2026-12-23 | Home Again | Story, comfort and resuming a journey

A red thread connects ten stops. Candy Waltz now has an animated moonlit
pier. The last battle dissolves back to the kitchen with the final score,
chain and record. Continue and Backpack both enter the latest unlocked
story. Loading an old save drops individual unknown or premature cards.

Settings adds persistent flash reduction without removing danger lanes.
Checked 44 Node tests and 29 Chromium tests including a ten-fight replay,
a return to the kitchen in both motion modes and keyboard stage selection.
Inspected the packaged rain scene, carousel fight and homecoming frames.

## 2026-12-23 | Sugar Journey | Ten playable stages

Connected the walking overworld, ten photographic story panels, pixel
dissolves, seven later environments and four new bosses with a final
enraged phase. Stage gates defer the five-shot fan to stage six. Four
additional gear choices and independent audio settings are integrated.
The offline prototype uses local legacy WAVs. Verify licensing before
distributing. No newly generated soundtrack is included.

42 Node and 26 Chromium tests passed. A separate no-HP-edit combat replay
cleared ten stages using fixed drafts and simulated movement. The final
boss lasted 9.1 seconds in that replay. Reviewed map, story and battlefield
screenshots. Human balancing, audio review and delivery testing remain open.

## 2026-12-23 | Field Guide and Espresso Rush

The guide shows equipped and spent cards. Reduced Dash to 30% and made
Rush a five-second chain reward with movement and fire bonuses. Checked
27 unit and 20 Chromium tests; the old movement-only replay died at 59.9s
in the tower. The updated replay uses available chains. Checked desktop
and narrow screens. Sound generated a music take but local saving and
the permitted recovery failed. No new music has been embedded yet.

## 2026-12-23 | Discoverable manual chains

Keep manual release on X. Kills, quick triples and grazes fill the meter.
Full charge shows a persistent prompt and weapon glint; normal fire and
damage preserve it. Verified 26 unit tests and 17 Chromium flows including
streak expiry, four-hit recharge, input separation and a three-stage replay.

## 2026-12-23 | Shortcake and Mochi feedback

Raised Shortcake from 9 to 18 HP and capped ordinary boss damage at two
per volley. Kept charged shots and wave damage unchanged. A scripted
120 Hz replay starting at 40 seconds with a clear field, held fire and
predictive tracking took 3.27 to 6.19 seconds with the base gun and 0.63
to 2.92 seconds with Storm (before and after). Not human playtest times.
Mochi now wears a black collar with one yellow pixel when ready. Verified
26 unit tests, 16 Chromium flows and a stage-two screenshot.

## 2026-12-23 | Keyboard combat and deliberate card selection

Reproduced Space accepting the focused draft button and traced idle shots
in later stages to Mochi. Removed pointer movement and auto fire. The pet
now assists only on a regular shot. Replaced the shield ring with three
orbiting leaves. Draft choices require a card click, tap or number key.
Passed 24 unit and 16 Chromium tests, including legacy auto preferences,
card input isolation, shield movement and a complete three-stage replay.

## 2026-12-23 | Manual fire playtest

The owner found the original 730 ms interval too slow. Regular fire now
defaults to tap or hold (Space, Fire or playfield); X fires a charged chain.
Auto is optional and remembered. Both modes use a 320 ms interval before
upgrades. Juicer pierces one extra distinct target per normal projectile.
Passed 24 rule tests and 15 Chromium tests, including both three-stage
replays. Check boss pacing and graze opportunities with human players.

## 2026-12-23 | Starlight Badge and study

Replaced the textile room with an AI-assisted photographic study and
keepsakes. The kitchen story still uses its original photographic
frames. The first tower clear equips gold and stores the purple star in
the [backpack](toy-room.md). Old unlocks carry over. Updated Mochi's sprite
and card to pure white with a black outline. Checked the study and battle
in Chromium, including swap persistence and the full three-stage journey.

## 2026-12-23 | Wearable rewards

Replaced the Macaron Trio with a Wildflower Crown. A photographic flower
garland in the room maps to a pixel layer in combat. It grants no stats.
Preserved prior unlocks and saved the equipped preference independently.
Verified wear, removal, refresh and old saves in Chromium. Deferred music,
effects, optional dialogue and mix controls to the [audio backlog](todo.md).

## 2026-12-23 | Mochi and Macaron Tower

Integrated two independent worktrees for the companion and third stage.
Puppy Patrol is an early Purple pick; Mochi joins automatically in stages
two and three. Added equipment sprite layers, breakable double macarons,
fast chocolates, a stage selector, entry kit snapshots and a third
[collectible](toy-room.md) using an AI-generated pastry image.

Passed 24 Node tests and 10 Chromium tests, including a three-stage movement
replay, gear persistence and invalid save recovery. Reviewed desktop and
narrow layouts and fixed the clipped collection action on a short screen.
The tower still uses the village under a sunset overlay. Difficulty with
human players and physical mobile devices remains unverified.

## 2026-12-23 | First gear draft

Integrated a separate gear rules worktree. Eight cards span Common, Silver,
Gold and Purple. A choice pauses combat at 8 XP once per stage. Next carries
the kit; retry restores the entry kit. See [draft rules](../experiments/strawberry-lake/README.md#gear-draft).
Passed 13 Node unit tests and 6 Chromium flows. Inspected the draft at
960 and 360 px with forced sample offers. Test actual pick rates, readability
and boss balance with players before adding companions or more stages.

## 2026-12-23 | Living Doll, Pixel Adventure

Only Taro is handmade in the kitchen. The real-world food and setting use
photographic styling. Two AI-generated [story frames](art/strawberry-lake/kitchen.png)
bookend a skippable pixel transition, candy rain and a timed Shortcake fight.
Victory returns to the kitchen and unlocks the existing gift and Candy Waltz.
Full character animation and a matching collection environment remain open.

Integrated the isolated boss branch into the kitchen slice. Four Node rule
tests and three headless Chromium flows passed locally, including a simulated
full win, retry, persistence, reduced motion and chain scoring. Reviewed the
boss framing at 800 px and moved the warning above Taro. See the
[test layers](../experiments/strawberry-lake/README.md#test-layers).
Next: observe whether new players follow the boss and understand the timer.

## 2026-12-23 | First playable Strawberry Lake experiment

Accepted the pixel movement direction for now. Restored gameplay framing from
the owner's reference, with 125 px character height and soles at y=376 on an
800 x 450 stage. [Build and controls](../experiments/strawberry-lake/README.md).
Checked desktop and narrow layouts in Chromium. Exercised movement, pause,
two near misses, a four-target chain, defeat and retry. A scripted movement
test survived the full minute. Human playtesting and difficulty tuning remain.

## 2026-12-23 | Pixel gameplay and yarn framing story

Confirmed the [two-world direction](00-game-vision.md#one-taro-two-worlds).
Built a [pixel motion test](art/strawberry-lake/Pixel-Taro.gif) with eight
stride poses, a separate elbow and wrist, two shots, recoil and a low dodge.
Rendered a [paired loop](art/strawberry-lake/Taro-duet.gif) and a
[transition test](art/strawberry-lake/Taro-awakens.gif). Verified all three
timelines and inspected the transition and dodge frames. The timed study
does not test input, collisions, the dessert boss or readability at final
gameplay scale. Test those next before accepting the production sprites.

## 2026-12-23 | Free-arm swing and knit study

The free wrist used to follow the same-side foot and could swing behind the
elbow. Drive the upper arm opposite the leg, bend the forearm forward and
blend back to the weapon grip for aiming. Checked 361 stride angles at 101
blend weights in the running pose. The wrist stayed ahead of the elbow in
local space. Reviewed side frames and regenerated the 180-frame loop.

Added raised sweater strands and short, seeded surface fibers. The reference
still has softer yarn bundles and a felt face. Check close-up lighting and
runtime cost at gameplay scale before committing to the H look.

## 2026-12-23 | Articulated Taro motion spike

[Source and build instructions](../experiments/taro-motion/README.md) and
[12-second preview](art/strawberry-lake/Taro-motion.gif). Tested the standalone
viewer in Chromium at desktop and mobile viewport sizes, checked canvas pixels,
sampled idle, run, aim and crouch poses and verified 180 frames over 12 seconds.
The knit and soft hair need further work to match H. Inspect foot slip and
joint deformation in motion before selecting H or C. No engine decision yet.

## 2026-12-23 | Strawberry Lake motion study

[Synchronized comparison](art/strawberry-lake/Taro-Compare.gif) and individual loops:
[C](art/strawberry-lake/C-Taro.gif), [D](art/strawberry-lake/D-Taro.gif),
[F](art/strawberry-lake/F-Taro.gif), [H](art/strawberry-lake/H-Taro.gif).

All four six-second studies use the same movement, two near misses and four-hit
chain. The H study uses a rendered kitchen backdrop and a 2D cutout. Keep the
[plush reference](art/strawberry-lake/H-Taro.png) for future merchandise
exploration regardless of the final style. These are animated mockups, not
engine captures or manufacturing models. Verified all five GIFs have 90 frames
and loop indefinitely. Review readability in motion before selecting a style.

## 2026-12-23 | Taro style exploration

The first sheet captured Taro's personality but the painted finish was rejected.
Created [eight alternatives](character-design.md#style-study-02--deer-girl).
Awaiting separate choices for rendering and palette before testing readability.

## 2026-12-23 | First Taro concept sheet

Compared the deer girl and taro spirit in a [paired study](character-design.md#first-art-comparison)
using the same outfit and cabbage launcher. Both retain the original twin buns.
Art direction is pending review. The next check is readability at gameplay size
against moving candy, including the charge marker and hitbox.

## 2026-12-22 | Version control checkpoints

Adopted [task-branch checkpoints](git-workflow.md). The owner authorized
focused commits and pushes to development branches. Merging into main requires
explicit approval. The first checkpoint groups the prototype snapshot, Python
scaffold, settings tests and design records on `chore/rebuild-foundation`.

## 2026-12-22 | Taro first, companions later

Start new players as Taro to keep the first run simple. Use shared character
data and equipment anchors to support future unlocks. Compare the deer-inspired
girl with a taro spirit before producing animation sets. The [design brief](character-design.md)
records the decision. Character art, roster size and balance remain untested.

## 2026-12-22 | Hybrid progression and visible equipment

Confirmed hybrid progression to reward returning players while keeping skill
choices fresh each run. Skins, weapon unlocks, stage progress and achievements
persist. Temporary skills and upgrades reset on a new run.

Reviewed Deer Taro's four original frames. The raised and lowered arm poses
make weapon placement a useful early test. The [appearance experiment](difficulty-and-progression.md#appearance-experiment)
proposes interchangeable accessories and visible equipment. Mockups, save
behavior and gameplay readability still need testing.

## 2026-12-22 | Audience and progression

Target adults who enjoy cute games during short breaks. Keep the opening simple
and leave room for more demanding stages. The [difficulty draft](difficulty-and-progression.md)
proposes two routes through the same wave, boss patterns and upgrade trade-offs.
Only the audience and design direction are agreed. No mechanics have been
implemented or tested in the rebuild. First check that cautious players can
finish and that ambitious players choose to take a risk on a replay.

## 2026-12-22 | Game language priorities

English is required for the first release. Defer English/Chinese switching
to a later update so translation and bilingual QA do not delay launch.
Keep translation resources separate from English source code and documentation.
The [language roadmap](platform-roadmap.md#game-language) records the checks.
This is a scope decision. The text catalog and language selector are unimplemented.

## 2026-12-22 | Phase 0 direction

**Project language.** Keep source code, identifiers, comments, tests, commit
messages and documentation in English. Development discussions can be in Chinese.

**Decisions.** The signature moment is narrowly dodging a candy shower and
triggering a beautiful chain reaction. Refresh the original characters,
environments, animation, UI and sound. Release for free on macOS, Windows
and desktop Web. Keep mobile open for a later evaluation.

**Why.** A link makes the game easy to share with friends and strangers.
Desktop downloads give players a standalone option. Testing both targets early
will expose packaging and input constraints while the game is still small.

**Progress and evidence.** Reviewed the prototype, visual references and package
configuration. Recorded the vision and platform roadmap. The current wheel
configuration does not include the root image and sound folders. No playtest
or export results yet.

**Open questions.** Does charging by near misses feel intentional? Can players
read the chain with sound off? Which visual style keeps Deer Taro recognizable
at gameplay size? These experiments do not lock in an engine or final art.

**Next.** Choose the first playtest audience and input scheme. Record a Git
checkpoint for the local rebuild files. Test the smallest export with real assets.

## 2026-05-29 to 2026-05-30 | Prototype and project setup

Retrospective based on the project conversation and local checkout.

- Reviewed the original game at commit `834e95d` and saved the [rebuild plan](project-plan.md).
- Copied the original script to preserve a reference while exploring a new
  Python package. Added settings, app loop, temporary title scene and two tests.
- Source compilation and direct settings assertions passed on Python 3.9.6.
  The project targets Python 3.13+. Pygame and pytest were missing in that
  environment. Unittest discovered zero tests. Launch and pytest remain unverified.
- Copied the repository into the Development folder as the working checkout.
  At the December review, the new files were still untracked locally.

## How to maintain this log

Update the progress table after each milestone. Add dated entries above the
previous one, keeping earlier decisions and linking any change of direction.
For tests, include the build, device and observed outcome. Mark unrun checks explicitly.

### Entry template

- **Date and milestone**, YYYY-MM-DD, short title
- **Progress**, what changed and where to find it
- **Decision and rationale**, choice, trade-off and when to revisit
- **Verification**, results, evidence and remaining gaps
- **Next**, blocker or next test and its success criterion
## 2026-12-23 | Taro's Toy Room

Connected both playable stages to the [collection shelf](toy-room.md).
The room and two yarn keepsakes use AI-assisted artwork. Checked locked and
collected states, stage transitions, reload persistence and the mobile layout
in Chromium using simulated stage clears. The room is a layered illustration.
An interactive world map and free placement remain outside this test.

## 2026-12-23 | First playtest feedback

The owner approved scale, speed and hit feedback and requested moderate
difficulty. Restored the compact face, hair and raised hand from concept C.
Added per-stage best scores and Candy Waltz as a second-stage experiment.
Verified movement, graze, chain, retry, simulated first clear, persistence
after reload, lateral movement and stage switching in Chromium. Ask players
whether the new wave pattern makes them curious enough to continue.
