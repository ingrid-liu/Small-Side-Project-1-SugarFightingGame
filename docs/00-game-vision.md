# Sugar Fighting | Phase 0 game vision

2026-12-23 · v0.9 · [Platform roadmap](platform-roadmap.md) · [Dev log](dev-log.md)

> **Current rules:** See the [player guide](../experiments/strawberry-lake/PLAYER.md)
> and [playtest review](playtest-review.md). The Phase 0 proposals below
> preserve the original experiment. The playable campaign uses held Space,
> variable waves, a percentage meter and up to 12 or 16 linked sweets.

> The moment players should remember: "I barely dodged the candy shower, then set off a beautiful chain reaction with one shot."

## The game we want to make

Reimagine Ingrid's first Python project as a complete indie game. Keep the playful
contrast of Deer Taro fighting desserts with vegetables. Redesign the characters,
scenery, animations, interface, music and sound effects. Document decisions and
evidence as we design, build, playtest, package and release the game.

The first release will be free to download on macOS and Windows and playable in
desktop browsers.

English is the P0 requirement for all player-facing text. A later release
should let players switch between English and Chinese. See the
[language roadmap](platform-roadmap.md#game-language) for scope and checks.

Give a new player the public link. Can they launch the game without developer
tools or coaching, understand the goal and finish a challenge with a clear
ending? After a loss, can they tell what to try next and restart immediately?
Before release, verify asset rights, volume controls, reduced-flash options and
performance on supported devices.

## One Taro, two worlds

Taro wakes up as a yarn doll and enters a pixel world to seek out giant dessert
monsters. Use C (classic pixel art) for normal gameplay. Use H (yarn plush)
for story sequences, the character collection, cover art, promotional imagery
and physical merchandise concepts. Keep the same personality, silhouette,
star clasp and cabbage launcher across the transition.

The [awakening study](art/strawberry-lake/Taro-awakens.gif) tests a transition
from the star clasp. The first monster encounter and the reason for Taro's
quest remain open. The art direction does not require a real-time 3D engine.

Bring keepsakes from cleared pixel stages back to [Taro's Toy Room](toy-room.md).
The shelf records adventures in yarn and gives players a preview of what comes next.

## Audience and difficulty

Design for adults who enjoy cute art and want a short break. Let players start
with horizontal movement and automatic fire. Introduce the existing chain-shot
idea as an optional way to play for score. Later levels can reward anticipation,
timing and deliberate risk. See [difficulty and progression](difficulty-and-progression.md)
for candidate encounters and playtest questions.

## The first gameplay question

**Do I give this candy a wide berth, or dodge close enough to charge a chain shot?**

The signature moment is agreed. The following rules are an experiment.

- Keep horizontal movement and automatic basic shots. Use original art to test
  timing and add one button for the chain shot.
- A candy passing close to the player without hitting grants one charge. Count
  each candy once. Taking damage grants nothing. Start with two charges to fill
  the meter. Hold the charge until the player fires so beginners can watch the field.
- At full charge, a leaf appears above Deer Taro's raised hand. The special shot
  travels straight ahead. On impact, it jumps to the nearest candy within range
  that it has not yet hit. Stop after four hits or when the gap is too wide.
  Firing now clears danger. Waiting a beat might connect more targets.
- Use outlines, short notes and a trail that lights up one hit at a time. Make
  charging and chaining understandable with sound muted.

## The 60-second experiment

| Time | Encounter | What to observe |
| --- | --- | --- |
| 0-15 s | Two sparse groups, a wide escape route and one near-miss cue | Does the player notice that dodging close builds charge? |
| 15-45 s | Alternate isolated threats with clusters about to converge | Do they fire for safety or wait for a cluster? |
| 45-60 s | A candy shower with a safe gap beside a line of targets | Can they dodge through and deliberately trigger a chain? |

Start with three health points. Lose at zero or win by surviving one minute.
Show the longest chain and offer an immediate retry. Keep the spawn sequence
fixed across tests. Invite five players for two attempts each. Give no verbal
instructions on the first attempt. Record the first near miss, first deliberate
shot, longest chain and whether they initiate a retry. Ask what made them fire
at that moment.

Proposed signal: by the end of the second attempt, at least three players can
deliberately chain three hits and explain their timing. If players only dodge,
check the charge cue. If they always fire immediately, adjust cluster spacing
and timing. If near misses feel frustrating, test charging through ordinary hits
using the same encounter. Use this small sample to identify problems.

## Parallel experiments

| Track | First deliverable | Success criterion |
| --- | --- | --- |
| Gameplay | A simplified 60-second encounter | Players trigger chains intentionally and explain their timing. |
| Character and scenery | Compare detailed pixel art and hand-drawn art in the same pose and dessert scene | At gameplay size, players recognize the twin buns, purple outfit and raised hands and can spot the safe gap. |
| Music and feedback | A 10-second sample with a near-miss chime, full-charge cue and rising chain notes | Music loops smoothly. Chain sounds leave warnings audible and effects keep escape routes visible. |
| Engineering and delivery | Run a small packaged scene with art and audio in a clean directory. Record hardware, frame rate and missing assets. | Works without the source checkout and remains playable muted. Test 720p at 60 fps as a candidate baseline. |

Use the same four events in the gameplay and audiovisual tests: near miss,
full charge, release and individual hits. Once both experiments pass, combine
them into a single level close to release quality. Use that level to estimate
the remaining content and asset work.

## Decisions and open questions

- [Character direction](character-design.md): begin with Taro, introduce
  unlockable companions later and share animation and equipment conventions.

- Hybrid progression is confirmed. Keep unlocked skins, weapon access, stage
  progress and achievements across runs. Rebuild skills and temporary upgrades
  each run. [Equipment-driven appearance](difficulty-and-progression.md#appearance-experiment)
  is a candidate for testing.

- Confirmed goals include a full audiovisual redesign, a complete playable game
  and a close dodge followed by a deliberate chain reaction.
- Target free desktop downloads and desktop Web at launch. Evaluate mobile later.
- Recruit adult casual players for the first test. Confirm input bindings and
  the scope of the first gameplay and audiovisual tests. Distribution channels,
  story motivation, run length, engine and final title remain open.
- The Python approach in the [original plan](project-plan.md) remains a candidate.
  The new build has a title scaffold. Launch and pytest remain unverified.
  The current wheel configuration excludes the root art and audio directories.
  Create a recoverable Git checkpoint before expanding development.
- Phase 0 ends when we agree on the first audience, platforms, controls,
  experiment scope and acceptance criteria. Record actual playtest outcomes
  during prototyping. No playtest results are implied here.
