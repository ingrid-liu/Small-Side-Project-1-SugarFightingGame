'use strict'
const Gear = (() => {
 const weights = {Common:60, Silver:25, Gold:12, Purple:3}
 const catalog=typeof module!=='undefined'?require('./locales/en.json'):English
 const cards=[
  {id:'dash',rarity:'Common'},
  {id:'shield',rarity:'Common'},
  {id:'rush',rarity:'Silver'},
  {id:'shake',rarity:'Silver'},
  {id:'pierce',rarity:'Silver'},
  {id:'revive',rarity:'Gold'},
  {id:'double',rarity:'Gold'},
  {id:'storm',rarity:'Purple'},
  {id:'freeze',rarity:'Purple'},
  {id:'mochi',rarity:'Purple'},
  {id:'magnet',rarity:'Common'},
  {id:'battery',rarity:'Silver'},
  {id:'heart',rarity:'Gold'},
  {id:'pulse',rarity:'Silver'},
  {id:'parry',rarity:'Gold'},
  {id:'vine',rarity:'Silver'},
  {id:'mint',rarity:'Gold'},
  {id:'stitch',rarity:'Purple'}
 ].map(card=>{
  const {name,effect,note}=catalog.gear?.[card.id]||{}
  return {...card,name,effect,note}
 })

 const unlocks = {dash:1, shield:1, rush:1, shake:1, mochi:1, pierce:2, magnet:2,
  revive:3, battery:3, double:4, heart:4, freeze:5, pulse:5, storm:6, parry:7, vine:8,
  mint:9, stitch:10}
 function unlockStage(id) {
  return unlocks[id]
 }

 function offer(ownedIds, rng = Math.random, stage = 1) {
  const pool = cards.filter(({id}) => !ownedIds.includes(id) && stage >= unlockStage(id)
   && (stage === 1 || id !== 'mochi'))
  const picks = []
  while (picks.length < 3 && pool.length) {
   const excluded=picks.some(c=>c.id==='shield')?'revive':picks.some(c=>c.id==='revive')?'shield':null
   const eligible=pool.length>3-picks.length?pool.filter(c=>c.id!==excluded):pool
   let tiers = Object.keys(weights).filter(tier => eligible.some(card => card.rarity === tier))
   // Allow a second Purple only when no other tier remains.
   if (tiers.length > 1 && picks.some(card => card.rarity === 'Purple')) {
    tiers = tiers.filter(tier => tier !== 'Purple')
   }
   let roll = rng() * tiers.reduce((sum, tier) => sum + weights[tier], 0)
   const rarity = tiers.find(tier => (roll -= weights[tier]) < 0)
   const options = eligible.filter(card => card.rarity === rarity)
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

 function protection(run){
  const ready=id=>run.ids.includes(id)&&!run.used.includes(id)
  if(ready('shield'))return 'shield'
  if(run.life===1&&ready('revive'))return 'revive'
 }

 function reach(ids){
  return ids.includes('vine')?203:145
 }
 return {cards, unlockStage, offer, speed, cooldown, volley, frozen, reach, protection}
})()
if (typeof module !== 'undefined' && module.exports) module.exports = Gear
