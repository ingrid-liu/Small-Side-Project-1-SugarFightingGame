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

// Same 15 Hz steering policy and 120 Hz simulation as browser/campaign.test.cjs.
function replay({seed,priority}){
 // Each fixture reload starts a clean save. Keep normal weighted rolls and stage gates.
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32)
 const fights=[]
 toggle(1)
 for(let n=1;n<=finalStage;n++){
  if(n>1){toggle();Route.skip(route);toggle();toggle()}
  if(stage!==n||state!=='play')throw Error('Failed to enter stage '+n)
  let damage=0,bossStart=null
  for(let i=0;i<7300&&['draft','play'].includes(state);i++){
   if(state==='draft'){
    const buttons=[...get('choices').children]
    const pick=priority.map(name=>buttons.find(b=>b.textContent.includes(name))).find(Boolean)
    ;(pick||buttons[0]).click()
    if(state!=='play')throw Error('Draft did not close')
   }
   if(!triggers.size)pressFire('key')
   if(s.power===100)special()
   if(i%8===0){
    const target=s.boss?s.boss.x+34:400
    const threats=s.sweets.filter(m=>!m.passed&&m.y>180&&m.y<332)
    let best=Infinity,aim=s.x
    for(let x=65;x<=735;x+=10){
     if(s.hazard?.centers.some(center=>Math.abs(center-x)<65))continue
     const cost=Math.abs(x-target)+Math.abs(x-s.x)*.4+threats.reduce((v,m)=>v+(Math.abs(x-m.x)<55?600:0),0)
     if(cost<best){best=cost;aim=x}
    }
    held.clear()
    if(Math.abs(aim-s.x)>Gear.speed(s.ids,s.rush)/30)held.add(aim>s.x?'right':'left')
   }
   const before=s.life
   advance(1/120)
   damage+=Math.max(0,before-s.life)
   if(s.boss&&bossStart===null)bossStart=s.t
  }
  if(!['won','lost'].includes(state))throw Error('Unfinished stage '+stage)
  fights.push({stage,state,damage,bossSeconds:bossStart===null?null:+(s.t-bossStart).toFixed(2)})
  if(state==='lost')break
 }
 return {fights,gear:s.ids,completed}
}

for(const [strategy,priority] of Object.entries(strategies)){
 for(const seed of [1,42,1234,98765,20261223]){
  test(strategy+' seed '+seed,async t=>{
   const p=page()
   await p.emulateMedia({reducedMotion:'reduce'})
   const {fights,gear,completed}=await p.evaluate(replay,{seed,priority})
   const wins=fights.filter(f=>f.state==='won').length
   assert.equal(completed,wins===10)
   const damage=fights.reduce((sum,f)=>sum+f.damage,0)
   const bosses=fights.filter(f=>f.bossSeconds!==null)
    .map(f=>f.stage+':'+f.bossSeconds+(f.state==='lost'?'(lost)':''))
   t.diagnostic(JSON.stringify({strategy,seed,wins,damage,bossSeconds:bosses,gear}))
   results.push({strategy,wins,damage,completed,fights})
  })
 }
}

after(()=>{
 for(const strategy of Object.keys(strategies)){
  const runs=results.filter(r=>r.strategy===strategy)
  const fights=runs.flatMap(r=>r.fights)
  const times={}
  for(const f of fights){
   if(f.state==='won'&&f.bossSeconds!==null)(times[f.stage]??=[]).push(f.bossSeconds)
  }
  const meanBossKillSeconds=Object.fromEntries(Object.entries(times).map(([stage,values])=>
   [stage,+(values.reduce((a,b)=>a+b,0)/values.length).toFixed(2)]))
  console.log(JSON.stringify({strategy,clears:runs.filter(r=>r.completed).length,runs:runs.length,
   wins:runs.reduce((sum,r)=>sum+r.wins,0),attempts:fights.length,
   damage:runs.reduce((sum,r)=>sum+r.damage,0),meanBossKillSeconds}))
 }
})
