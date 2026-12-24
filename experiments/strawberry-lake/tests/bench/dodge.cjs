const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('../browser/game-fixture.cjs').useGame()

for(const level of [8,9,10])for(const steer of [false,true]){
 test('Storm at '+level+(steer?' with sidesteps':' standing still'),async t=>{
  const result=await page().evaluate(({level,steer})=>{
   toggle(level)
   reset(level===10?['shake','pierce','battery','double','heart','storm','shield','revive','magnet','stitch']:
    ['dash','magnet','rush','shake','pierce','parry','storm'])
   s.picked=true
   pressFire('key')
   for(let i=0;i<7300&&state==='play';i++){
    if(steer&&i%8===0){
     held.clear()
     const target=s.hazard? s.hazard.centers[0]+(s.hazard.centers[0]>400?-80:80):458
     if(Math.abs(target-s.x)>Gear.speed(s.ids,s.rush)/30)held.add(target>s.x?'right':'left')
    }
    advance(1/120)
   }
   return {state,damage:s.damage,time:s.t,dist:s.dist}
  },{level,steer})
  t.diagnostic(JSON.stringify(result))
  assert.equal(result.state,steer?'won':'lost')
  assert.equal(result.dist>0,steer)
 })
}
