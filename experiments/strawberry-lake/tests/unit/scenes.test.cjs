const test = require("node:test");
const assert = require("node:assert/strict");
const Scenes = require("../../scenes.js");

function frame(stage, time, phase = "intro", reduced = false) {
  const sheet = { naturalWidth: 1600, naturalHeight: 2250, width: 320, height: 450 };
  const result = { captions: [], dust: [], stitches: [], loops: [] };
  let depth = 0;
  const g = {
    save() { depth++; },
    restore() { assert.ok(depth-- > 0); },
    drawImage(image, ...args) {
      assert.equal(image, sheet);
      result.crop ??= args;
    },
    transform(...args) { result.window = args; },
    arc(...args) { result.dust.push(args); },
    moveTo() {}, lineTo(x) { this.end = x; },
    bezierCurveTo(...args) { result.loops.push(args); },
    stroke() { if (this.strokeStyle === "#fa4157") result.stitches.push(this.end); },
    fillText(text) { result.captions.push(text); },
    createLinearGradient() { return { addColorStop() {} }; },
    ellipse() {}, clip() {}, rotate() {}, rect() {}, quadraticCurveTo() {}, setLineDash() {},
    fillRect() {}, beginPath() {}, fill() {}, translate() {}, scale() {}
  };
  Scenes.draw(g, sheet, stage, time, phase, reduced);
  assert.equal(depth, 0);
  return result;
}

test("ten fixed views stay inside their row-major photos", () => {
  const titles = ["Strawberry Lake", "Candy Waltz", "Macaron Tower", "Gummy Forest",
    "Chocolate River", "Ice Cream Mountain", "Caramel Volcano", "Cotton Candy Sky",
    "Chocolate Factory", "The Sugar King"];
  const lines = new Set();
  titles.forEach((title, i) => {
    const left = i % 2 * 800;
    const top = Math.floor(i / 2) * 450;
    for (const t of [0, 1, 4, 100]) {
      const { crop, captions } = frame(i + 1, t);
      const [x, y, w, h, ...dest] = crop;
      assert.ok(x >= left && x + w <= left + 800);
      assert.ok(y >= top && y + h <= top + 450);
      assert.ok(w > 720 && Math.abs(w / h - 16 / 9) < 1e-10);
      assert.deepEqual(dest, [0, 0, 800, 450]);
      assert.equal(captions[0], title);
      assert.match(captions[1], /Taro/);
      lines.add(captions[1]);
    }
    const a = frame(i + 1, 0).crop;
    const b = frame(i + 1, 4).crop;
    assert.deepEqual(b, a);
    for (const t of [0, 1.2, 2.4, 6]) {
      assert.deepEqual(frame(i + 1, t, "return").crop, a);
    }
  });
  assert.equal(lines.size, 10);
});

test("light and dust drift, but reduced motion freezes the whole shot", () => {
  const a = frame(2, 0);
  const b = frame(2, 2);
  assert.notDeepEqual(a.window, b.window);
  assert.notDeepEqual(a.dust, b.dust);
  for (const phase of ["intro", "ending"]) {
    assert.deepEqual(frame(10, 0, phase, true), frame(10, 8, phase, true));
  }
});

test("one red stitch per stop with immediate completion in still mode", () => {
  for (let i = 1; i <= 10; i++) {
    assert.equal(frame(i, 0).stitches.length, i - 1);
    assert.equal(frame(i, 1).stitches.length, i);
    assert.equal(frame(i, .6).loops.length, 2);
    assert.equal(frame(i, 2).loops.length, 0);
    assert.equal(frame(i, 0, "intro", true).loops.length, 0);
    assert.deepEqual(frame(i, 0, "intro", true).stitches, frame(i, 2).stitches);
  }
});

test("ending holds the lower kitchen shot", () => {
  const start = frame(10, 0, "ending");
  const end = frame(10, 6, "ending");
  assert.deepEqual(end, frame(1, 6, "ending"));
  const [x, y, w, h] = end.crop;
  assert.ok(x >= 0 && x + w <= 1600 && y >= 1125 && y + h <= 2250);
  assert.deepEqual(end.crop, start.crop);
  assert.match(end.captions[1], /red thread tugs Taro home/);
});
