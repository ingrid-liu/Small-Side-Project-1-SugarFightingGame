# Taro | Pixel motion study

Run `npm install` and `npm run render` in this directory with Node 24.
To use a scratch directory, run `node render.cjs /path/to/output`.
Inputs are the village plate and H animation in `docs/art/strawberry-lake`.

The 128 by 72 stage uses integer coordinates and nearest-neighbor scaling.
Each row of Taro-poses.png contains one second of animation at 15 fps.
Read 64 by 64 cells left to right, top to bottom. The foot pivot is (32,59).
Cells contain only the character and held weapon. Projectiles, glints, ground
shadow and the passing candy are separate from the sprite sheet.

Review the first turn, shots at 3.8 and 4.49 seconds, clearance at 6 seconds
and return to idle. The top row of the duet is H. The lower row is C.
The awakening loop is a storyboard transition using the same timing.
