'use strict'
const RushRules = (() => {
 const gear = typeof module !== 'undefined' ? require('./gear.js') : Gear
 const stages = [1, 3, 5, 7, 10]

 function create() {
  return {index:0, ids:[], seconds:0, score:0}
 }

 function stage(run) {
  return stages[run.index]
 }

 function record(run, seconds, score) {
  run.seconds += seconds
  run.score += score
 }

 function final(run) {
  return run.index === stages.length - 1
 }

 function offer(run, rng) {
  return final(run) ? [] : gear.offer(run.ids, rng, stages[run.index + 1])
 }

 function pick(run, id) {
  if (final(run) || run.ids.includes(id) || id === 'mochi') return false
  if (!gear.cards.some(card => card.id === id) || gear.unlockStage(id) > stages[run.index + 1]) return false
  run.ids.push(id)
  run.index++
  return true
 }

 return {create, stage, record, final, offer, pick}
})()
if (typeof module !== 'undefined' && module.exports) module.exports = RushRules
