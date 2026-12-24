# Taro motion study

Run `npm install` then `npm run build` in this directory. Open the generated
`Taro.html` in a WebGL 2 browser. No server is required. Pause, scrub,
toggle half speed or drag horizontally to inspect the poses.

The 12-second study uses articulated Three.js meshes, distance-driven steps,
two-link joint targets, procedural garment textures and a fixed kitchen plate.
The head and ears follow authored curves. No cloth solver or gameplay physics
is involved. Inspect the two-handed recoil near 3.9 s and clearance at 6 s.
The rotation controls are intended for pose inspection, not projectile simulation.

The renderer exposes `window.previewFrame(seconds)` for deterministic captures.
