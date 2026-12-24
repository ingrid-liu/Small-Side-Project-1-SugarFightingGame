const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

// Fix the rolls and simulate directional inputs at 15 Hz. Never change HP or the clock.
test('two complete attack styles can earn all thirty stars on the same save',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 for(const deliberate of [false,true]){
 const runs=await p.evaluate(deliberate=>{
 const result=[]
 Gear.offer=((offer)=>ids=>offer(ids,()=>0,stage))(Gear.offer)
 toggle(1)
 for(let n=1;n<=10;n++){
 if(n>1){toggle();Route.skip(route);toggle();toggle()}
 for(let i=0;i<7300&&['draft','play'].includes(state);i++){
 if(state==='draft'){
 const buttons=[...get('choices').children]
 const pick=['Fiber Shield','Double Greens','Protein Shake','Berry Heart','Juicer','Candy Magnet','Dinner Dash'].map(name=>buttons.find(b=>b.textContent.includes(name))).find(Boolean)
 ;(pick||buttons[0]).click()
 }
 if(deliberate&&s.power===100&&s.best<3&&!s.boss){
  releaseFire('key')
  const group=m=>s.sweets.filter(o=>o.y>0&&Math.hypot(o.x-m.x,o.y-m.y)<145).length>=3
  if(s.sweets.some(m=>m.y>85&&m.y<260&&Math.abs(m.x-s.x)<34&&group(m)))special()
 }else{
  if(!triggers.size)pressFire('key')
  if(s.power===100)special()
 }
 if(i%8===0){
 const target=s.boss?s.boss.x+34:400
 const threats=s.sweets.filter(m=>!m.passed&&m.y>180&&m.y<332)
 let best=Infinity,aim=s.x
 for(let x=65;x<=735;x+=10){
 const cost=Math.abs(x-target)+Math.abs(x-s.x)*.4+threats.reduce((v,m)=>v+(Math.abs(x-m.x)<55?600:0),0)
 if(cost<best){best=cost;aim=x}
 }
 held.clear()
 if(Math.abs(aim-s.x)>Gear.speed(s.ids,s.rush)/30)held.add(aim>s.x?'right':'left')
 }
 advance(1/120)
 }
 result.push([stage,state,s.t.toFixed(1),s.life,s.ids.at(-1),s.boss?.hp])
 if(state!=='won')break
 }
 return result
},deliberate)
 assert.equal(runs.length,10,JSON.stringify(runs))
 for(const [stage,state] of runs)assert.equal(state,'won','Stage '+stage)
 assert.ok(await p.evaluate(()=>completed))
 await p.reload()
 await p.waitForSelector('#room:enabled')
 }
 assert.equal(await p.evaluate(()=>Mastery.total(clearedStages(),mastery)),30)
 await p.click('#map')
 const bounds=await p.locator('main canvas').boundingBox()
 await p.mouse.click(bounds.x+84*bounds.width/800,bounds.y+391*bounds.height/450)
 assert.equal(await p.evaluate(()=>stop),1)
})
