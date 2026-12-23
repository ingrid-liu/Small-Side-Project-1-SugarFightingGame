# Sugar Fighting Game: Professional Rebuild Plan

> Original proposal, May 2026. See [Phase 0: Game Vision](00-game-vision.md)
> for current priorities. The [platform roadmap](platform-roadmap.md) supersedes
> the original desktop-only minimum. See the [dev log](dev-log.md) for progress.

## Purpose

This project began as an entry-level Python/Pygame prototype: Deer Taro fights falling sugar enemies with healthy green projectiles. The rebuild should preserve that original handmade charm while turning the game into a small but professional arcade experience that real players can install, understand, and enjoy.

The goal is not only to refactor code. The goal is to practice the full game development process: design, architecture, implementation, testing, polish, packaging, and delivery.

## Current Prototype

The existing game is a single-file Pygame project with original art and audio assets.

Current strengths:

- Clear core fantasy: cute anti-sugar shooting game.
- Original hand-drawn characters and backgrounds.
- Basic playable loop with movement, firing, falling enemies, score, level text, animation, and sound.
- README already hints at future levels, changing backgrounds, bombs, sugar enemies, and difficulty.

Current limitations:

- All behavior lives in one script.
- Game state, rendering, input, collision, sound, spawning, and level logic are tightly coupled.
- Asset paths are hard-coded.
- Fonts and assets are loaded in inefficient places.
- Resolution is fixed.
- There are no real menus, pause state, restart flow, settings, tests, packaging, or release process.
- Level progression exists only as score thresholds and placeholder text.

## Product Vision

Sugar Fighting should become a polished, short-session arcade game.

Player fantasy:

The player controls Deer Taro, defending a playful world from waves of sugar enemies using healthy veggie-powered projectiles.

Core loop:

1. Move.
2. Dodge.
3. Shoot.
4. Collect score or rewards.
5. Survive waves.
6. Level up.
7. Face a final challenge.

Target session length:

Around 3 to 7 minutes for one complete run.

Design tone:

Bright, handmade, playful, dessert-chaos, cute but energetic.

Narrative direction:

Use a lightweight story structure where sugar enemies invade in themed waves, and Deer Taro protects a body, garden, kitchen, or dream world from sugar overload.

## Recommended Technology

Use modern Python while preserving the Pygame lineage.

Recommended runtime:

- Python 3.13 or Python 3.14.

Recommended game library:

- pygame-ce, the actively maintained community edition of Pygame.

Supporting tools:

- ruff for linting and formatting.
- pytest for testable game logic.
- pyinstaller or briefcase for desktop builds later.
- Evaluate web export early if using the Python runtime.
- dataclasses or pydantic for structured configuration, depending on complexity.

## Target Repository Structure

```text
SugarFightingGame/
  pyproject.toml
  README.md
  docs/
    project-plan.md
    game-design.md
    technical-architecture.md
    art-direction.md
    release-plan.md
  src/
    sugar_fighting/
      __init__.py
      __main__.py
      app.py
      settings.py
      assets.py
      scenes/
      entities/
      systems/
      ui/
      director/
  assets/
    images/
    sounds/
    fonts/
    data/
  tests/
```

The existing prototype should be preserved before the rebuild begins, either by keeping the current commit history, tagging the prototype, or moving the original file into a `legacy/` folder.

## Architecture Direction

Move from a single script to a small professional game architecture.

Core modules:

- Game App: initializes pygame-ce, owns the main loop, handles shutdown.
- Scene Manager: switches between title, gameplay, pause, game over, and victory scenes.
- Asset Manager: loads and caches images, sounds, music, fonts, and animation frames.
- Entities: player, enemies, projectiles, pickups, explosions.
- Systems: input, movement, collision, spawning, scoring, audio, rendering.
- Game State: score, health, level, wave, timers, upgrades, current run status.
- Game Director: controls pacing, waves, difficulty, level transitions, narrative beats, and tutorial moments.

The Game Director is the key design layer. It is the system that decides what happens next so the game feels intentionally paced instead of randomly busy.

## Gameplay Plan

Initial playable mechanics:

- Player movement with keyboard controls.
- Manual fire, with optional auto-fire mode later.
- Falling sugar enemies.
- Projectile/enemy collision.
- Player health or lives.
- Score and combo feedback.
- Enemy waves.
- Level progression.
- Restart and pause flow.

Possible enemy types:

