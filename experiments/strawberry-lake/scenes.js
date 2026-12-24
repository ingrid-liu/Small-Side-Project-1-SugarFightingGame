const Scenes = (() => {
  const story = typeof module !== 'undefined' ? require('./locales/en.json') : English;
  // Window side, then eye pairs or a single smile in journey sheet pixels.
  const stops = [
    [1,[245,106,12,19],[284,102,8,17]],
    [-1,[773,124,22,15]],
    [1,[279,409,19,17]],
    [1,[745,425,15,26],[795,408,10,25]],
    [-1,[190,729,15,26],[241,712,11,24]],
    [-1,[678,757,12,22],[720,750,9,19]],
    [1,[171,1027,17,28],[226,1013,13,27]],
    [-1,[739,1021,21,18]],
    [1,[259,1293,21,19]],
    [-1,[684,1322,9,17],[714,1320,6,16]]
  ];
  // The homecoming photo uses its own 800 x 450 coordinate system.
  const home = [1,[293,185,24,26]];

  function expression(g, sheet, landmarks, time, offset, sx, sy) {
    const [, ...parts] = landmarks;
    const smile = parts.length === 1;
    const cycle = 3.8;
    const distance = Math.abs((time + cycle * 1.5 - 1.2) % cycle - cycle / 2);
    const duration = smile ? .32 : .14;
    if (distance >= duration) return;
    const pulse = .5 + .5 * Math.cos(Math.PI * distance / duration);
    const scale = 1 - pulse * (smile ? .36 : .87);
    for (const [x, y, width, height] of parts) {
      // Compress the stitches and stretch the adjacent felt into the gap.
      // Keep the boundary fixed so no replacement skin patch is visible.
      const half = height / 2;
      const radius = half + 3;
      const span = width / 2 + 2;
      g.save();
      g.translate(x, y);
      g.beginPath();
      g.ellipse(0, 0, span, radius, -.28, 0, Math.PI * 2);
      g.clip();
      function band(from, to, dest, end) {
        g.save();
        g.rotate(-.28);
        g.beginPath();
        g.rect(-span, dest, 2 * span, end - dest);
        g.clip();
        g.translate(0, dest);
        g.scale(1, (end - dest) / (to - from));
        g.translate(0, -from);
        g.rotate(.28);
        const r = radius + span;
        g.drawImage(sheet, (x - r) * sx, offset + (y - r) * sy, 2 * r * sx, 2 * r * sy,
          -r, -r, 2 * r, 2 * r);
        g.restore();
      }
      if (smile) band(-radius, -half, -radius, -half * scale);
      else {
        // Eyebrows touch the upper eyelids, so borrow felt from the nose side.
        const nose = x + (x === parts[0][0] ? 1 : -1) * (span + 4);
        for (let edge = 0; edge < 4; edge++) {
          g.beginPath();
          g.ellipse(0, 0, span - edge * .55, radius - edge, -.28, 0, Math.PI * 2);
          g.clip();
          g.globalAlpha = (edge + 1) / 4;
          g.drawImage(sheet, (nose - 3) * sx, offset + (y - 5) * sy, 6 * sx, 10 * sy,
            -span - 5, -radius, 2 * span + 10, 2 * radius);
        }
      }
      band(-half, half, -half * scale, half * scale);
      if (smile) band(half, radius, half * scale, radius);
      g.restore();
    }
  }

  // Trace each dessert inside its silhouette. The photograph underneath
  // remains stationary; never sample the window, plate or Taro's hands.
  const desserts = {
    3: [
      [4,506,531],[10,496,551],[19,489,572],[29,486,588],[43,487,601],
      [54,496,605],[61,519,603],[71,550,599],[82,579,591]
    ],
    7: [
      [205,489,602],[211,444,649],[220,425,668],[235,417,674],
      [280,403,688],[330,389,701],[363,380,711],[379,404,682]
    ]
  };
  function dessertLayer(g,sheet,stage,t,left,top,sx,sy) {
    const outline=desserts[stage];
    const beat=t%3.2;
    const sway=stage===3?3*Math.sin(t*3.6):10*Math.sin(beat*13)*Math.exp(-beat*2.1);
    g.save();
    g.beginPath();
    g.moveTo(outline[0][1],outline[0][0]);
    for(const [y,x] of outline)g.lineTo(x,y);
    for(let i=outline.length-1;i>=0;i--)g.lineTo(outline[i][2],outline[i][0]);
    g.clip();
    const base=outline[0][0],height=outline.at(-1)[0]-base;
    for(let i=1;i<outline.length;i++){
      const [a,l,r]=outline[i-1], [b,u,v]=outline[i];
      for(let y=a;y<b;y++){
        const f=(y+.5-a)/(b-a),x=l+(u-l)*f,end=r+(v-r)*f;
        const dx=sway*Math.sin(Math.PI*(y-base)/height);
        const edge=(end-x)*.24;
        const strip=(from,to,start,stop)=>g.drawImage(sheet,left+from*sx,top+y*sy,
          (to-from)*sx,sy,start,y,stop-start,1);
        strip(x,x+edge,x,x+edge+dx);
        strip(x+edge,end-edge,x+edge+dx,end-edge+dx);
        strip(end-edge,end,end-edge+dx,end);
      }
    }
    g.restore();
  }

  function props(g, sheet, stage, t, left, top, sx, sy) {
    if(desserts[stage])return dessertLayer(g,sheet,stage,t,left,top,sx,sy);
    function bend(y0, y1, row) {
      for (let y = y0; y < y1; y += 2) {
        const [x, end, dx, margin] = row((y - y0 + 1) / (y1 - y0));
        const l = x - margin, r = end + margin;
        function strip(a, b, from, to) {
          g.drawImage(sheet, left + a * sx, top + y * sy, (b - a) * sx, 2 * sy,
            from, y, to - from, 2);
        }
        strip(l, x, l, x + dx);
        strip(x, end, x + dx, end + dx);
        strip(end, r, end + dx, r);
      }
    }
    if (stage === 10) {
      bend(200, 258, p => [287, 318, -6 * tension(t) * Math.sin(Math.PI * p), 12]);
    } else if (stage === 8) {
      // Rotate the spoke field one spoke at a time. Crossfade two adjacent
      // positions so the foreground sugar and the fixed supports never turn.
      const phase = (t * .62) % 1;
      g.save();
      g.beginPath();
      g.moveTo(545, 0);
      for (const [x,y] of [[760,0],[760,180],[694,199],[650,135],[632,137],
        [596,194],[568,175],[567,130],[545,98]]) g.lineTo(x,y);
      g.clip();
      // Feather the inner rim without mixing any of the next photograph.
      for (const inset of [0,4,8,12]) {
        g.beginPath();
        g.ellipse(649, 128, 94-inset, 104-inset, .13, 0, 2 * Math.PI);
        g.clip();
        const opacity = inset===12 ? 1 : .18 + inset*.04;
        for (const shift of [0,1]) {
          g.save();
          g.translate(638,131);
          const blend = phase * phase * (3 - 2 * phase);
          g.globalAlpha = shift ? opacity*blend : opacity*(1-blend)/(1-opacity*blend);
          g.rotate((phase - shift) * Math.PI / 9);
          g.drawImage(sheet, left + 500*sx, top, 290*sx, 266*sy, -138,-131,290,266);
          g.restore();
        }
      }
      g.restore();
    } else if (stage === 2) {
      bend(164, 320, p => [611, 695, 8 * Math.sin(p * 10 + t * 3) * Math.sin(Math.PI * p), 18]);
    } else if (stage === 5) {
      bend(282, 422, p => [584, 598, 3 * Math.sin(p * 6 - t * 5) * Math.sin(Math.PI * p), 10]);
    }
  }

  function tension(t) {
    return (.5 - .5 * Math.cos(t * 2.1)) ** .65;
  }
  function crownThread(g, t, still) {
    const pull = still ? 1 : tension(t);
    const hand = still ? 0 : -6 * pull;
    const sag = 124 - 115 * pull;
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(207,255);
    g.quadraticCurveTo(247,265 - 25*pull,287+hand,230);
    g.moveTo(310+hand,218);
    g.quadraticCurveTo(423,172 + sag,590,88);
    g.quadraticCurveTo(604,75,588,72);
    g.quadraticCurveTo(580,73,590,88);
    for (const [color,width] of [['#400e2090',7],['#a01537',5],['#ee3650',3],['#ffb794',1]]) {
      if (width===1) g.setLineDash([3,5]);
      g.lineWidth=width;
      g.strokeStyle=color;
      g.stroke();
    }
    g.restore();
  }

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

  function draw(g, sheet, stage, time, phase, reduceMotion, photoOnly=false) {
    const ending = phase === "ending";
    const returning = ending || phase === "return";
    const index = ending ? 0 : stage - 1;
    const landmarks = ending ? home : stops[index];
    const chapter = story.stages[index + 1];
    const t = reduceMotion ? 0 : Math.max(0, time);
    // The return shot is the bottom half of the original kitchen diptych.
    const w = (sheet.naturalWidth || sheet.width) / (ending ? 1 : 2);
    const h = (sheet.naturalHeight || sheet.height) / (ending ? 2 : 5);
    // Keep a fixed inset to exclude neighboring photographs.
    const left = index % 2 * w + w * .01;
    const top = (ending ? 1 : Math.floor(index / 2)) * h + h * .01;
    g.save();
    g.imageSmoothingEnabled = true;
    g.drawImage(sheet, left, top, w * .98, h * .98, 0, 0, 800, 450);
    if (!reduceMotion) {
      if (!ending) props(g, sheet, stage, t, left, top, w * .98 / 800, h * .98 / 450);
      const sx = w / (ending ? 800 : 529), sy = h / (ending ? 450 : 297.4);
      g.save();
      g.scale(800 / (w * .98), 450 / (h * .98));
      g.translate(-left, (ending ? h : 0) - top);
      g.scale(sx, sy);
      expression(g, sheet, landmarks, returning ? t - 1.2 : t, ending ? h : 0, sx, sy);
      g.restore();
    }
    if (!ending && stage === 10) crownThread(g, t, reduceMotion);
    windowLight(g, desserts[stage] ? 0 : t, landmarks[0]);
    if (photoOnly) {
      g.restore();
      return;
    }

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
    g.fillText(ending ? story.ending.title : chapter.title, 400, 389, 750);
    g.fillStyle = "#fff";
    g.font = "20px sans-serif";
    g.fillText(ending ? story.ending.line : returning ? chapter.return : chapter.intro,
      400, 423, 750);
    g.restore();
  }

  return { draw };
})();

if (typeof module !== "undefined" && module.exports) module.exports = Scenes;
