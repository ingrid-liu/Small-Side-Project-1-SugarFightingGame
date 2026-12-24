const {test,before,after,beforeEach}=require('node:test')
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
})
beforeEach(async()=>{
 await p.evaluate(()=>localStorage.clear())
 await p.setViewportSize({width:1200,height:800})
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.reload()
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

test('complete all three stages with keyboard controls, carry gear and reopen the tower',async()=>{
 const result=await p.evaluate(()=>{
  // Fix only the draft rolls so this movement replay stays reproducible.
  const offer=Gear.offer
  Gear.offer=ids=>offer(ids,()=>0,stage)
  toggle()
  if(state==='enter')toggle()
  // Run the real simulation at 120 Hz. Dodge close threats and lead the boss.
  window.playStage=()=>{
  for(let i=0;i<7300&&['play','draft'].includes(state);i++){
   if(state==='draft'){
    const buttons=[...get('choices').children]
    const pick=buttons.find(b=>b.textContent.includes('Fiber Shield'))||buttons[0]
    pick.click()
   }
   if(!triggers.size)pressFire('key')
   if(i%12===0){
    const target=s.boss?400+236*Math.sin((s.boss.time+.45)*.8)+34:400
    const threats=s.sweets.filter(m=>!m.passed&&m.y>180&&m.y<332)
    let best=Infinity,aim=s.x
    for(let x=65;x<=735;x+=10){
     const cost=Math.abs(x-target)+Math.abs(x-s.x)*.4+
       threats.reduce((v,m)=>v+(Math.abs(x-m.x)<55?600:0),0)
     if(cost<best){best=cost;aim=x}
    }
    held.clear()
    if(Math.abs(aim-s.x)>16)held.add(aim>s.x?'right':'left')
   }
   advance(1/120)
  }
  draw()
  return {state,hp:s.boss?.hp,life:s.life,time:s.t}
  }
  return window.playStage()
 })
 assert.equal(result.state,'won',JSON.stringify(result))
 await p.click('#room')
 assert.equal(await p.textContent('#count'),'1 / 3')
 const equipment=await p.evaluate(()=>s.ids)
 assert.equal(equipment.length,1)
 await p.click('#go')
 assert.deepEqual(await p.evaluate(()=>s.ids),equipment)
 assert.deepEqual(await p.evaluate(()=>[stage,state,!!s.boss]),[2,'play',false])
 let towerKit
 for(const n of [2,3]){
  const run=await p.evaluate(()=>({...window.playStage(),pet:!!s.pet,gear:s.ids}))
  assert.equal(run.state,'won',JSON.stringify(run))
  assert.ok(run.pet)
  assert.equal(run.gear.length,n)
  if(n===2){towerKit=run.gear;await p.click('#start')}
 }
 await p.reload()
 await p.setViewportSize({width:390,height:844})
 await p.click('#room')
 assert.equal(await p.textContent('#count'),'3 / 3')
 assert.match(await p.textContent('#note'),/Starlight Badge.*Equipped/)
 assert.ok(await p.isVisible('#chest'))
 await p.reload()
 await p.click('#room')
 assert.equal(await p.getAttribute('#badge','aria-label'),'Felt Star')
 await p.click('#close')
 await p.selectOption('#other','3')
 assert.deepEqual(await p.evaluate(()=>[stage,!!s.pet,s.ids]),[3,true,towerKit])
 assert.ok(await p.evaluate(()=>poses[8].toDataURL()!==classicTaro(s.ids)[8].toDataURL()))
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
})

test('skip, reduced motion, two grazes and a four-target chain',async()=>{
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
 assert.deepEqual(result,['draft',100,60,4,1000])
})

test('selection stops time, ignores Escape and restores the entry kit on retry',async()=>{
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

test('Freeze and Storm change combat without stopping the stage timer',async()=>{
 const result=await p.evaluate(()=>{
  toggle()
  if(state==='enter')toggle()
  s.ids=['freeze','storm']
  s.ice=10
  s.shot=0
  pressFire('key')
  const y=s.sweets[0].y
  advance(.01)
  const frozen=s.sweets[0].y===y
  s.ice=12
  advance(.01)
  return [frozen,s.sweets[0].y>y,s.t,s.shots.length]
 })
 assert.deepEqual(result,[true,true,.02,5])
})

test('equipment changes all animation frames and Puppy Patrol joins immediately',async()=>{
 const result=await p.evaluate(()=>{
  toggle()
  if(state==='enter')toggle()
  const bare=classicTaro().map(frame=>frame.toDataURL())
  const changed=['dash','shake','rush','double','storm','freeze'].every(id=>
   classicTaro([id]).every((frame,i)=>frame.toDataURL()!==bare[i]))
  Gear.offer=()=>Gear.cards.slice(-3)
  draft()
  get('choices').lastChild.click()
  draw()
  return [changed,!!s.pet,state,get('kit').children.length]
 })
 assert.deepEqual(result,[true,true,'play',1])
})

test('two ordinary hits or one charged shot clear a stacked macaron',async()=>{
 const values=await p.evaluate(()=>{
  toggle(3)
  s.sweets=[]
  const hits=[]
  for(const charged of [false,true]){
   s.spawned=1
   spawn(400,130,0)
   while(s.sweets.length&&hits.length<4){
    s.shots.push({x:400,y:130,v:328,chain:charged})
    advance(1/120)
    hits.push([s.sweets.length,s.score])
   }
  }
  return hits
 })
 assert.deepEqual(values,[[1,0],[0,100],[0,200]])
})

test('old unlocks with invalid or stale saved cards still launch',async()=>{
 await p.evaluate(()=>{
  localStorage.setItem('taro.stage2','yes')
  localStorage.setItem('taro.musicBox','yes')
  localStorage.setItem('taro.entry.2','{')
  localStorage.setItem('taro.entry.3','["unknown","shield"]')
 })
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.selectOption('#other','3')
 assert.deepEqual(await p.evaluate(()=>[stage,s.ids,!!s.pet]),[3,[],true])
})

test('the collection keeps its action visible on a short screen',async()=>{
 await p.setViewportSize({width:960,height:620})
 await p.click('#room')
 assert.ok(await p.evaluate(()=>get('go').getBoundingClientRect().bottom<=room.getBoundingClientRect().bottom))
})

test('legacy rewards auto-equip gold and swapping back to felt persists',async()=>{
 await p.click('#room')
 await p.click('#badge')
 assert.equal(await p.isVisible('#wear'),false)
 await p.evaluate(()=>{
  for(const key of ['stage2','musicBox','trio'])localStorage.setItem('taro.'+key,'yes')
 })
 await p.reload()
 await p.click('#room')
 assert.equal(await p.textContent('#wear'),'Wear felt star')
 await p.click('#wear')
 assert.equal(await p.isVisible('#chest'),false)
 await p.reload()
 await p.click('#room')
 assert.equal(await p.textContent('#wear'),'Wear gold star')
 await p.click('#badge')
 assert.ok(await p.isVisible('#chest'))
})

test('manual tap, held fire, cooldown, pause and chain use independent inputs',async()=>{
 await p.evaluate(()=>{toggle(1);s.sweets=[];s.power=100})
 await p.keyboard.press('Space')
 assert.deepEqual(await p.evaluate(()=>[s.shots.length,s.power,triggers.size]),[1,100,0])
 await p.keyboard.down('Space')
 await p.evaluate(()=>{for(let i=0;i<41;i++)advance(1/120)})
 assert.equal(await p.evaluate(()=>s.shots.length),2)
 await p.keyboard.press('KeyX')
 assert.deepEqual(await p.evaluate(()=>[s.shots.some(b=>b.chain),s.power]),[true,0])
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>triggers.size),0)
 await p.keyboard.up('Space')
})

test('kills, streak expiry, graze cap, damage and manual chain release',async()=>{
 const values=await p.evaluate(()=>{
  toggle(1)
  s.sweets=[]
  const history=[]
  for(const t of [0,.5,3,4,5]){
   s.t=t
   hit({x:200,y:100},1)
   history.push(s.power)
  }
  special()
  history.push(s.shots.length)
  spawn(s.x+60,331,0)
  advance(.005)
  takeHit()
  draw()
  return [...history,s.power,get('chain').textContent]
 })
 assert.deepEqual(values,[10,20,30,40,70,0,100,'X  Chain!'])
 await p.keyboard.press('Space')
 assert.equal(await p.evaluate(()=>s.power),100)
 await p.keyboard.press('x')
 assert.equal(await p.evaluate(()=>s.power),0)
})

test('legacy auto cannot fire in any stage and Mochi only assists shots',async()=>{
 await p.evaluate(()=>localStorage.setItem('taro.auto','yes'))
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.equal(await p.locator('#left,#right,#fire,#auto').count(),0)
 for(const n of [1,2,3]){
  assert.deepEqual(await p.evaluate(n=>{
   status('ready')
   toggle(n)
   for(let i=0;i<30;i++)advance(1/120)
   return [state,s.shots.length]
  },n),['play',0])
  await p.keyboard.press('Space')
  assert.deepEqual(await p.evaluate(()=>s.shots.map(b=>!!b.pet)),n===1?[false]:[true,false])
 }
})

test('shield orbits without firing and touching Mochi cannot hurt Taro',async()=>{
 const result=await p.evaluate(()=>{
  toggle(2)
  s.ids=['shield']
  s.sweets=[]
  spawn(s.pet.x,335,0)
  advance(.01)
  const frame=()=>{draw();return canvas.toDataURL()}
  const before=frame()
  s.t+=.15
  return [before!==frame(),s.life,s.used.length,s.shots.length,s.sweets.length]
 })
 assert.deepEqual(result,[true,3,0,0,1])
})

test('combat keys never accept a card or leak into resumed play',async()=>{
 await p.evaluate(()=>toggle(1))
 await p.keyboard.down('Space')
 await p.keyboard.down('ArrowRight')
 const clock=await p.evaluate(()=>{draft();return s.t})
 await p.keyboard.up('Space')
 await p.keyboard.up('ArrowRight')
 for(const key of ['Space','ArrowLeft','Tab','Space','Enter','Escape','x'])await p.keyboard.press(key)
 assert.deepEqual(await p.evaluate(()=>[state,s.t,s.ids.length]),['draft',clock,0])
 await p.locator('.card').last().click()
 assert.deepEqual(await p.evaluate(()=>[state,s.ids.length,held.size,triggers.size]),['play',1,0,0])
})

test('Juicer pierces exactly two distinct enemies without double hitting armor',async()=>{
 assert.deepEqual(await p.evaluate(()=>{
  toggle(1)
  s.sweets=[]
  s.ids=['pierce']
  for(const y of [215,145,75])spawn(s.x-34,y,0)
  const first=s.sweets[0]
  first.hp=2
  pressFire('key')
  releaseFire('key')
  for(let i=0;i<60;i++)advance(1/120)
  return [first.hp,s.sweets.length,s.score,s.shots.length,s.life]
 }),[1,2,100,0,3])
})
