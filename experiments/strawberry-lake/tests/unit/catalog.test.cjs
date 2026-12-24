const {test}=require('node:test')
const assert=require('node:assert/strict')
const english=require('../../locales/en.json')
const validate=require('../../locales/validate.cjs')
const {outcome}=require('../../story.js')

test('all chapter and gear keys are complete and gameplay identifiers are not localizable',()=>{
 validate(english)
 for(const edit of [
  c=>delete c.ui.start,
  c=>c.ui.leaveNote=' ',
  c=>c.ui.power='Chain {value}%',
  c=>c.ui.bossPractice='{title} {title}',
  c=>c.gear.shield.name='Shield {hp}',
  c=>c.ending.unused='Extra',
  c=>c.battle.unused='Extra',
  c=>delete c.stages[10],
  c=>c.stages[3].return=' ',
  c=>delete c.gear.vine,
  c=>c.gear.parry.rarity='Common',
  c=>delete c.gear.dash.note,
  c=>c.battle.health='{total} HP',
  c=>c.battle.arrived='{boss} arrived {wrong}',
  c=>c.battle.arrival='in {seconds}}'
 ]){
  const copy=structuredClone(english)
  edit(copy)
  assert.throws(()=>validate(copy))
 }
})

test('missing text cannot change a boss timeout into a survival victory',()=>{
 const name=english.stages[7].boss
 try{
  delete english.stages[7].boss
  assert.throws(()=>validate(english),/stages.7/)
  assert.equal(outcome(7,{life:3,t:60,boss:{hp:1}}),'lost')
 }finally{english.stages[7].boss=name}
})
