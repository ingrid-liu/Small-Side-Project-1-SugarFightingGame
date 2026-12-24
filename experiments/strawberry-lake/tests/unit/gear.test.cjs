const test = require('node:test')
const assert = require('node:assert/strict')
const Gear = require('../../gear.js')

test('each tier has its expected cards with English labels', () => {
 const tiers = {Common:['dash','shield'], Silver:['pierce','rush','shake'],
  Gold:['double','revive'], Purple:['freeze','mochi','storm']}
 assert.equal(Gear.cards.length, 10)
 for (const [tier, ids] of Object.entries(tiers)) {
  const cards = Gear.cards.filter(card => card.rarity === tier)
  assert.deepEqual(cards.map(card => card.id).sort(), ids)
  for (const card of cards) {
   assert.match(card.name, /[a-z]/i)
   assert.match(card.effect, /[a-z]/i)
  }
 }
})

test('Mochi is draftable only before joining for free',()=>{
 assert.equal(Gear.offer([],()=>.999,1)[0].id,'mochi')
 for(const stage of [2,3])assert.ok(!Gear.offer([],()=>.999,stage).some(c=>c.id==='mochi'))
})

test('first draw uses 60/25/12/3 tier weights', () => {
 const counts = {}
 for (let i = 0; i < 100; i++) {
  const [card] = Gear.offer([], () => (i + .5) / 100)
  counts[card.rarity] = (counts[card.rarity] || 0) + 1
 }
 assert.deepEqual(counts, {Common:60, Silver:25, Gold:12, Purple:3})
})

test('repeated rolls yield distinct unowned cards and skip exhausted tiers', () => {
 const owned = Object.freeze(['dash','shield','rush'])
 const picks = Gear.offer(owned, () => 0)
 assert.deepEqual(picks.map(card => card.id), ['shake','pierce','revive'])
 assert.ok(picks.every(card => Gear.cards.includes(card)))
})

test('only one Purple when two non-Purple cards remain', () => {
 const picks = Gear.offer(['dash','shield','rush','shake','pierce'], () => .999)
 assert.deepEqual(picks.map(card => card.rarity), ['Purple','Gold','Gold'])
 assert.equal(new Set(picks).size, 3)
})

test('relax the Purple cap to fill an offer, then stop at exhaustion', () => {
 const all = Gear.cards.map(card => card.id)
 for (const remaining of [['storm','freeze','dash'], ['storm','freeze'], ['freeze'], []]) {
  const owned = all.filter(id => !remaining.includes(id))
  const picks = Gear.offer(owned, () => .999)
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
