const test = require('node:test')
const assert = require('node:assert/strict')
const Gear = require('../../gear.js')
const RushRules = require('../../rush.js')

test('record adds only time and score, independently for each run', () => {
 const run = RushRules.create()
 const other = RushRules.create()
 RushRules.record(run, 1.5, 20)
 assert.equal(RushRules.pick(run, 'dash'), true)
 RushRules.record(run, 2.25, 30)
 assert.deepEqual(run, {index:1, ids:['dash'], seconds:3.75, score:50})
 assert.deepEqual(other, {index:0, ids:[], seconds:0, score:0})
})

test('offers use the next stage and stop at the final boss', () => {
 const run = RushRules.create()
 assert.equal(RushRules.stage(run), 1)
 for (const next of [3, 5, 7, 10]) {
  assert.equal(RushRules.final(run), false)
  for (const roll of [0, .999]) {
   const rng = () => roll
   const expected = Gear.offer(run.ids, rng, next)
   const cards = RushRules.offer(run, rng)
   assert.deepEqual(cards, expected)
   assert.equal(new Set(cards.map(card => card.id)).size, 3)
   assert.ok(cards.every(card => Gear.cards.includes(card) && !run.ids.includes(card.id)))
  }
  const [card] = RushRules.offer(run, () => 0)
  assert.equal(RushRules.pick(run, card.id), true)
  assert.equal(RushRules.stage(run), next)
 }
 assert.equal(RushRules.final(run), true)
 assert.deepEqual(RushRules.offer(run), [])
 assert.equal(RushRules.pick(run, 'stitch'), false)
 assert.equal(run.index, 4)
 assert.equal(run.ids.length, 4)
})

test('invalid picks leave the run unchanged and newly unlocked cards advance it', () => {
 const run = RushRules.create()
 const ids = []
 for (const id of ['revive', 'freeze', 'parry', 'stitch']) {
  for (const invalid of ['unknown', 'mochi', 'revive', 'freeze', 'parry', 'stitch']) {
   if (invalid === id) continue
   assert.equal(RushRules.pick(run, invalid), false)
   assert.deepEqual(run, {index:ids.length, ids, seconds:0, score:0})
  }
  assert.equal(RushRules.pick(run, id), true)
  ids.push(id)
  assert.deepEqual(run.ids, ids)
 }
})
