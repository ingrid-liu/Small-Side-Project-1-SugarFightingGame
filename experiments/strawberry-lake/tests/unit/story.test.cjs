const test=require('node:test')
const assert=require('node:assert/strict')
const {outcome}=require('../../story.js')

test('a lake clear needs a defeated boss and a living player',()=>{
 const run={t:59,life:1,boss:{hp:1}}
 assert.equal(outcome(1,run),null)
 run.t=60
 assert.equal(outcome(1,run),'lost')
 run.boss.hp=0
 assert.equal(outcome(1,run),'won')
 run.life=0
 assert.equal(outcome(1,run),'lost')
})

test('Candy Waltz remains a survival stage',()=>{
 assert.equal(outcome(2,{life:1,t:59}),null)
 assert.equal(outcome(2,{life:1,t:60}),'won')
 assert.equal(outcome(2,{life:0,t:60}),'lost')
})

test('all later boss stages require a knockout; other stops require survival',()=>{
 for(const stage of [3,5,7,10]){
  assert.equal(outcome(stage,{life:1,t:59.99}),null)
  assert.equal(outcome(stage,{life:1,t:60,boss:{hp:1}}),'lost')
  assert.equal(outcome(stage,{life:1,t:60,boss:{hp:0}}),'won')
  assert.equal(outcome(stage,{life:0,t:60,boss:{hp:0}}),'lost')
 }
 for(const stage of [4,6,8,9])assert.equal(outcome(stage,{life:1,t:60}),'won')
})
