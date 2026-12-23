# Strawberry Lake playtest

Run `node build.cjs` here and open Strawberry-Lake.html offline. The builder
inlines the sprite sheet, village and sweets. No external dependencies.

Move with arrows, A/D, on-screen buttons or dragging. Shots fire automatically.
Pass close to two sweets, then press Space or Chain to launch a chain shot.
Escape pauses or resumes. Survive 60 seconds with three hearts.

Clear Strawberry Lake to unlock Candy Waltz. Both stages use the same lake.
The second stage adds lateral movement. Scores and unlocks use browser storage
when available. Local file storage may vary by browser and file path.

Reference framing: 800 x 450, 126 visible pixels from antlers to soles,
feet at y=376. Keep this ratio when scaling the whole stage. The earlier
12-second motion sheet is a close-up for checking joint animation.

This browser experiment uses simplified hitboxes and generated tones. Ask
players whether they can spot the safe route and trigger a chain deliberately.
