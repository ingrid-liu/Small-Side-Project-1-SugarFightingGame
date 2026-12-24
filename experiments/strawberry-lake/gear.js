'use strict'
const Gear = (() => {
 const weights = {Common:60, Silver:25, Gold:12, Purple:3}
 const cards = [
  {id:'dash', name:'Dinner Dash', rarity:'Common', effect:'+30% speed'},
  {id:'shield', name:'Fiber Shield', rarity:'Common', effect:'Block 1 hit per stage'},
  {id:'rush', name:'Espresso Rush', rarity:'Silver', effect:'Chain: 5s speed + fire boost'},
  {id:'shake', name:'Protein Shake', rarity:'Silver', effect:'+30% fire rate'},
  {id:'pierce', name:'Juicer', rarity:'Silver', effect:'Hit 2 targets per shot'},
  {id:'revive', name:'Second Chance', rarity:'Gold', effect:'Survive 1 fatal hit per stage'},
  {id:'double', name:'Double Greens', rarity:'Gold', effect:'Twin shots'},
  {id:'storm', name:'Veggie Storm', rarity:'Purple', effect:'Five-way shots'},
  {id:'freeze', name:'Deep Freeze', rarity:'Purple', effect:'Freeze foes 2s every 10s'},
  {id:'mochi', name:'Puppy Patrol', rarity:'Purple', effect:'Mochi assists your shots'},
  {id:'magnet', name:'Candy Magnet', rarity:'Common', effect:'+30 graze width'},
  {id:'battery', name:'Leaf Battery', rarity:'Silver', effect:'Full charge now and at stage start'},
  {id:'heart', name:'Berry Heart', rarity:'Gold', effect:'+1 heart now and at stage start'},
  {id:'pulse', name:'Leaf Pulse', rarity:'Silver', effect:'+1 chain target'},
  {id:'parry', name:'Berry Parry', rarity:'Gold', effect:'Graze: next X scores 2x or hits boss for 6'},
  {id:'vine', name:'Vine Link', rarity:'Silver', effect:'+40% chain reach'}
 ]

 const unlocks = {dash:1, shield:1, rush:1, shake:1, mochi:1, pierce:2, magnet:2,
  revive:3, battery:3, double:4, heart:4, freeze:5, pulse:5, storm:6, parry:7, vine:8}
 function unlockStage(id) {
  return unlocks[id]
 }

 function offer(ownedIds, rng = Math.random, stage = 1) {
  const pool = cards.filter(({id}) => !ownedIds.includes(id) && stage >= unlockStage(id)
   && (stage === 1 || id !== 'mochi'))
  const picks = []
  while (picks.length < 3 && pool.length) {
   let tiers = Object.keys(weights).filter(tier => pool.some(card => card.rarity === tier))
   // Allow a second Purple only when no other tier remains.
   if (tiers.length > 1 && picks.some(card => card.rarity === 'Purple')) {
    tiers = tiers.filter(tier => tier !== 'Purple')
   }
   let roll = rng() * tiers.reduce((sum, tier) => sum + weights[tier], 0)
   const rarity = tiers.find(tier => (roll -= weights[tier]) < 0)
   const options = pool.filter(card => card.rarity === rarity)
   const pick = options[Math.floor(rng() * options.length)]
   picks.push(pick)
   pool.splice(pool.indexOf(pick), 1)
  }
  return picks
 }

 function speed(ids, rushSeconds) {
  const dash = ids.includes('dash') ? 30 : 0
  const rush = ids.includes('rush') && rushSeconds > 0 ? 80 : 0
  return 335 * (100 + dash + rush) / 100
 }

 function cooldown(ids, rushSeconds = 0) {
  const shake = ids.includes('shake') ? .3 : 0
  const rush = ids.includes('rush') && rushSeconds > 0 ? .5 : 0
  return .32 / (1 + shake + rush)
 }

 function volley(ids) {
  const fan = ids.includes('storm') ? [-160, -80, 0, 80, 160] : [0]
  return ids.includes('double') ? fan.flatMap(v => [v - 26, v + 26]) : fan
 }

 function frozen(ids, elapsedSeconds) {
  return ids.includes('freeze') && elapsedSeconds >= 10 && elapsedSeconds % 10 < 2
 }

 function reach(ids){
  return ids.includes('vine')?203:145
 }
 return {cards, unlockStage, offer, speed, cooldown, volley, frozen, reach}
})()
if (typeof module !== 'undefined' && module.exports) module.exports = Gear
