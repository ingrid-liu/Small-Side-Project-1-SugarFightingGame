# Strawberry Lake playtest

Run `node build.cjs` here and open Strawberry-Lake.html offline. The builder
inlines the sprite sheet, village and sweets. No external dependencies.

Move with arrows, A/D, on-screen buttons or dragging. Shots fire automatically.
Pass close to two sweets, then press Space or Chain to launch a chain shot.
Escape pauses or resumes. Start in the kitchen; skip the dissolve with Enter.
After 40 seconds, track Shortcake and avoid the marked lanes. Defeat it
before the minute ends. A direct charged shot deals three damage.

Clear Strawberry Lake to unlock Candy Waltz. Both stages use the same lake.
The second stage adds lateral movement and requires 60 seconds of survival.
Scores and unlocks use browser storage
when available. Local file storage may vary by browser and file path.

Reference framing: 800 x 450, 126 visible pixels from antlers to soles,
feet at y=376. Keep this ratio when scaling the whole stage. The earlier
12-second motion sheet is a close-up for checking joint animation.

This browser experiment uses simplified hitboxes and generated tones. Ask
players whether they can spot the safe route and trigger a chain deliberately.

## Test layers

Run from this directory. Keep fast rules independent of the DOM and group
tests by feature. Run the affected file during development, both layers
before integration. The offline game itself needs no npm packages.

- Boss only: `node --test tests/unit/boss.test.cjs`
- All rules: `node --test tests/unit/*.test.cjs`
- Packaged browser flows: `node --test tests/browser/*.test.cjs`

For the browser suite, use Node 22+ with Playwright available. To install
outside the checkout on macOS or Linux:

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" playwright@1.62.1
"$deps/node_modules/.bin/playwright" install chromium
NODE_PATH="$deps/node_modules" node --test tests/browser/*.test.cjs
```

The browser suite builds a temporary standalone HTML file. It accelerates
the simulation with movement inputs for a complete first-stage win. Timeout
and chain checks use controlled fixtures. Human difficulty and pacing still
need playtesting.
