const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

async function arrive(p){
 await p.click('#map')
 await p.evaluate(()=>{
  toggle(7)
  s.sweets=[]
  s.safe=60
  s.t=bossArrival[stage]
  advance(0)
 })
}

test('boss track loops, ducks, pauses and restarts on a drill, never on results',async()=>{
 const p=page()
 await arrive(p)
 await p.waitForFunction(()=>get('rushTrack').volume===.22&&get('rushTrack').currentTime>.1&&get('music').paused)
 await p.evaluate(()=>get('rushTrack').currentTime=29.8)
 await p.waitForFunction(()=>get('rushTrack').currentTime<1,null,{timeout:4000})
 await p.evaluate(()=>draft())
 await p.waitForFunction(()=>Math.abs(get('rushTrack').volume-.22*.38)<.001)
 await p.keyboard.press('1')
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>[state,...tracks.filter(t=>!t.clip.paused).map(t=>t.clip.id)]),['pause'])
 await p.evaluate(()=>get('rushTrack').currentTime=12)
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>get('rushTrack').currentTime>12.1)
 await p.evaluate(()=>{s.life=0;status('lost')})
 await p.waitForFunction(()=>get('rushTrack').paused&&!get('music').paused)
 await p.click('#rehearse')
 await p.waitForFunction(()=>!get('rushTrack').paused&&get('rushTrack').currentTime<3)
 await p.click('#endRehearsal')
 await p.waitForFunction(()=>get('rushTrack').paused&&!get('music').paused)
})

test('the boss switch persists independently of the story preference',async()=>{
 const p=page()
 await p.click('#mix')
 await p.uncheck('#bossMusic')
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.ok(await p.isChecked('#storyMusic'))
 assert.equal(await p.isChecked('#bossMusic'),false)
 await arrive(p)
 await p.waitForFunction(()=>get('music').currentTime>.1)
 assert.ok(await p.evaluate(()=>get('rushTrack').paused))
})

test('denied boss playback falls back without changing the stored preference',async()=>{
 const p=page()
 await p.evaluate(()=>get('rushTrack').play=()=>Promise.reject(new Error('unsupported')))
 await arrive(p)
 await p.waitForFunction(()=>bossMusic.disabled&&get('music').volume===.22&&!get('music').paused)
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.ok(await p.isChecked('#bossMusic'))
})
