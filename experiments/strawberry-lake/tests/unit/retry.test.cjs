const test=require('node:test')
const assert=require('node:assert/strict')
const {retryTip}=require('../../story.js')
const lake=require('../../boss.js')
const foes=require('../../foes.js')

test('a finish tip requires both full charge and sufficient direct damage',()=>{
 for(const n of [1,3,5,7,10]){
  const encounter=n===1?lake:foes
  for(const parry of [true,false])for(const stitch of [true,false]){
   const boss=encounter.create(n)
   encounter.hit(boss,{x:boss.x,y:boss.y,chain:true,parry,stitch})
   boss.hp=boss.maxHp-boss.hp
   const run={life:1,boss,encounter,power:100,fired:true,parry,ids:stitch?['stitch']:[]}
   assert.equal(retryTip(n,run),'finish')
   boss.hp++
   assert.equal(retryTip(n,run),'direct')
   assert.equal(retryTip(n,{...run,power:99}),'lead')
   assert.equal(retryTip(n,{...run,life:0,fatal:'volley'}),'volley')
  }
 }
})
test('damage tips use the last obstacle and actions taken',()=>{
 const run={life:0,power:100,best:0,fired:true,dist:22}
 assert.equal(retryTip(10,{...run,boss:{hp:0},fatal:'volley'}),'trade')
 for(const [stage,changes,tip] of [[1,{fired:false},'fire'],[1,{dist:0},'move'],
  [4,{fatal:'double'},'shell'],[6,{fatal:'chocolate'},'chocolate'],[6,{},'ice'],
  [9,{},'shift'],[2,{},'chain'],[2,{best:3},'graze']]){
  assert.equal(retryTip(stage,{...run,...changes}),tip)
 }
})
