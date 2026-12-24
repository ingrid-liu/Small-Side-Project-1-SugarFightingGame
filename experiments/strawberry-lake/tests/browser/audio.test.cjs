const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('offline audio decodes, plays, pauses and remembers the mix',async()=>{
 const p=page()
 await p.click('#mix')
 await p.locator('#musicLevel').fill('17')
 await p.locator('#effectsLevel').fill('32')
 await p.click('#closeMix')
 await p.click('#start')
 await p.waitForFunction(()=>get('music').currentTime>0,null,{timeout:5000})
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
