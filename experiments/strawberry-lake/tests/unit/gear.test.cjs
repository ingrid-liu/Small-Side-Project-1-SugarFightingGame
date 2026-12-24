const test = require('node:test')
const assert = require('node:assert/strict')
const Gear = require('../../gear.js')

test('each tier has its expected cards with English labels', () => {
 const tiers = {Common:['dash','magnet','shield'], Silver:['battery','pierce','pulse','rush','shake','vine'],
  Gold:['double','heart','mint','parry','revive'], Purple:['freeze','mochi','stitch','storm']}
 assert.equal(Gear.cards.length, 18)
 for (const [tier, ids] of Object.entries(tiers)) {
  const cards = Gear.cards.filter(card => card.rarity === tier)
  assert.deepEqual(cards.map(card => card.id).sort(), ids)
  for (const card of cards) {
   assert.match(card.name, /[a-z]/i)
   assert.match(card.effect, /[a-z]/i)
   assert.match(card.note, /[a-z]/i)
  }
 }
})

const gates = {dash:1, shield:1, rush:1, shake:1, mochi:1, magnet:2, pierce:2,
 battery:3, revive:3, double:4, heart:4, pulse:5, freeze:5, storm:6, parry:7, vine:8,
 mint:9, stitch:10}
const allIds = Object.keys(gates)

test('late-stage cards explain the healing limit and Berry Parry bonus', () => {
 const mint = Gear.cards.find(card => card.id === 'mint')
 const stitch = Gear.cards.find(card => card.id === 'stitch')
 assert.equal(mint.name, 'Mint Patch')
 assert.match(mint.effect, /3\+.*1 heart.*once per stage/i)
 assert.match(mint.note, /missing heart/i)
 assert.equal(stitch.name, 'Star Stitch')
 assert.match(stitch.effect, /chain.*\+2.*direct boss hits/i)
 assert.match(stitch.note, /Berry Parry/)
})

test('stage one is the default and Mochi leaves the pool after it', () => {
 assert.equal(Gear.offer([], () => .999)[0].id, 'mochi')
 for (const id of allIds) {
  assert.equal(Gear.unlockStage(id), gates[id])
  const others = allIds.filter(other => other !== id)
  const draw = stage => Gear.offer(others, () => 0, stage).map(card => card.id)
  assert.deepEqual(draw(), gates[id] === 1 ? [id] : [])
  for (let stage = 1; stage <= 10; stage++) {
   const eligible = stage >= gates[id] && (id !== 'mochi' || stage === 1)
   assert.deepEqual(draw(stage), eligible ? [id] : [], id + ' at stage ' + stage)
  }
 }
})

test('every inventory with one pick per prior stage gets three unique valid offers through stage 10', () => {
 for (let stage = 1; stage <= 10; stage++) {
  function check(owned, start) {
   const needed = stage - 1 - owned.length
   if (needed) {
    for (let i = start; i <= allIds.length - needed; i++) check([...owned, allIds[i]], i + 1)
    return
   }
   for (const roll of [0, .999]) {
    const ids = Gear.offer(owned, () => roll, stage).map(card => card.id)
    assert.equal(ids.length, 3)
    assert.equal(new Set(ids).size, 3)
    for (const id of ids) {
     assert.ok(!owned.includes(id) && gates[id] <= stage)
     if (stage > 1) assert.notEqual(id, 'mochi')
    }
   }
  }
  check([], 0)
 }
})

test('first draw uses 60/25/12/3 tier weights', () => {
 const counts = {}
 for (let i = 0; i < 100; i++) {
  const [card] = Gear.offer([], () => (i + .5) / 100, 6)
  counts[card.rarity] = (counts[card.rarity] || 0) + 1
 }
 assert.deepEqual(counts, {Common:60, Silver:25, Gold:12, Purple:3})
})

test('repeated rolls yield distinct unowned cards and skip exhausted tiers', () => {
 const owned = Object.freeze(['dash','shield','rush','magnet','battery','pulse'])
 const picks = Gear.offer(owned, () => 0, 7)
 assert.deepEqual(picks.map(card => card.id), ['shake','pierce','revive'])
 assert.ok(picks.every(card => Gear.cards.includes(card)))
})

test('only one Purple when two non-Purple cards remain', () => {
 const picks = Gear.offer(['dash','shield','rush','shake','pierce','magnet','battery','pulse'], () => .999, 9)
 assert.deepEqual(picks.map(card => card.rarity), ['Purple','Gold','Gold'])
 assert.equal(new Set(picks).size, 3)
})

test('relax the Purple cap to fill an offer, then stop at exhaustion', () => {
 const all = Gear.cards.map(card => card.id)
 for (const remaining of [['storm','freeze','dash'], ['storm','freeze'], ['freeze'], []]) {
  const owned = all.filter(id => !remaining.includes(id))
  const picks = Gear.offer(owned, () => .999, 10)
  assert.deepEqual(picks.map(card => card.id).sort(), remaining.slice().sort())
 }
})

test('Rush adds to Dash only while its timer is positive', () => {
 assert.equal(Gear.speed([], 3), 335)
 assert.equal(Gear.speed(['rush'], 0), 335)
 assert.equal(Gear.speed(['rush'], 3), 603)
 assert.equal(Gear.speed(['dash','rush'], 1), 703.5)
 assert.equal(Gear.speed(['dash','rush'], -1), 435.5)
})

test('Rush adds fire rate only during the active window',()=>{
 assert.equal(Gear.cooldown([],5),.32)
 assert.equal(Gear.cooldown(['rush'],0),.32)
 assert.equal(Gear.cooldown(['rush'],5),.32/1.5)
 assert.equal(Gear.cooldown(['rush','shake'],1),.32/1.8)
 assert.equal(Gear.cooldown(['rush','shake'],0),.32/1.3)
})

test('Shake increases shots per second by 30%', () => {
 assert.equal(Gear.cooldown([]), .32)
 assert.equal(Gear.cooldown(['shake']), .32 / 1.3)
})

test('Double splits every shot in the Storm fan', () => {
 assert.deepEqual(Gear.volley([]), [0])
 assert.deepEqual(Gear.volley(['double']), [-26,26])
 const fan = Gear.volley(['storm'])
 assert.deepEqual(fan, [-160,-80,0,80,160])
 assert.deepEqual(Gear.volley(['storm','double']), fan.flatMap(v => [v-26,v+26]))
})

test('Freeze lasts two seconds starting at each ten-second mark', () => {
 assert.equal(Gear.frozen([], 10), false)
 for (const t of [0, 9.99, 12, 19.99, 22]) assert.equal(Gear.frozen(['freeze'], t), false)
 for (const t of [10, 11.99, 20, 21.99]) assert.equal(Gear.frozen(['freeze'], t), true)
})
