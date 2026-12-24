# Sugar Fighting: Sugar Journey

Taro follows a loose red thread from a kitchen into ten pixel-art stages.
Dodge the candy rain, charge a shot and connect a whole cluster.

## Play the private preview

Open `Sugar-Journey.html` in Chrome or Edge with a keyboard. No network
connection or installation is required. From a source checkout, use Node.js
22 or newer to build the file from the repository root:

```sh
node experiments/strawberry-lake/build.cjs Sugar-Journey.html
```

Use Left and Right to move, hold Space to shoot, press X at full charge
and Esc to pause. Start with **Practice** for an untimed Chain drill.
Before moving the file, use **Settings > Back up** to keep your progress.
Share feedback using **Settings > Playtest report**, not your save code.

- [Player guide](experiments/strawberry-lake/PLAYER.md): stages, practice and saves.
- [Development guide](experiments/strawberry-lake/README.md): testing and packaging.
- [Milestone review](docs/playtest-review.md): evidence and the next playtest.
- [Development log](docs/dev-log.md): decisions and checkpoints.

This is not a public release. See the [media inventory](experiments/strawberry-lake/ASSETS.md)
before distribution.

## Original Python project

The Pygame prototype and [preserved snapshot](legacy/SugarFighting_prototype.py)
are separate from the browser rebuild. These screenshots show the original
game with Ingrid's hand-drawn characters.

<img src = "image/SugarFighting_cover.png" width="450" >


<img src = "image/demoB.gif" width="450" >


In the prototype, Deer Taro shoots falling sweets with green vegetables.

![](image/Sugar%20Fighting3.png)
