# Sugar Fighting | Sugar Journey

Private audio review: run `node sound-lab.cjs Sugar-Sound-Lab.html` and open
the file offline. Select Berry Bounce, Original music, Red Thread or Sugar Rush. A bypasses EQ. B applies the selected scene EQ to the same
recording. Compare Original combat and New combat separately with the
Shot, Hit and Chain pads. The game uses New combat by default.
The original comparison recording is exclusive to Sound Lab. Compare
Graze, Charged and Launch for the three steps of a close-dodge counter.
Card reveal and Reward distinguish drafting from a clear.
Play Sugar Rush and compare the Warning pad with **Lower music for warnings**
off and on. This uses the game's music envelope without changing the slider
or restarting the track. The lab switch does not change the game preference.

Run `node build.cjs Sugar-Journey.html` here and open Sugar-Journey.html
offline. The builder embeds art, scripts, four instrumental tracks and
effect files. Verify rights before public distribution.
Settings includes separate music and effect levels and Reduce flashes.
Battle music defaults to Berry Bounce. Choose Original music to keep
Ingrid's recording. The selection stays on this device. If Berry Bounce
cannot play, this session uses Original music without changing the preference.
Story soundtrack crossfades between Red Thread and the battle recording.
Boss soundtrack switches to Sugar Rush at each boss arrival, including drills.
Scene music mix optionally applies the lab EQ presets to each active
track without changing the effects bus.
After the final boss, the ending stays on screen. Click Replay or focus
it and press Enter to fight again. Space does not advance win or loss screens.
Sugar Evil is stop 11 after the main ending. It keeps a separate optional
save field for the winning kit and three Hell goals, preserving the ten
original checkpoints and 30-star reward. The six fights share 180 seconds.
The nightmare mix retimes the existing Sugar Rush, portal and pop clips.
Run `node --test tests/unit/evil.test.cjs tests/browser/evil.test.cjs` to
check the encounter, input replay, unlock, carryover and restoration.

The completed journey recap unlocks Boss Rush. Five back-to-back fights
use campaign boss windows, a fresh kit at the start and four intervening
drafts gated by the upcoming stage. Combat time and points accumulate
across fights. Only the fastest completed time persists, under
`taro.bossRush.bestMs`; the campaign snapshot and its backup never include it.
Master mute is available during play. Game or system reduced motion also suppresses
hit flashes and freezes decorative world animation.

Move with Left and Right. Tap Space for one shot or hold it to repeat.
All stages require a keyboard. Old auto-fire preferences are ignored.
Each direct candy kill adds 8% charge. Each group of three direct kills with
at most two seconds between kills adds another 12%. Grazes grant 35%,
or 50% for stage hazards and the practice tutorial.
Damage does not drain charge. At 100%, press X or click Chain to fire;
Space never spends charge. The special resets the streak and its kills
start charging the next shot only on the first target. Extra jumps do not refill it.
Each jump takes 90 ms. The first four targets award 100, 200, 300 and
400 points. The running total under the score counts only that chain.
Reduce flashes or system reduced motion keeps the links static.
Regular shots have a 320 ms cooldown. Protein Shake increases the rate by
30%. Juicer lets each normal shot strike two different targets,
including shots from Double Greens and Veggie Storm.
Escape pauses or resumes. Start in the kitchen; skip the transition with Enter.
The red thread reveals the pixel world from the right and returns to the
photograph from the left. The 1.2-second wipe consumes no combat time.

On a cleared boss intro, Boss practice offers a temporary card from the
stage pool. Retries keep it. Exit restores the intro and original kit,
with automatic playback suspended until a new visit.

After a loss against a boss, Boss practice starts directly at its arrival
with the failed run's gear, fresh health and defenses, and no draft. The
clock gives the same boss window as the stage. Practice results compare
damage against the failed attempt and never award scores, stars or unlocks.
Exit practice restores the loss screen. Retry starts the full stage with
its original checkpoint.
After 40 seconds, track Shortcake and avoid the marked lanes. Defeat it
before the minute ends. Shortcake has 18 HP. A regular volley can deal
up to two damage to the boss; a direct charged shot deals three.

