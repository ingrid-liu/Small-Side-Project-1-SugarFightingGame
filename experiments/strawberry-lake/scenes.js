const Scenes = (() => {
  // Title, tasting note, horizontal and vertical camera travel, window side.
  const stops = [
    ["Strawberry Lake", "Taro touches the berry. The whole kitchen breaks into pixels!", 1, .3, 1],
    ["Candy Waltz", "Rain taps the study window. Taro crunches a cookie in time.", -.9, .5, -1],
    ["Macaron Tower", "At the French bakery, Taro climbs three tiers for a taste of rose.", .35, -1, 1],
    ["Gummy Forest", "In the sweet shop, one sour gummy makes Taro's ears curl.", -.8, -.6, 1],
    ["Chocolate River", "Taro dips a crumb in the fountain and reels in a chocolate ribbon.", .95, .7, -1],
    ["Ice Cream Mountain", "A spoon makes a fine sled until Taro tastes the sundae.", -.25, 1, -1],
    ["Caramel Volcano", "Taro pokes the pudding. The table starts to rumble.", .65, -.8, 1],
    ["Cotton Candy Sky", "Taro grabs a pink cloud. Up she goes, past the Ferris wheel!", -.55, -1, -1],
    ["Chocolate Factory", "A square slips off the line. Taro tastes a hint of strawberry.", 1, -.2, 1],
    ["The Sugar King", "Only the king stands between Taro and the way home.", -.7, .2, -1]
  ];

  function windowLight(g, t, side) {
    g.save();
    if (side < 0) {
      g.translate(800, 0);
      g.scale(-1, 1);
    }
    // Work in slanted window coordinates so dust stays inside the two panes.
    g.transform(1, 0, .48, 1, 25 + 7 * Math.sin(t * .37), 0);
    g.globalCompositeOperation = "screen";
    for (const x of [0, 168]) {
      const light = g.createLinearGradient(x, 0, x + 158, 0);
      light.addColorStop(0, "rgba(255,231,186,0)");
      light.addColorStop(.42, "rgba(255,239,204,.13)");
      light.addColorStop(1, "rgba(255,231,186,0)");
      g.globalAlpha = .8 + .12 * Math.sin(t * .65 + x);
      g.fillStyle = light;
      g.fillRect(x, 0, 158, 450);
      g.fillStyle = "#fff7db";
      for (let i = 0; i < 17; i++) {
        const seed = i * 47 + x;
        const y = (seed * 13 + t * (4 + i % 5)) % 450;
        g.globalAlpha = Math.sin(Math.PI * y / 450) * (.34 + .19 * Math.sin(seed + t));
        g.beginPath();
        g.arc(x + 24 + seed % 104 + 9 * Math.sin(seed + t * .55), y,
          .55 + .28 * (i % 4), 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  }

  function draw(g, sheet, stage, time, phase, reduceMotion) {
    const ending = phase === "ending";
    const index = ending ? 0 : stage - 1;
    const [title, line, dx, dy, side] = stops[index];
    const t = reduceMotion ? 0 : Math.max(0, time);
    const progress = 1 - Math.exp(-t / 3);
    const zoom = 1.04 + .065 * (ending ? 1 - progress : progress);
    const w = (sheet.naturalWidth || sheet.width) / 2;
    const h = (sheet.naturalHeight || sheet.height) / 5;
    // Crop within the selected cell, including at the extremes of the pan.
    const spareX = w - w / zoom;
    const spareY = h - h / zoom;
    const pan = (progress - .5) * .76 * (ending ? -1 : 1);
    g.save();
    g.imageSmoothingEnabled = true;
    g.drawImage(sheet, index % 2 * w + spareX * (.5 + dx * pan),
      Math.floor(index / 2) * h + spareY * (.5 + dy * pan),
      w / zoom, h / zoom, 0, 0, 800, 450);
    windowLight(g, t, side);

    const shade = g.createLinearGradient(0, 303, 0, 450);
    shade.addColorStop(0, "rgba(22,10,19,0)");
    shade.addColorStop(.56, "rgba(22,10,19,.76)");
    shade.addColorStop(1, "rgba(22,10,19,.93)");
    g.fillStyle = shade;
    g.fillRect(0, 303, 800, 147);
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.fillStyle = "#ffe5ad";
    g.font = "bold 32px Georgia, serif";
    g.fillText(ending ? "A Feast for Friends" : title, 400, 389, 750);
    g.fillStyle = "#fff";
    g.font = "20px sans-serif";
    g.fillText(ending ? "Ten tastes, one favorite! Taro shares strawberry cake with everyone." : line,
      400, 423, 750);
    g.restore();
  }

  return { draw };
})();

if (typeof module !== "undefined" && module.exports) module.exports = Scenes;
