# Sugar Journey media inventory

Private playtest only. [media.json](media.json) records file names, uses,
the commits that introduced the current files, and SHA-256 checksums. These
identify bytes, not creators or redistribution rights.

## Visuals

All PNGs are in [the art directory](../../docs/art/strawberry-lake/).
The in-game credits describe design and artwork as Ingrid's work with AI
assistance. This is a project credit, not individual asset clearance.

| Source commit | Files | Evidence and use |
| --- | --- | --- |
| 79973e6 | village.png, items.png | The lake and sprite atlas from the motion studies. Verify the original source images. |
| 79973e6 | H-Taro.png | Plush concept reference, resized for the Mac icon only. Merchandise is outside this review. |
| cde52fb | kitchen.png | AI-assisted opening and ending diptych. The second panel is also the ending postcard. |
| 46100d5 | study.png, pins.png | AI-assisted study and keepsakes for the backpack. |
| 418939a | journey.png | Ten story scenes, reused as album thumbnails. Verify source records for the entire sheet. |

See [character design](../../docs/character-design.md) and the [development log](../../docs/dev-log.md).
The game draws pixel characters, bosses, map and later environments from
local JavaScript. The other art studies are not bundled by this build.

## Audio

Berry Bounce (d73e5ae) is a 60-second instrumental generated with Sound.
The [battle track](audio/berry_bounce.wav) uses 32 kHz stereo PCM, -5 dB
gain and 10 ms start / 40 ms end fades. Measured at -25.5 LUFS integrated
and -10.9 dB true peak. The original recording remains selectable.

Red Thread (7d245bd) is a 30-second instrumental generated with Sound.
The [embedded WAV](audio/red_thread.wav) uses 32 kHz stereo PCM, 3 dB
gain and short boundary fades. The original battle recording is unchanged.
The story track is optional and does not require an online connection.

Sugar Rush (7ea7b5f) is a 30-second instrumental generated with Sound.
The [boss track](audio/sugar_rush.wav) uses 32 kHz stereo PCM, -2 dB gain
and short boundary fades. It is independent of the story soundtrack.

Leaf shot, candy pop and link spark (c009617) are separate Sound effects.
The original point clip remains available only in the private Sound Lab.

The 0.6-second Mochi collar effect (75eb0b5) was generated with Sound
for this game. It plays only on a successful assist. Listen in Sound Lab
before approving the mix for release.

Sky Zap and Twin Press (760ebb3) are Sound-generated impacts for stages
8 and 9. Both use 0.36 seconds of 32 kHz mono PCM with a tail fade and
respective gains of 1 and 8 dB before the effects bus. Audition them with
Lightning and Press in Sound Lab.

Lane Alert, Felt Bump, Boss Stamp and Thread Snap (63676c9) were generated
separately with Sound. The 32 kHz mono exports use 25 ms tail fades.

| Cue | Source start | Length | Gain |
| --- | --- | --- | --- |
| Lane Alert | 50 ms | 280 ms | -2 dB |
| Felt Bump | 23 ms | 160 ms | 0 dB |
| Boss Stamp | 20 ms | 360 ms | -3 dB |
| Thread Snap | 60 ms | 220 ms | -6 dB |

The six reward and interaction effects (36d163b) were generated separately
with Sound. Exports use 32 kHz mono PCM and 25 ms tail fades.

| Cue | Source start | Length | Gain |
| --- | --- | --- | --- |
| Close Whisk | 30 ms | 220 ms | +6 dB |
| Leaf Ready | 0 ms | 330 ms | +7 dB |
| Leaf Blast | 24 ms | 320 ms | -4 dB |
| Thread Portal | 150 ms | 520 ms | +5 dB |
| Card Fan | 30 ms | 320 ms | -1 dB |
| Star Reward | 30 ms | 400 ms | -4 dB |

Ingrid confirmed authorship of the optional original music in bgm.wav.
The [original sound directory](../../sound/) at a00a315 also contains
get_coin.wav and game_over.wav, neither embedded in the game or Sound Lab.
The private comparison sample point_get.flac has lab-only scope. Its
provenance beyond repository presence remains unverified. No external
stream is required.

## Checks before public distribution

1. For each file, verify its source and intended use. Record approved credit
   text and a reference to permission evidence in the manifest. Keep private
   correspondence out of Git. Replace unresolved media before a public build.
2. On replacement, verify the source, update its origin and digest, clear
   stale credit and permission records, review the new records and update
   the Credits screen. Test image crops, audio windows and the Mac icon.
3. Run `node media.cjs`. A nonzero exit means records are incomplete or
   files have changed. The check only verifies recorded data; a human must
   review the evidence and final credits. Private builds permit missing
   credits or permissions, but not changed bytes or unlisted media tokens.
4. Run the [packaging checks](README.md#private-desktop-previews). Do not
   publish private preview archives or treat a successful build as approval.