Clear Strawberry Lake to unlock Candy Waltz on the moonlit carousel pier.
The second stage adds lateral movement and requires 60 seconds of survival.
Clear Candy Waltz to open Macaron Tower. Fight the Macaron Queen alongside
smaller fast chocolates and macarons with two layers. A charged chain
breaks both layers at once. Select an unlocked stage in the Stages menu.
Formation shape, spacing, position, sprite and timing vary per attempt.
Starting at stage 3, clusters of twelve offer a Chain opportunity.
Stage 5 introduces three-layer armor. Stage 6 adds ricochets and stage
8 adds casters that release two destructible sweets after a 0.72s warning.
Freeze suspends both the cast and movement. Ordinary leaks never cost HP.
Map opens the walking route. Use arrows to select unlocked stops, Enter
to enter, or click a marker. Next after a clear walks to the next stop.
Each location opens on a story frame with its win condition. Select Play
when ready. Settings can advance the story automatically after five seconds.
Reduced motion overrides automatic playback and skips the dissolve.
An inactive window stops story time and pauses live combat.
Gummy Forest, Chocolate River, Ice Cream Mountain, Caramel Volcano, Cotton
Candy Sky, Chocolate Factory and The Sugar King complete the route. Stages
3, 5 and 10 introduce a boss halfway through the minute. Molten Pudding
arrives at 21 seconds in stage 7. Its candy volleys alternate with
aimed vents in both campaign and rehearsal. Each vent locks for 1.4
seconds before erupting. Step outside the stripe to avoid damage;
close dodges charge Chain. Defeat each boss
before time expires. Survive the other non-boss stages for one minute.
Follow the red stitches to the final battle. Before the king arrives,
falling crowns lock onto Taro's position. Move out of the striped lane
within 1.4 seconds. Shots cannot break a crown, but a near miss charges
Chain and Deep Freeze stops the countdown on the lane. Defeating the king brings
Taro back to the kitchen with the last fight's score and longest chain.
Choose Journey after the final win to review all ten sets of stars.
Home Again reopens that recap from a completed save. View map points to
the earliest stop missing a star, or the final stop with all thirty stars.
Before completion, Continue restores the highest unlocked story. The stage
selector lets you revisit earlier stops. Entry gear is checked against
unlock stages on load. Scores and unlocks use browser storage
when available. Local file storage may vary by browser and file path.
Settings > Back up exports a versioned code. Restore previews both
checkpoints before replacing local progress and restarting. Sound and
accessibility settings stay on the device. Partial battles are not
included. When storage is blocked, back up before leaving. Use one
active game window per profile. Back up previous exports the recovery
point without swapping saves, even when the active checkpoint is damaged.
Exports identify incompatible legacy cards by stage and omit them from
the code without changing the local save.

Reference framing: 800 x 450, 126 visible pixels from antlers to soles,
feet at y=376. Keep this ratio when scaling the whole stage. The earlier
12-second motion sheet is a close-up for checking joint animation.

The backing track fades down during story, map, card and results screens.
Shots, pops and chain sparks use separate Sound recordings. The effect
bus limits overlapping voices to four and suppresses
repeated identical cues within 65 ms. The first frame of each boss lane
warning plays a dedicated 280 ms double tap. It can displace a shot
when all four voices are occupied. Damage, arrival and defeat use
separate clips. When Web Audio is unavailable or a sample cannot decode,
the same bus plays the recording through its media element, using the
cue offset, playback rate and a best-effort stop timer. Effects sharing
a recording restart that element instead of layering duplicate sounds.
The visual lane indicators stay active without audio.

This browser experiment uses simplified hitboxes. Ask
players whether they can spot the safe route and trigger a chain deliberately.

## Stage stars

Each victory can earn three stars: clear, chain at least three sweets
with one shot, and finish without losing a heart. A blocked hit is safe;
adding a heart after damage does not restore eligibility. The map tracks
the best chain on a win. Stars accumulate across replays, never gate new
stages and travel with backups. Clearing all thirty earns Star Master.
Older saves receive clear stars only. Select the star row or the stage
marker to revisit a stop.

## Backpack

Keepsakes records the first three rewards, Twin Scarves at 15 stars and
the Opal Star at 30. Outfits unlocks one item per
clear from stage four onward. Select boots and a button independently,
or select an equipped item again to remove it. Cosmetics never alter
combat stats. See the [reward table](../../docs/toy-room.md).

## Gear draft

Open Field Guide before a run or while paused to inspect the eighteen cards.
Enemies shows ten in-game portraits and counters. While paused it selects
the newest special threat type present, including split offspring and bolts.
Juicer unlocks at 2, Double Greens at 4, Freeze at 5 and Veggie Storm at 6.
Candy Magnet widens grazes; Leaf Battery fills the meter; Berry Heart grants
an extra heart; Leaf Pulse extends the limit from twelve to sixteen targets.
Berry Parry (stage 7) primes a single charged shot on a graze. The next X
doubles chain points or deals 6 damage on direct boss contact. A miss spends
the bonus. Vine Link (stage 8) increases jump distance from 145 to 203 pixels.
Mint Patch (stage 9) restores one missing heart once per stage on a chain
of three or more. Healing does not cancel damage for the clean star.
Star Stitch (stage 10) adds two damage to a direct Chain hit on the boss:
five normally, eight with Berry Parry. It does not multiply points.
Dinner Dash grants +30% movement for the run. Espresso Rush starts on the
second target of a chain, giving +80% movement and +50% fire rate for
five seconds of play. A new chain refreshes the timer. Bonuses from Dash
and Protein Shake add to Rush; each applies to its own stat.

