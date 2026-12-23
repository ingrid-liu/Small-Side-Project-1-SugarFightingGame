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

test('Macaron Tower rewards survival only when still alive at the deadline',()=>{
 assert.equal(outcome(3,{life:1,t:59.99}),null)
 assert.equal(outcome(3,{life:1,t:60}),'won')
 assert.equal(outcome(3,{life:0,t:60}),'lost')
})
