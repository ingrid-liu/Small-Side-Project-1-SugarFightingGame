# Character design | Taro and friends

2026-12-22 | Phase 0 | [Game vision](00-game-vision.md)

## First launch and later choice

Start the first run as Taro. Introduce companions through play, then offer
unlocked characters between runs. Remember unlocks across sessions. Keep a
quick-start path for returning players. Give each companion a recognizable
silhouette, a starting weapon and one passive effect using the same controls.

The prototype and vertical slice feature Taro alone. Estimate the cost of a
second character from the first complete animation and equipment set. The
release target is one to three characters, depending on art and balance tests.

## Taro

Use the C study in [the original comparison](art/taro-styles-a-d.png) as
the face reference. Keep the compact flat chin, thick stepped fringe,
burgundy side locks down to the shorts and small high ears. The playable
sprite uses a 42-row silhouette at 3x. Retain the raised hand in idle.

For gameplay, target a standing height of about 28% of the stage including
antlers, with soles at 84% of stage height. Reserve large framing for motion
reviews. See the [first playable scene](../experiments/strawberry-lake/README.md).

Use **Taro** in the English UI and **Deer Taro** as the full name. Preserve
the original Chinese name (Lu Xiaoyu) and nickname (Xiaoyu) for localization.
Keep the internal ID `taro` stable across display-name changes. Check name
availability and recognition before publication.

Taro is brave and a little absent-minded. Start with a cabbage shot and test
a chain bonus. A first potential companion, Momo, could pair a carrot spear
with faster movement. Test whether players can feel the difference on the
same candy wave. The first unlock, its timing and the roster remain provisional.

## Style study 02 | Deer girl

Keep the upbeat expression, oval eyes, twin buns, deer ears and antlers.
Retire the first study's watercolor treatment. Choose rendering and palette
independently from these AI-assisted studies. The selected pairing is C for
gameplay and H for the framing story, collection, promotion and merchandise.
See the [synchronized motion comparison](art/strawberry-lake/Taro-duet.gif).

![Flat, bold and pixel treatments A through D](art/taro-styles-a-d.png)

| ID | Rendering | Palette |
| --- | --- | --- |
| A | Minimal flat shapes | Cherry, cream, teal |
| B | Heavy sticker outline | Lemon, cobalt, orange |
| C | Chunky pixel art | Berry, plum, coral |
| D | Detailed arcade pixel art | Copper, turquoise, midnight |

![Cozy 3D, pastel, graphic and plush treatments E through H](art/taro-styles-e-h.png)

| ID | Rendering | Palette |
| --- | --- | --- |
| E | Soft 3D toy | Apricot, pistachio, mustard |
| F | Fine pastel illustration | Rose, mint, lavender |
| G | Rounded graphic outlines | Seafoam, raspberry, aubergine |
| H | Knit and felt | Buttercream, lilac, dusty rose |

Test shortlisted looks against the same candy wave at gameplay scale.

## First art comparison

![Taro with a cabbage launcher as a deer girl and a taro spirit](art/taro-concepts-v1.png)

Study 01, December 23, 2026. AI-assisted concept art based on Ingrid's
original poses and [cabbage sprite](../image/green1.png). Both small pixel
figures reference the prototype. Neither is a production sprite.

The small antlers frame the familiar buns in A. In B, heart-shaped leaves
give the spirit a taller silhouette. Test both at the same body height in a
candy wave. Check whether players mistake the leaves for a damage area or
lose the charge marker among the antlers.

Use the [original raised pose](../image/deertaro1.png) and
[lowered pose](../image/deertaro3.png) as references. Verify poses against
the original animation before placing equipment.

- Lead direction: a human girl with twin buns, small antlers, deer ears and
  a taro-purple outfit. Keep the ears distinct from the buns at gameplay size.
- Alternate study: a taro spirit with a leaf sprout and root-inspired shapes.
  Retain the purple palette, twin-bun silhouette and raised-hand gesture.

Use the same weapon, pose, scale and background for both studies. Check face
readability, the charged-shot cue and the safe gap in a crowded wave. Then
test the [eight equipment combinations](difficulty-and-progression.md#appearance-experiment)
on the stronger design before creating a full animation set.

## Character data and art conventions

Share movement, combat and equipment logic. A character definition references
a stable ID, localized name key, health, speed, starting weapon, passive skill,
animation set and supported slots. Keep profile unlocks separate from run state.

Define common proportions, frame canvas, foot pivot, hitbox and animation states
on Taro first. Mark head, hand, body and back anchors per pose. Test idle, move,
fire, hit and defeat with the same gear. Swapping cosmetics must never move
the hitbox. Check clipping and layering before reusing the rig on a companion.