Earn 8 XP to stop time and choose one of three cards with a click, tap
or keys 1 through 3. A graze or kill earns one point; each extra chain
target earns two instead. One pick per stage. Next carries gear forward.
Retry restores the stage entry kit. Single-use defenses recharge each stage.
Clearing a stage saves the next stage's entry kit, replacing any previous
snapshot for that destination. Use Stages to resume after reopening the
same file in the same browser. Starting at the lake always resets gear.
If browser storage is blocked, snapshots only survive in the open tab.

Puppy Patrol can bring Mochi into the first stage as a Purple pick. Mochi
automatically joins from stage two onward, even on a direct stage start.
Mochi assists a regular shot at most once every two seconds, aiming at
the closest eligible candy or the boss. The black collar's yellow charm
lights when the two-second cooldown ends. Contact neither deals nor blocks
damage. Fiber Shield shows three orbiting leaves but blocks only one hit.
Second Chance restores two hearts on a fatal hit once per stage. Both
defenses can stack, but the draft separates them when alternatives exist.
Drafting clears combat inputs. Space and Enter cannot confirm a card.
Taro's gear layers follow each stride; the shield and extra heart vanish
when consumed. These are visual cues, not changes to the hitbox.

Common, Silver, Gold and Purple start at 60/25/12/3 relative weights.
Each draw filters owned and already offered cards, then renormalizes the
remaining tiers. Only one Purple can appear in a normal three-card draft.
Run `node --test tests/unit/gear.test.cjs` to check rules in isolation.

## Test layers

### Private desktop previews

Review the [media inventory](ASSETS.md) before changing assets. Run
`node media.cjs` to list incomplete attribution and permission records.

On an Apple silicon Mac with Swift, Node, zip and unzip installed, run:

```sh
node desktop/package.cjs dist
node desktop/verify.cjs dist
node desktop/verify.cjs dist --launch
```

The last command needs a graphical Mac session. It launches the extracted
app with a temporary WebKit store and checks rendering, controls, card
selection, retry, all ten stages, ending, reload and recap. On macOS 14+
it also exits, starts a second process with the same isolated profile,
compares the entire campaign and mute preference and removes that profile.
macOS 13 runs only the in-process check. Neither checks a visible Finder
launch, default profile or reinstall at a different path.
An archive check alone does not validate app launch.
Use `--browser-only` after the output directory to omit native packaging
and checks. The browser archive has no OS-specific launcher. See
[player notes](desktop/README.txt) for extraction and controls.

### Windows and browser archive checks

With Playwright available as below, run `node desktop/check.cjs dist` to
package and play the offline archive, single-file HTTP and split static
HTTP campaigns on the current platform.
On Apple silicon, the Mac bundle is checked too. Run the separate
`node desktop/verify.cjs dist --launch` check in a graphical session.
The desktop-checks workflow runs both platforms on the test/platform-checks
branch. It does not upload archives or deploy the game.

The browser ZIP is the portable Windows preview, not a native executable.
Players extract it and open the HTML file. For developer verification on
Windows use Node, tar.exe, installed Edge and a resolvable Playwright module.
On macOS use BSD tar and Playwright Chromium. Run from this directory:

```sh
node desktop/package.cjs dist --browser-only
node desktop/verify.cjs dist --browser-only --play
node desktop/verify.cjs dist --browser-only --web
```

Windows PowerShell, from this directory with Node, Edge and tar.exe:

```powershell
$deps = Join-Path $env:TEMP 'sugar-journey-qa'
npm.cmd install --prefix $deps playwright@1.62.1
$env:NODE_PATH = Join-Path $deps 'node_modules'
node --test tests/unit/archive.test.cjs tests/unit/web-preview.test.cjs
node desktop/package.cjs dist --browser-only
node desktop/verify.cjs dist --browser-only --play --web
```

Both playtests use disposable browser profiles. Use `--play` for offline
file access and `--web` for a temporary loopback HTTP origin serving the
extracted game under a subdirectory with gzip and a restrictive media
policy. The latter does not publish a site or verify a production host.
The server closes automatically after verification.
Each checks keyboard movement and audio, replays all ten stages with fixed
draft rolls, selects two cosmetics, exits the browser, replaces the files
at the same path and reopens the same profile. It verifies the full save,
settings, recap and final-stage gear. Run it only on trusted project builds. To test an
upgrade from an older compatible preview instead of a reinstall:

