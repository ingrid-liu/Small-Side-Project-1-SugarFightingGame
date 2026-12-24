const test=require('node:test')
const assert=require('node:assert/strict')
const {outcome,objective,rainOnGlass}=require('../../story.js')

test('forecasts and five-second warnings follow the actual stage schedule',()=>{
 const {countdown,forecast,bossArrival}=require('../../story.js')
 for(let n=1;n<=10;n++){
  const time=bossArrival[n]
  if(!time){
   assert.ok(forecast(n).length>0)
   for(let t=0;t<=60;t++)assert.equal(countdown(n,t),0)
   continue
  }
  assert.equal(forecast(n),'Boss arrives in '+time+'s')
  assert.deepEqual([5.01,5,4.5,4,.01,0,-1].map(t=>countdown(n,time-t)),[0,5,5,4,1,0,0])
 }
})

test('rain stays clipped to the study window and moves independently of the camera',()=>{
 function render(t){
  const points=[]
  let clipped=false
  rainOnGlass({
   save(){},beginPath(){},restore(){clipped=false},
   rect(x,y,w,h){assert.ok(x>500&&y+h<210&&x+w<800)},
   clip(){clipped=true},stroke(){assert.ok(clipped)},
   moveTo(x,y){points.push([x,y])},lineTo(){}
  },t)
  assert.equal(clipped,false)
  return points
 }
 assert.notDeepEqual(render(0),render(.3))
})

test('pre-battle objectives distinguish knockouts from survival',()=>{
 for(let n=1;n<=10;n++){
  const survival=outcome(n,{t:60,life:1,boss:{hp:1}})==='won'
  if(survival)assert.equal(objective(n),'Survive 60 seconds')
  else assert.match(objective(n),/^Defeat [A-Z]/)
 }
})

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
