'use strict'
const Gear = (() => {
 const weights = {Common:60, Silver:25, Gold:12, Purple:3}
 const cards = [
  {id:'dash', name:'Dash', rarity:'Common', effect:'+50% move speed'},
  {id:'shield', name:'Shield', rarity:'Common', effect:'Block one hit'},
  {id:'rush', name:'Rush', rarity:'Silver', effect:'Chains grant +50% speed for 3s'},
  {id:'shake', name:'Shake', rarity:'Silver', effect:'+30% fire rate'},
  {id:'revive', name:'Revive', rarity:'Gold', effect:'Get one second chance'},
  {id:'double', name:'Double', rarity:'Gold', effect:'Fire twin shots'},
  {id:'storm', name:'Storm', rarity:'Purple', effect:'Fire a five-way fan'},
  {id:'freeze', name:'Freeze', rarity:'Purple', effect:'Freeze for 2s every 10s'}
 ]

 function offer(ownedIds, rng = Math.random) {
  const pool = cards.filter(card => !ownedIds.includes(card.id))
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
  const dash = ids.includes('dash') ? .5 : 0
  const rush = ids.includes('rush') && rushSeconds > 0 ? .5 : 0
  return 335 * (1 + dash + rush)
 }

 function cooldown(ids) {
  return ids.includes('shake') ? .73 / 1.3 : .73
 }

 function volley(ids) {
  const fan = ids.includes('storm') ? [-160, -80, 0, 80, 160] : [0]
  return ids.includes('double') ? fan.flatMap(v => [v - 26, v + 26]) : fan
 }

 function frozen(ids, elapsedSeconds) {
  return ids.includes('freeze') && elapsedSeconds >= 10 && elapsedSeconds % 10 < 2
 }

 return {cards, offer, speed, cooldown, volley, frozen}
})()
if (typeof module !== 'undefined' && module.exports) module.exports = Gear
