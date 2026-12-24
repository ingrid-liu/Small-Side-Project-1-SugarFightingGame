# Sugar Fighting | Difficulty and progression

2026-12-22 · Design draft · [Game vision](00-game-vision.md) · [Dev log](dev-log.md)

> This is the original design exploration. For implemented encounters,
> see the [campaign guide](../experiments/strawberry-lake/PLAYER.md#campaign).
> The current checkpoint and practice rules supersede the proposals here.

## One wave, two goals

An adult taking a short break should be able to finish the opening stage by
moving left and right. A returning player should see a chance to beat their
longest chain in the very same wave. Make retries immediate and keep the
previous best visible on the results screen.

In the final 15 seconds of the first test, a ribbon of candy descends with a
wide gap. The middle of the gap is safe. Skimming its edge earns charge.
Four candies behind the ribbon drift into alignment for a moment. A charged
player can fire immediately for relief or wait for the fourth candy to connect.
The next wave leaves time to see the result. Missing this chance costs no life.

## Candidate sequence

Each row introduces one idea. Show it slowly, repeat it, then combine it with
a familiar pattern. Names and stage count are provisional.

| Encounter | What changes | What the player learns |
| --- | --- | --- |
| Candy Drizzle | Wide gaps, auto-fire and a clearly marked chain opportunity | Move to survive, skim for charge |
| Macaron Waltz | A visible gap shifts one lane on each beat | Start moving before the next row arrives |
| Soda Pop | Bottles shake before a short burst of speed, then settle | Read the warning and time a dodge |
| Jelly Twins | A jelly splits along two marked paths after a hit | Choose which side to approach before firing |
| The Last Slice | A cake boss repeats the shifting gap and soda burst in separate phases | Recognize a familiar pattern and time a counterattack |

The boss opens its frosting shell after each pattern. Ordinary shots can win.
A chain through the surrounding berries reaches the weak point faster. At half
health, reverse the direction of the gap after a visible wind-up. Reserve extra
health for testing whether players see each phase. Track repeated cycles with
no new decision as a sign the fight is too long.

## Other ways to add depth

- **Rhythm:** alternate short bursts and quiet beats. Delay one row after a
  visible countdown so players have to read the screen even with audio muted.
- **Space:** offer a broad exit and a narrow shortcut beside a bonus cluster.
  Keep a route reachable at normal movement speed without upgrades.
- **Target order:** a striped sugar cube shields neighbors. Moving into its
  lane first lets auto-fire open a path through the group.
- **Scoring:** reward clearing three distinct clusters in one stage. A missed
  cluster ends the bonus attempt, while the normal run continues.
- **Optional challenge:** after a clear, offer a one-hit score run with a
  single-action retry. Keep the standard three-heart run available.

## Hybrid progression

| Lifetime | What belongs here | Example |
| --- | --- | --- |
| Player profile | Unlocked skins, available weapons, stage progress and achievements | A player who unlocked Carrot Spear can select it on a future run. |
| Current run | Equipped loadout, skill choices and temporary upgrades | A piercing bonus carries into the next stage of this run and expires when a new run begins. |

Unlocking a weapon grants access to it. Its upgraded state belongs to the run.
Test by finishing a stage, starting a fresh run, then reopening the game. Verify
that profile rewards persist and the temporary bonus is gone. Checkpoint and
mid-run resume rules remain open.

## Appearance experiment

Let players choose a personal look and see their current build take shape during
play. Preview a cosmetic change without altering stats. Keep equipment cues
visible across outfits so players can read their loadout at a glance.

| Layer | Player choice or trigger | Visual cue |
| --- | --- | --- |
| Character | Start as [Taro](character-design.md) without a selection screen | Keep the twin buns and face readable through every pose. |
| Style | Select a ribbon or a sprout clip | Attach to one bun and remember the selection between runs. |
| Weapon | Equip Carrot Spear or Broccoli Fan | Show a pointed tip or broad crown and match the projectile silhouette. |
| Gear | Activate Cabbage Guard | Fold a leaf around the shoulders. Open it when the shield breaks, with a matching HUD cue. |

Use head, hand and shoulder anchors for each animation frame, including raised
and lowered hands. Reuse layers across combinations. Keep the collision shape
constant. Give the charged-shot cue priority over decorative effects.

For a first mockup, compare two accessories, two weapons and shield on/off on
one character. These yield eight visible combinations from reusable parts.
Test the poses at gameplay size against a busy candy wave. Ask players to
identify their weapon, shield state and safe route without opening a menu.
If gear obscures the escape route, simplify the gear before adding more slots.
No inventory screen or additional playable character is needed for this test.

## Upgrade candidates

Try one choice between stages once the base loop works. Keep controls identical.
Start with temporary upgrades for the current run. Test each against the same wave.

| Choice | Advantage | Trade-off |
| --- | --- | --- |
| Carrot Spear | Pierce a vertical column | Narrow aim rewards precise positioning |
| Broccoli Fan | Cover three lanes | Slower volleys leave gaps between shots |
| Pea Relay | Jump farther between chain targets | Requires one extra charge |
| Cabbage Guard | Absorb one hit while fully charged | Consumes the stored chain shot on impact |

## First test and tuning rules

Use the [60-second test](00-game-vision.md#the-60-second-experiment) with no boss,
upgrades or difficulty menu. Try arrow keys for movement and Space for release.
Keep the same sequence on the first two attempts. After the first attempt, allow
an unprompted retry before offering a second attempt. Record the reason for retry.

- If fewer than four of five players find the safe gap on the first attempt,
  widen it or improve contrast before slowing the entire game.
- If players finish but rarely chain, check whether they noticed the charge cue
  and whether auto-fire destroyed the setup before they could act.
- If a hit feels unfair, replay the approach. Check warning time, collision
  bounds and whether the gap was reachable. Change one variable per retest.
- Keep the chain goal from the vision separate from survival. A relaxed player
  who chooses the safe path still counts as a successful clear.

These are proposed checks for a small exploratory test. No results are available yet.
