const {test,before,after}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'lake-'))
const file=path.join(temp,'lake.html')
const errors=[]
let browser,p
before(async()=>{
 execFileSync(process.execPath,[path.resolve(__dirname,'../../build.cjs'),file])
 browser=await chromium.launch({args:['--single-process','--disable-gpu']})
 p=await browser.newPage({viewport:{width:1200,height:800},reducedMotion:'no-preference'})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(file).href)
 await p.waitForSelector('#room:enabled')
})
after(async()=>{
 await browser?.close()
 fs.rmSync(temp,{recursive:true,force:true})
 assert.deepEqual(errors,[])
})

test('opening, pixel transition, pause, timeout and clean retry',async()=>{
 await p.click('#start')
 await p.waitForFunction(()=>state==='enter'&&sceneTime>.25)
 assert.equal(await p.evaluate(()=>s.t),0)
 await p.waitForFunction(()=>state==='play')
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state),'pause')
 assert.deepEqual(await p.evaluate(()=>{
  toggle()
  s.t=59.999
  advance(.005)
  return [state,unlocked]
 }),['lost',false])
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[s.life,!!s.boss,state]),[3,false,'play'])
})

test('normal shots can beat Shortcake, unlock the gift and start stage two',async()=>{
 await p.reload()
 await p.waitForSelector('#room:enabled')
 const result=await p.evaluate(()=>{
  // Fix only the draft rolls so this movement replay stays reproducible.
  const offer=Gear.offer
  Gear.offer=ids=>offer(ids,()=>0)
  toggle()
  if(state==='enter')toggle()
  // Run the real simulation at 120 Hz. Dodge close threats and lead the boss.
  for(let i=0;i<7300&&['play','draft'].includes(state);i++){
   if(state==='draft'){
    const buttons=[...get('choices').children]
    const pick=buttons.find(b=>b.textContent.includes('Fiber Shield'))||buttons[0]
    pick.click()
   }
   if(i%12===0){
    const target=s.boss?400+236*Math.sin((s.boss.time+.45)*.8)+34:400
    const threats=s.sweets.filter(m=>!m.passed&&m.y>180&&m.y<332)
    let best=Infinity
    for(let x=65;x<=735;x+=10){
     const cost=Math.abs(x-target)+Math.abs(x-s.x)*.4+
       threats.reduce((v,m)=>v+(Math.abs(x-m.x)<55?600:0),0)
     if(cost<best){best=cost;drag=x}
    }
   }
   advance(1/120)
  }
  draw()
  return {state,hp:s.boss?.hp,life:s.life,time:s.t}
 })
 assert.equal(result.state,'won',JSON.stringify(result))
 await p.click('#room')
 assert.equal(await p.textContent('#count'),'1 / 2')
 const equipment=await p.evaluate(()=>s.ids)
 assert.equal(equipment.length,1)
 await p.click('#go')
 assert.deepEqual(await p.evaluate(()=>s.ids),equipment)
 assert.deepEqual(await p.evaluate(()=>[stage,state,!!s.boss]),[2,'play',false])
 await p.reload()
 await p.setViewportSize({width:390,height:844})
 await p.click('#room')
 assert.equal(await p.textContent('#count'),'1 / 2')
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
})

test('skip, reduced motion, two grazes and a four-target chain',async()=>{
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.equal(await p.evaluate(()=>{toggle();toggle();return state}),'play')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.reload()
 await p.waitForSelector('#room:enabled')
 const result=await p.evaluate(()=>{
  toggle()
  s.sweets=[]
  for(const x of [s.x-60,s.x+60])spawn(x,331,0)
  advance(.005)
  const charge=s.power
  for(const offset of [0,70,140,210])spawn(s.x+offset,240,1)
  special()
  for(let i=0;i<40&&state==='play';i++)advance(1/120)
  return [state,charge,s.power,s.best,s.score]
 })
 assert.deepEqual(result,['draft',2,0,4,1000])
})

test('selection stops time, ignores Escape and restores the entry kit on retry',async()=>{
 await p.reload()
 await p.waitForSelector('#room:enabled')
 const clock=await p.evaluate(()=>{
  toggle()
  if(state==='enter')toggle()
  s.xp=8
  advance(.005)
  return s.t
 })
 await p.keyboard.press('Escape')
 await p.waitForTimeout(120)
 assert.equal(await p.evaluate(()=>s.t),clock)
 assert.equal(await p.locator('.card').count(),3)
 await p.keyboard.press('2')
 assert.deepEqual(await p.evaluate(()=>[state,s.ids.length]),['play',1])
 assert.deepEqual(await p.evaluate(()=>{
  status('won')
  toggle()
  const saved=s.ids.slice()
  s.xp=8
  advance(.005)
  get('choices').firstChild.click()
  const count=s.ids.length
  status('lost')
  toggle()
  return [count,s.ids.join()===saved.join(),s.picked]
 }),[2,true,false])
})

test('shield precedes revive; spent defenses do not trigger again',async()=>{
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.deepEqual(await p.evaluate(()=>{
  s.ids=['shield','revive']
  s.life=1
  takeHit()
  const first=s.used[0]
  takeHit()
  const second=s.life
  takeHit()
  return [first,second,s.life]
 }),['shield',1,0])
})

test('both purple cards change combat without stopping the stage timer',async()=>{
 await p.reload()
 await p.waitForSelector('#room:enabled')
 const result=await p.evaluate(()=>{
  toggle()
  if(state==='enter')toggle()
  s.ids=['freeze','storm']
  s.ice=10
  s.shot=0
  const y=s.sweets[0].y
  advance(.01)
  const frozen=s.sweets[0].y===y
  s.ice=12
  advance(.01)
  return [frozen,s.sweets[0].y>y,s.t,s.shots.length]
 })
 assert.deepEqual(result,[true,true,.02,5])
})
