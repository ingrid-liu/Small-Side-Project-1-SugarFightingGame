const Scenes = (() => {
  // Title, tasting note, horizontal and vertical camera travel, window side.
  const stops = [
    ["Strawberry Lake", "Taro reaches for a berry. A single red thread slips loose.", 1, .3, 1],
    ["Candy Waltz", "Taro follows the thread to a study. The rain taps out a waltz.", -.9, .5, -1],
    ["Macaron Tower", "Three tiers up, Taro spots a red knot in the queen's crown.", .35, -1, 1],
    ["Gummy Forest", "One tug, and Taro unravels a path through the gummy trees.", -.8, -.6, 1],
    ["Chocolate River", "The trail runs dry. Taro fishes a red loop out of the chocolate.", .95, .7, -1],
    ["Ice Cream Mountain", "Taro hooks the loop to a spoon. A sled with reins!", -.25, 1, -1],
    ["Caramel Volcano", "Taro lands in warm caramel. Something underneath pulls back.", .65, -.8, 1],
    ["Cotton Candy Sky", "Taro holds tight as the thread lifts her past the Ferris wheel.", -.55, -1, -1],
    ["Chocolate Factory", "Taro smells strawberries. Someone is winding up her thread!", 1, -.2, 1],
    ["The Sugar King", "The king grips the other end. Taro plants both boots and pulls.", -.7, .2, -1]
  ];

  const returns = {
    2: "The rain falls quiet. A tower of macarons wobbles on the shelf.",
    3: "The knot comes loose. A tiny green bear runs off with the thread!",
    4: "The bear dives into a jar. A red loop drifts down a chocolate river.",
    5: "The loop slips over a spoon. Its handle points to a snowy peak.",
    6: "The spoon skids to a stop. Warm caramel bubbles under Taro's boots.",
    7: "Pop! A puff of pink sugar catches the thread and lifts Taro up.",
    8: "From the Ferris wheel, Taro spots a spool turning in a factory.",
    9: "The spool is empty. The last inch of thread leads to a golden crown."
  };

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

  function pullThread(g, count, progress) {
    if (progress >= 1) return;
    const end = (count - 1) * 36 + 12;
    const tip = end - 24 * (1 - progress);
    const y = 2 - 4 * progress;
    const loose = 1 - progress;
    g.save();
    g.translate(tip, y);
    g.scale(loose, loose);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(17, -35, 59, -9, 32, -8);
    g.bezierCurveTo(15, -8, 41, -33, 78, -15);
    for (const [color, width] of [["#55172a", 5], ["#ef355b", 3], ["#ffb5a8", 1]]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    }
    g.restore();
    g.fillStyle = "#fff5c4";
    g.fillRect(tip - 1, y - 5, 2, 10);
    g.fillRect(tip - 4, y - 1, 8, 2);
  }

  function stitches(g, count, progress) {
    const x = 400 - (stops.length - 1) * 18;
    g.save();
    g.translate(x, 348);
    g.lineCap = "round";
    for (let i = 0; i < stops.length; i++) {
      const length = i < count - 1 ? 1 : i === count - 1 ? progress : 0;
      for (const [part, color, width] of [[1, "#39172c", 8], [1, "#fff4df88", 4],
        [length, "#fa4157", 5], [length, "#ffaf99", 1.5]]) {
        if (!part) continue;
        g.beginPath();
        g.moveTo(i * 36 - 12, 2);
        g.lineTo(i * 36 - 12 + 24 * part, 2 - 4 * part);
        g.lineWidth = width;
        g.strokeStyle = color;
        g.stroke();
      }
    }
    pullThread(g, count, progress);
    g.restore();
  }

  function draw(g, sheet, stage, time, phase, reduceMotion) {
    const ending = phase === "ending";
    const returning = ending || phase === "return";
    const index = ending ? 0 : stage - 1;
    const [title, line, dx, dy, side] = stops[index];
    const t = reduceMotion ? 0 : Math.max(0, time);
    const progress = 1 - Math.exp(-t / 3);
    const zoom = 1.04 + .065 * (returning ? 1 - progress : progress);
    // The return shot is the bottom half of the original kitchen diptych.
    const w = (sheet.naturalWidth || sheet.width) / (ending ? 1 : 2);
    const h = (sheet.naturalHeight || sheet.height) / (ending ? 2 : 5);
    // Crop within the selected cell, including at the extremes of the pan.
    const spareX = w - w / zoom;
    const spareY = h - h / zoom;
    const pan = (progress - .5) * .76 * (returning ? -1 : 1);
    g.save();
    g.imageSmoothingEnabled = true;
    g.drawImage(sheet, index % 2 * w + spareX * (.5 + dx * pan),
      (ending ? 1 : Math.floor(index / 2)) * h + spareY * (.5 + dy * pan),
      w / zoom, h / zoom, 0, 0, 800, 450);
    windowLight(g, t, side);

    const shade = g.createLinearGradient(0, 303, 0, 450);
    shade.addColorStop(0, "rgba(22,10,19,0)");
    shade.addColorStop(.56, "rgba(22,10,19,.76)");
    shade.addColorStop(1, "rgba(22,10,19,.93)");
    g.fillStyle = shade;
    g.fillRect(0, 303, 800, 147);
    const elapsed = returning ? Math.max(0, t - 1.2) : t;
    stitches(g, ending ? stops.length : stage, reduceMotion ? 1 : Math.min(1, elapsed / 1.6));
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.fillStyle = "#ffe5ad";
    g.font = "bold 32px Georgia, serif";
    g.fillText(ending ? "Home Again" : title, 400, 389, 750);
    g.fillStyle = "#fff";
    g.font = "20px sans-serif";
    g.fillText(ending ? "One last stitch. Taro is home, and the berry is still cold." : returning ? returns[stage] : line,
      400, 423, 750);
    g.restore();
  }

  return { draw };
})();

if (typeof module !== "undefined" && module.exports) module.exports = Scenes;
