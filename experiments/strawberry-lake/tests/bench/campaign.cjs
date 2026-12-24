// Opt in with node --test tests/bench/campaign.cjs (same Playwright setup as browser tests).
const {test,after}=require('node:test')
const assert=require('node:assert/strict')
const page=require('../browser/game-fixture.cjs').useGame()

const strategies={
 baseline:['Fiber Shield','Double Greens','Protein Shake','Berry Heart','Juicer','Candy Magnet','Dinner Dash'],
 offense:['Veggie Storm','Double Greens','Protein Shake','Juicer','Espresso Rush','Leaf Battery'],
 survival:['Fiber Shield','Second Chance','Berry Heart','Deep Freeze','Dinner Dash','Candy Magnet']
}
const results=[]
const seeds=process.env.SUGAR_BALANCE_HOLDOUT==='1'?[13,91,2127,314159,20261224]:[1,42,1234,98765,20261223]

function replay({seed,priority,hz}){
 // Draft timing depends on XP. It must not shift the next wave's random draws.
 function stream(key){
  let value=(seed^Math.imul(key,0x9e3779b9))>>>0
  return ()=>((value=(Math.imul(1664525,value)+1013904223)>>>0)/2**32)
 }
 const formation=Waves.formation,offer=Gear.offer
 const opening=Waves.opening,sprinkle=Waves.sprinkle
 Waves.opening=()=>opening(stream(101+stage))
 const drops=new Map()
 Waves.sprinkle=time=>{
  if(!drops.has(stage))drops.set(stage,stream(201+stage))
  return sprinkle(time,drops.get(stage))
 }
 const interval=120/hz
 const fights=[]
 toggle(1)
 for(let n=1;n<=finalStage;n++){
  const waves=stream(2*n),drafts=stream(2*n+1)
  Waves.formation=(stage,index,time)=>formation(stage,index,time,waves)
  Gear.offer=(ids,_,stage)=>offer(ids,drafts,stage)
  if(n>1){toggle();Route.skip(route);toggle();toggle()}
  if(stage!==n||state!=='play')throw Error('Failed to enter stage '+n)
  for(let i=0;i<7300&&['draft','play'].includes(state);i++){
   if(state==='draft'){
    const buttons=[...get('choices').children]
    const pick=priority.map(name=>buttons.find(b=>b.textContent.includes(name))).find(Boolean)
    ;(pick||buttons[0]).click()
    if(state!=='play')throw Error('Draft did not close')
   }
   if(!triggers.size)pressFire('key')
   if(s.power===100)special()
   if(i%interval===0){
    const target=s.boss?s.boss.x+34:400
    const threats=s.sweets.filter(m=>!m.passed&&m.y>180&&m.y<332)
    let best=Infinity,aim=s.x
    for(let x=65;x<=735;x+=10){
     if(s.hazard?.centers.some(center=>Math.abs(center-x)<65))continue
     const cost=Math.abs(x-target)+Math.abs(x-s.x)*.4+threats.reduce((v,m)=>v+(Math.abs(x-m.x)<55?600:0),0)
     if(cost<best){best=cost;aim=x}
    }
    held.clear()
    if(Math.abs(aim-s.x)>Gear.speed(s.ids,s.rush)/(2*hz))held.add(aim>s.x?'right':'left')
   }
   advance(1/120)
  }
  if(!['won','lost'].includes(state))throw Error('Unfinished stage '+stage)
  if(state==='won'){sceneTime=2;draw();get('clearContinue').click()}
  fights.push({stage,state,damage:s.damage,best:s.best,spent:s.used,remaining:Math.max(0,60-s.t),
   loss:state==='lost'?(s.fatal||'timeout'):null,
   bossSeconds:s.arrival==null?null:+(s.t-s.arrival).toFixed(2)})
  if(state==='lost')break
 }
 return {fights,gear:s.ids,completed}
}

for(const hz of [15,5])for(const [strategy,priority] of Object.entries(strategies)){
 for(const seed of seeds){
  test(hz+' Hz '+strategy+' seed '+seed,async t=>{
   const p=page()
   await p.emulateMedia({reducedMotion:'reduce'})
   const {fights,gear,completed}=await p.evaluate(replay,{seed,priority,hz})
   const wins=fights.filter(f=>f.state==='won').length
   assert.equal(completed,wins===10)
   const damage=fights.reduce((sum,f)=>sum+f.damage,0)
   const bosses=fights.filter(f=>f.bossSeconds!==null)
    .map(f=>f.stage+':'+f.bossSeconds+(f.state==='lost'?'(lost)':''))
   t.diagnostic(JSON.stringify({hz,strategy,seed,wins,damage,bossSeconds:bosses,gear,loss:fights.at(-1).loss}))
   results.push({hz,strategy,wins,damage,completed,fights})
  })
 }
}

after(()=>{
 for(const hz of [15,5]){
  const reached=results.filter(r=>r.hz===hz).flatMap(r=>r.fights)
  for(let stage=1;stage<=10;stage++){
   const rows=reached.filter(f=>f.stage===stage)
   if(!rows.length)continue
   const wins=rows.filter(f=>f.state==='won')
   const margins=wins.filter(f=>f.bossSeconds!==null).map(f=>f.remaining)
   const losses={}
   for(const f of rows)if(f.loss)losses[f.loss]=(losses[f.loss]||0)+1
   console.log(JSON.stringify({hz,stage,reached:rows.length,clears:wins.length,losses,
    damagePerAttempt:+(rows.reduce((sum,f)=>sum+f.damage,0)/rows.length).toFixed(2),
    tightestBossWin:margins.length?+Math.min(...margins).toFixed(2):null}))
  }
 }
 for(const hz of [15,5])for(const strategy of Object.keys(strategies)){
  const runs=results.filter(r=>r.strategy===strategy&&r.hz===hz)
  const fights=runs.flatMap(r=>r.fights)
  const times={}
  for(const f of fights){
   if(f.state==='won'&&f.bossSeconds!==null)(times[f.stage]??=[]).push(f.bossSeconds)
  }
  const meanBossKillSeconds=Object.fromEntries(Object.entries(times).map(([stage,values])=>
   [stage,+(values.reduce((a,b)=>a+b,0)/values.length).toFixed(2)]))
  console.log(JSON.stringify({hz,strategy,clears:runs.filter(r=>r.completed).length,runs:runs.length,
   defenses:fights.reduce((sum,f)=>sum+f.spent.filter(id=>['shield','revive'].includes(id)).length,0),
   chainStars:fights.filter(f=>f.state==='won'&&f.best>=3).length,
   wins:runs.reduce((sum,r)=>sum+r.wins,0),attempts:fights.length,
   damage:runs.reduce((sum,r)=>sum+r.damage,0),meanBossKillSeconds}))
 }
})