```sh
node desktop/playtest.cjs dist/Sugar-Journey-Browser.zip previous/Sugar-Journey-Browser.zip
```

### Private static web preview

With Playwright configured as above, choose a new output directory:

```sh
node desktop/export-web.cjs Sugar-Web
node desktop/playtest.cjs Sugar-Web --split
```

The export writes an index and content-addressed assets. It refuses to
overwrite an existing directory. Keep the folder together and use HTTP;
for offline testing use the single-file archive instead. The test starts
a temporary loopback server, checks that no audio loads before interaction,
plays the campaign, reopens muted and checks audio after unmuting.
The reported title transfer includes cache effects on the second visit.
These measurements are local, not public network timings. Do not publish
the preview before media clearance and owner approval.

Record the OS and browser for each run. A passing Chromium run on macOS
does not establish Windows Edge compatibility. Also test extraction in
Explorer and keyboard focus, speaker output and scaling on Windows.

The preview has an ad hoc signature, not Developer ID signing or
notarization. Do not distribute these archives publicly. Before release,
verify audio rights, relaunch persistence, keyboard focus, media playback
and display scaling on clean Windows and Mac machines.

### Game tests

From this directory, use the same suite names locally and in GitHub Actions:

- `node tests/run.cjs unit` runs all rules without Playwright.
- `node tests/run.cjs combat progress` combines fights, dodge checks, gear,
  the ten-stage replay and saves. Names can be combined without duplication.
- `node tests/run.cjs story audio interface` covers presentation and controls.
- `node tests/run.cjs browser` runs all five browser groups.
- `node tests/run.cjs all` includes both rules and browser checks.

Each invocation builds the standalone game once if needed. Files keep
independent Chromium profiles. Add browser names to the groups in
`tests/run.cjs`; unassigned browser tests run in `interface`. Put exploratory
timings and longer balance reports in `tests/bench`, outside the gate.
The gameplay workflow checks pull requests and pushes to `test/game-suites`
or `test/platform-checks` in parallel jobs, without uploading builds.

Run `node --test tests/bench/frames.cjs` separately on an idle machine for
720p browser diagnostics. It samples animation callbacks, JavaScript draw
time, footer mutations and projectile counts during three encounters and
pause. The fixture uses muted, headless Chromium with GPU acceleration off.
Timing is informational, not a hardware display or input latency guarantee.
The test checks that combat paints and a settled pause stays idle.

Run from this directory. Keep fast rules independent of the DOM and group
tests by feature. Run the affected file during development, both layers
before integration. The offline game itself needs no npm packages.

- Boss only: `node --test tests/unit/boss.test.cjs`
- Boss Rush rules, five-fight replay and save isolation: `node --test tests/unit/rush.test.cjs tests/browser/boss-rush.test.cjs`
- Companion only: `node --test tests/unit/mochi.test.cjs`
- Outfit rules and poses: `node --test tests/unit/wardrobe.test.cjs tests/unit/outfits.test.cjs`
- Backpack and persistence: `node --test tests/browser/wardrobe.test.cjs`
- Guide and Rush: `node --test tests/browser/guide.test.cjs`
- Full ten-stage movement replay: `node --test tests/browser/campaign.test.cjs`
- Optional balance report: `node --test tests/bench/campaign.cjs` (30 runs:
  three draft priorities, five seeds and steering at 15 or 5 Hz). Set
  `SUGAR_BALANCE_HOLDOUT=1` for a second set of seeds. Draft and formation
  rolls use independent streams per stage. Clearing early affects which
  stages are reached; read the denominator on every row. Boss margins
  cover wins only. A loss is a measured outcome, not a failed test.
- Map and progression gates: `node --test tests/browser/journey.test.cjs`
- Audio: `node --test tests/browser/audio.test.cjs`
- Story clock: `node --test tests/browser/story-clock.test.cjs`
- Mixer: `node --test tests/unit/mixer.test.cjs`
- Saves: `node --test tests/unit/saves.test.cjs tests/browser/transfer.test.cjs`
- Tower only: `node --test tests/unit/tower.test.cjs`
- Journey only: `node --test --test-name-pattern='complete all three' tests/browser/slice.test.cjs`
- All rules: `node --test tests/unit/*.test.cjs`
- Packaged browser flows: `node --test tests/browser/*.test.cjs`

For the browser suite, use Node 22+ with Playwright available. To install
outside the checkout on macOS or Linux:

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" playwright@1.62.1
"$deps/node_modules/.bin/playwright" install chromium
export NODE_PATH="$deps/node_modules"
node tests/run.cjs browser
```

The browser suite builds a temporary standalone HTML file. It accelerates
the simulation with movement inputs and deterministic draft rolls. Timeout
and chain checks use controlled fixtures. Human difficulty and pacing still
need playtesting.
