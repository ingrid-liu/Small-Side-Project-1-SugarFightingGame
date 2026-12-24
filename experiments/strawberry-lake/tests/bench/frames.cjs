// Opt-in diagnostic. Headless scheduling is not a hardware frame-rate guarantee.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const os=require('node:os')
const page=require('../browser/game-fixture.cjs').useGame()

test('720p campaign, full volley, final boss and paused frame timings',async t=>{
 const p=page()
 await p.setViewportSize({width:1280,height:720})
 await p.click('#sound')
 await p.click('#map')
 t.diagnostic(JSON.stringify({cpu:os.cpus()[0].model,platform:os.platform(),browser:p.context().browser().version(),
  viewport:p.viewportSize(),canvas:await p.locator('main canvas').boundingBox(),gpu:false,muted:true}))
 for(const mode of ['lake','storm','king','pause']){
  const result=await p.evaluate(async mode=>{
   if(mode==='pause')toggle()
   else{
    visit({lake:1,storm:8,king:10}[mode])
    toggle(stage)
    s.picked=true
    if(stage>1){
     s.ids=['dash','shake','pierce','double','storm','shield','battery']
     refreshKit()
     s.t=stage===10?30:45
    }
    pressFire('key')
   }
   const next=()=>new Promise(requestAnimationFrame)
   for(let i=0;i<15;i++)await next()
   const draws=[],intervals=[]
   let writes=0,peakShots=0,warnings=0
   const observer=new MutationObserver(changes=>writes+=changes.length)
   observer.observe(document.querySelector('footer'),{attributes:true,childList:true,subtree:true})
   const paint=draw
   draw=()=>{
    const before=performance.now()
    paint()
    draws.push(performance.now()-before)
   }
   try{
    let last=await next()
    const end=last+(mode==='pause'?1000:3200)
    while(last<end){
     const now=await next()
     intervals.push(now-last)
     last=now
     peakShots=Math.max(peakShots,s.shots.length)
     if(s.boss?.lanes.length)warnings++
    }
   }finally{
    draw=paint
    observer.disconnect()
   }
   function p95(values){
    return +(values.sort((a,b)=>a-b)[Math.ceil(.95*values.length)-1]||0).toFixed(2)
   }
   const fps=intervals.length*1000/intervals.reduce((a,b)=>a+b,0)
   return {mode,state,stage,fps:+fps.toFixed(1),intervalP95:p95(intervals),drawP95:p95(draws),
    frames:intervals.length,draws:draws.length,writes,peakShots,warnings}
  },mode)
  t.diagnostic(JSON.stringify(result))
  assert.equal(result.state,mode==='pause'?'pause':'play')
  if(mode!=='pause')assert.ok(result.draws>=result.frames)
  if(mode==='king')assert.ok(result.warnings>0)
  if(mode==='pause'){
   assert.equal(result.draws,0)
   assert.equal(result.writes,0)
  }
  if(['storm','king'].includes(mode))assert.ok(result.peakShots>=10)
 }
})
