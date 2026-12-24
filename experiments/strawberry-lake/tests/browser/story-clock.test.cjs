const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('enabling reduced motion mid-walk and mid-dissolve skips the remaining animation',async()=>{
 const p=page()
 await p.evaluate(()=>{highest=10;travel(1,10)})
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForFunction(()=>route.d===route.goal,null,{timeout:1000})
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.evaluate(()=>{toggle();toggle()})
 assert.equal(await p.evaluate(()=>state),'enter')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForFunction(()=>state==='play',null,{timeout:800})
})

test('story waits by default and dissolves from the current shot',async()=>{
 const p=page()
 await p.click('#map')
 await p.click('#start')
 await p.evaluate(()=>{sceneTime=9})
 await p.waitForFunction(()=>sceneTime>9)
 assert.deepEqual(await p.evaluate(()=>[state,s.t]),['intro',0])
 await p.keyboard.press('Enter')
 assert.ok(await p.evaluate(()=>state==='enter'&&dissolveFrom>=9&&s.t===0))
})

test('automatic story playback persists, respects reduced motion and waits during blur',async()=>{
 const p=page()
 await p.click('#mix')
 await p.check('#autoStory')
 await p.click('#closeMix')
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.click('#map')
 await p.click('#start')
 await p.evaluate(()=>{sceneTime=6})
 await p.waitForFunction(()=>sceneTime>6)
 assert.equal(await p.evaluate(()=>state),'intro')
 await p.evaluate(()=>{
  document.hasFocus=()=>false
  window.dispatchEvent(new Event('blur'))
  sceneTime=7
 })
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
 assert.deepEqual(await p.evaluate(()=>[sceneTime,state,s.t]),[7,'intro',0])
 await p.evaluate(()=>{
  delete document.hasFocus
  window.dispatchEvent(new Event('focus'))
 })
 await p.waitForFunction(()=>state==='enter',null,{timeout:2000})
 await p.keyboard.press('Enter')
 assert.equal(await p.evaluate(()=>state),'play')
 await p.evaluate(()=>{
  document.hasFocus=()=>false
  window.dispatchEvent(new Event('blur'))
 })
 assert.equal(await p.evaluate(()=>state),'pause')
})