- Lollipop: basic slow enemy.
- Donut: larger enemy with more health.
- Bubble tea: faster diagonal movement.
- Macaron: splits or changes direction.
- Dessert boss: final challenge.

Possible projectile types:

- Cabbage: basic shot.
- Carrot: faster shot.
- Broccoli: wider shot or spread shot.
- Green shield: defensive special.
- Veggie burst: charged special attack.

Professional design rule:

Each mechanic should create a player decision, not only visual decoration.

## Narrative Direction

Possible level arc:

1. Candy Drizzle: tutorial-level sugar rain.
2. Dessert Rush: faster spawns and more enemy variety.
3. Bubble Tea Storm: diagonal and unpredictable enemies.
4. Sugar Festival Crisis: dense waves and mixed patterns.
5. Final Dessert Boss: victory condition and complete run ending.

Narrative tools:

- Short level intro cards.
- Small dialogue lines from Deer Taro.
- Visual background changes.
- Music intensity changes.
- New enemy introductions.
- Victory screen with a sense of completion.

The story should stay lightweight. It should support the arcade rhythm rather than interrupt it.

## UI and UX Plan

Required screens:

- Title screen.
- Settings screen.
- Gameplay HUD.
- Pause menu.
- Game over screen.
- Victory screen.

Required HUD elements:

- Health or lives.
- Score.
- Level or wave.
- Special meter, if special attacks are added.
- Short feedback text for hits, combos, level ups, or warnings.

Polish effects:

- Hit flashes.
- Explosion animation.
- Floating score text.
- Screen shake on major impact.
- Sound timing improvements.
- Smooth scene transitions.

## Asset Pipeline

The handmade assets are a major strength and should remain central.

Asset work:

- Move assets into organized folders.
- Use consistent naming.
- Add asset metadata for animations and gameplay roles.
- Cache loaded assets.
- Scale assets at load time for target resolution.
- Add an asset credits/license document.
- Use AI-generated assets only when they match the existing handmade direction.

Possible future asset additions:

- New backgrounds for each level.
- Enemy variants.
- Projectile variants.
- UI panels and buttons.
- Title screen art.
- Victory and game-over art.

## Testing Plan

Automated tests should focus on game logic that can run without opening a real game window.

Testable areas:

- Level threshold calculations.
- Score changes.
- Enemy spawn rules.
- Collision outcomes.
- Player health and invulnerability behavior.
- Projectile cleanup.
- Asset manifest validation.
- Scene transition rules.

Manual QA checklist:

- Game launches cleanly.
- No missing assets.
- Audio works.
- Movement and firing feel responsive.
- Pause and restart work.
- Game over and victory states work.
- Window scaling works.
- The game can run for 10 minutes without crashing.

## Delivery Plan

A professional small-game release should be easy for another person to run.

Release deliverables:

- `python -m sugar_fighting` launches the game.
- Clear README install/run instructions.
- Screenshots or GIFs.
- Packaged macOS and Windows builds.
- Release notes.
- GitHub Actions CI for linting and tests.
- Playable desktop browser build.

## Milestones

### Milestone 1: Preserve the Prototype

- Keep the current project history intact.
- Optionally tag the original game as `v0-prototype`.
- Move or copy the old script into a `legacy/` area if needed.

### Milestone 2: Modern Skeleton

- Add `pyproject.toml`.
- Add package layout under `src/sugar_fighting`.
- Add pygame-ce app startup.
- Add scene manager.
- Add asset loader.
- Add initial title and gameplay scenes.

### Milestone 3: Playable Vertical Slice

- Recreate one level with Deer Taro, one enemy, one projectile, collision, score, and restart.
- Keep the scope intentionally small.
- Make it feel stable before adding more features.

### Milestone 4: Game Feel Pass

- Improve animation timing.
- Add hit effects.
- Add better sound feedback.
- Add HUD.
- Add pause and game-over screens.

### Milestone 5: Progression Pass

- Add multiple levels.
- Add enemy variety.
- Add difficulty curve.
- Add Game Director wave logic.
- Add background/projectile changes by level.

### Milestone 6: Narrative Pass

- Add level intro cards.
- Add story beats.
- Add final win condition.
- Add victory screen.

### Milestone 7: Testing and Packaging

- Add automated tests for logic.
- Add CI.
- Add packaging workflow.
- Create a release build.

## Recommended Next Step

The prototype is preserved and the new title scene is scaffolded. Follow the
[Phase 0 experiments](00-game-vision.md) before expanding the architecture.
