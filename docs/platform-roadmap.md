# Sugar Fighting | Platform roadmap

2026-12-22 · Phase 0 · [Game vision](00-game-vision.md) · [Dev log](dev-log.md)

Players should be able to share a link, play in a desktop browser, or download
the game for free. The same close dodge and chain reaction should feel rewarding
on every supported platform.

| Release | Target | What players should be able to do |
| --- | --- | --- |
| v1.0 | macOS and Windows | Download a build, launch without developer tools, finish a run and restart. |
| v1.0 | Desktop Web | Open a public link, start with sound or muted, play and restart without installing anything. |
| Future candidate | iOS and Android | Complete the same challenge comfortably with touch controls on a phone. |

These are targets. The [private previews](../experiments/strawberry-lake/README.md#private-desktop-previews)
include an offline browser archive and an Apple silicon application.
[Desktop checks at 315f599](https://github.com/ingrid-liu/Small-Side-Project-1-SugarFightingGame/actions/runs/51642051704)
passed ten stages, restart and reinstall in Windows Edge and Mac Chromium,
both offline and over loopback. The Mac application passed isolated WebKit
startup, controls, ten stages, ending, reload and recap. A second process
restored campaign progress and mute settings in the same isolated profile.
This does not verify visible Finder launch, default-profile persistence
or native application moves and reinstalls.
Clean-machine usability and public hosting remain open. Mobile has no
committed version or date.

## Delivery checkpoints

1. **Prove export early.** Before committing to an engine, run the same small
   scene with a sprite, a sound and a player action in a packaged desktop build
   and a hosted browser build. Check both desktop operating systems before
   expanding production. Record device, OS, browser, loading time and issues in
   the [dev log](dev-log.md).
2. **Test the 60-second challenge.** Use the [same encounter](00-game-vision.md)
   on desktop and Web. Check input timing, readable hazards, pause on focus
   loss, sound after player input, win, loss and restart. Agree on supported
   browser versions and performance targets from these tests.
3. **Release for free.** Test downloads on clean machines and the public URL
   in a fresh browser profile. Ask a new player to complete a run without
   coaching. Verify art and audio credits, accessibility options, settings
   persistence and release notes. Record the tested build and known issues.
4. **Revisit mobile.** Prototype touch controls on real phones. Check finger
   occlusion, safe areas, battery use, frame pacing and suspend/resume before
   estimating porting, device QA and distribution work.

## Game language

**P0 (required for v1.0).** Ship the complete game in English on desktop and Web.
Check menus, settings, tutorials, HUD, dialogue, results, credits and error
messages in a full playthrough. No language selector is required for launch.

Keep English strings in one resource catalog with stable keys. Use placeholders
for scores and counts, keep text separate from artwork and allow labels to wrap.
Check for missing keys and clipped text on both targets.

**After v1.0.** Add Chinese translations and an English/Chinese selector in
Settings. Choose the Chinese script before translation. Verify font coverage,
line breaks and layout in both languages. Confirm that switching updates the
current screen, the choice survives a restart when storage is available, and
missing translations fall back to English.

## Design choices that keep mobile feasible

| Area | Guideline for the first build |
| --- | --- |
| Gameplay and input | Keep scoring, collision and timing independent of device input. Map controls to actions such as move and release. |
| UI and graphics | Keep playfield coordinates separate from window pixels. Scale the HUD and allow reduced effects without hiding hazards. |
| Audio | Route music and feedback through one interface. Provide visible cues for charged shots and hits when muted. |
| Saves | Separate progress and settings data from local file or browser storage. Handle unavailable storage gracefully. |

Engine, distribution channels, minimum device specifications and control
bindings remain open. Revisit this document when the release scope changes.
