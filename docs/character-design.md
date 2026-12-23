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

Use **Taro** in the English UI and **Deer Taro** as the full name. Preserve
the original Chinese name (Lu Xiaoyu) and nickname (Xiaoyu) for localization.
Keep the internal ID `taro` stable across display-name changes. Check name
availability and recognition before publication.

Taro is brave and a little absent-minded. Start with a cabbage shot and test
a chain bonus. A first potential companion, Momo, could pair a carrot spear
with faster movement. Test whether players can feel the difference on the
same candy wave. The first unlock, its timing and the roster remain provisional.

## First art comparison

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
