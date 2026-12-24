# Sugar Journey | Private playtest review

Build `0d3598fc6eb3` | 2026-12-24 | [Player guide](../experiments/strawberry-lake/PLAYER.md)

## What to verify

| Question | Evidence | Still needed |
| --- | --- | --- |
| Can a player finish? | [Two scripted routes](../experiments/strawberry-lake/tests/browser/campaign.test.cjs) clear ten stages and earn all 30 stars across attempts. | Unaided player runs and replay intent. |
| Can a player read a new attack? | [Queen checks](../experiments/strawberry-lake/tests/browser/encounters.test.cjs) compare staying put with following the mint arrow. | Ask players what they thought the brackets meant. |
| Are saves portable? | [Transfer checks](../experiments/strawberry-lake/tests/browser/transfer.test.cjs) cover manual copy, replacement and recovery. | Move a real save between Windows and Mac. Never share the code as feedback. |
| Does the game sound right? | [Sound Lab](../experiments/strawberry-lake/README.md) and mixer tests cover cue selection and controls. | Listen for fatigue, loop seams and warning audibility with the owner. |
| Is distribution ready? | [Platform roadmap](platform-roadmap.md) separates local preview tests from shipping. | Verify the current build on clean machines, review [asset permissions](../experiments/strawberry-lake/ASSETS.md), sign and notarize native packages, and obtain release approval before hosting. |

## Sugar Evil

Ask returning players to find the eleventh stop. Record the loadout, time
left on arrival at the cell, last damage source and whether the second
fire lane is readable. Compare unassisted play before changing the shared
180-second limit. Check the temporary retimed mix separately.

## First survival clear

Let the player finish Candy Waltz without prompting them to release Space.
Before they continue, ask why the stage ended, which star they missed, and
what they would do differently. Check that the celebration is audible over
the story track and that the return scene still feels worth watching.

## Warning mix comparison

Play Sugar Rush in Sound Lab. Trigger Warning with Lower music for warnings
off, then on, without changing either volume slider. Try two close warnings.
Can you hear the cue over the music? Does the recovery feel distracting?

## Forest follow-up

After the Chain check, ask returning players to try Gummy Forest. Can they
predict which lane a moving chocolate will land in? Record the build ID,
card choices and last hit. The [automated comparison](dev-log.md) found
fewer deaths when lateral movement ended earlier, but the new timing has
not been evaluated by human players.

## Five-player Chain check

Invite five adult casual players to try Strawberry Lake twice. Use one build
and a fresh profile for each person. Do not coach on attempt one. Record
whether they choose to retry before requesting a second attempt. Keep sound
and motion settings comfortable. The campaign varies waves and cards, so this
is an observation session, not a controlled comparison of reaction times.

At the end of each attempt, ask for **Settings > Playtest report** before
restarting. The first-event times are seconds of active play. A dash means
not observed. First launch and first three-hit Chain may refer to different
shots. A full meter does not prove the player noticed it.

Ask: "What made you fire then?" and "What would you do differently next
time?" Count a deliberate Chain only when the player reports choosing the
moment and the report shows a Chain of at least three. The design target is
three of five players by attempt two. Report the count, not a population
estimate. No participant results have been recorded here.

| Anonymous seat | Attempt 1: first graze / full / launch / 3x | Retried unprompted? | Attempt 2: same four times | Best Chain | Timing explanation |
| --- | --- | --- | --- | --- | --- |
| A | | | | | |
| B | | | | | |
| C | | | | | |
| D | | | | | |
| E | | | | | |

If players fill the meter but never launch, revisit the ready cue. If they
launch but do not connect, review target spacing and the prediction line.
If the result is unclear, observe more rounds before adjusting difficulty.
