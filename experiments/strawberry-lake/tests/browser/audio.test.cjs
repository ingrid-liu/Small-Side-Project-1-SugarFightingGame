const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('reduced flashes persist and suppress boss flashes without hiding lane warnings',async()=>{
 const p=page()
 await p.click('#mix')
 await p.check('#quiet')
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.ok(await p.isChecked('#quiet'))
 const frames=await p.evaluate(()=>{
  toggle(1)
  s.t=41
  advance(1/120)
  const sample=()=>{
   draw()
   return canvas.toDataURL()
  }
  s.boss.flash=.1
  const hit=sample()
  s.boss.flash=0
  const plain=sample()
  s.boss.lanes=[150,300]
  const warning=sample()
  quiet.click()
  s.boss.flash=.1
  return [hit===plain,plain!==warning,warning!==sample()]
 })
 assert.deepEqual(frames,[true,true,true])
})

test('story and drafts duck music while actual hit samples follow master mute',async()=>{
 const p=page()
 await p.click('#map')
 await p.waitForFunction(()=>get('thread').currentTime>0&&Math.abs(get('thread').volume-.22*.68)<.001)
 await p.click('#start')
 await p.waitForFunction(()=>samples.point&&get('thread').currentTime>0,null,{timeout:4000})
 assert.ok(await p.evaluate(()=>samples.point.duration>.23&&samples.point.duration<.26))
 await p.waitForFunction(()=>Math.abs(get('thread').volume-.22*.58)<.001,null,{timeout:2000})
 await p.click('#start')
 await p.waitForFunction(()=>state==='play'&&get('music').volume===.22)
 const counts=await p.evaluate(()=>{
  const create=audio.createBufferSource.bind(audio)
  let count=0
  audio.createBufferSource=()=>{count++;return create()}
  hit({},1)
  hit({},1)
  const before=count
  get('sound').click()
  hit({},1)
  get('sound').click()
  return [before,count]
 })
 assert.deepEqual(counts,[1,1])
 await p.evaluate(()=>{draft();get('sound').click()})
 await p.evaluate(()=>new Promise(ok=>setTimeout(ok,400)))
 assert.deepEqual(await p.evaluate(()=>[get('music').paused,get('music').volume]),[true,0])
 await p.evaluate(()=>get('sound').click())
 await p.waitForFunction(()=>Math.abs(get('music').volume-.22*.38)<.001)
 await p.locator('#choices button').first().click()
 await p.waitForFunction(()=>get('music').volume===.22)
})

test('offline audio decodes, plays, pauses and remembers the mix',async()=>{
 const p=page()
 await p.click('#mix')
 await p.locator('#musicLevel').fill('17')
 await p.locator('#effectsLevel').fill('32')
 await p.click('#closeMix')
 await p.click('#start')
 await p.waitForFunction(()=>get('music').currentTime>0&&get('music').volume===.17,null,{timeout:5000})
 assert.deepEqual(await p.evaluate(()=>[get('music').volume,get('coin').volume,get('loss').volume]),[.17,.32,.32])
 await p.click('#sound')
 assert.equal(await p.evaluate(()=>get('music').volume),0)
 await p.click('#sound')
 await p.waitForFunction(()=>state==='play')
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>get('music').paused),true)
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.deepEqual(await p.evaluate(()=>mix),{music:17,effects:32})
 assert.ok(await p.evaluate(async()=>{
  for(const id of ['coin','loss']){
   const clip=get(id)
   clip.muted=true
   await clip.play()
   clip.pause()
   if(!(clip.duration>0))return false
  }
  return true
 }))
})
