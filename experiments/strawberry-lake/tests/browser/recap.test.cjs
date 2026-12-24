const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('Journey and Home Again share a read-only recap and lead to the first missing star',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 const stored=await p.evaluate(()=>{
  highest=10
  unlocked=true
  mastery.forEach((m,i)=>{m.clean=i!==6;m.chain=4})
  toggle(10)
  s.score=2700
  s.best=3
  status('won')
  return localStorage.getItem('taro.journey')
 })
 assert.equal(await p.textContent('#back'),'Journey')
 await p.click('#back')
 assert.equal(await p.evaluate(()=>state),'recap')
 assert.match(await p.getAttribute('main canvas','aria-label'),/29 of 30 stars.*4/)
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state),'ready')
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.equal(await p.textContent('#start'),'Home Again')
 await p.click('#room')
 assert.equal(await p.textContent('#go'),'Home Again')
 await p.click('#go')
 assert.equal(await p.evaluate(()=>state),'recap')
 for(const [button,dialog] of [['albumButton','album'],['guide','book']]){
  await p.click('#'+button)
  assert.ok(await p.isVisible('#'+dialog))
  await p.keyboard.press('Escape')
 }
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[state,stop]),['map',7])
 assert.equal(await p.evaluate(()=>localStorage.getItem('taro.journey')),stored)
})

test('unlocking the king is not completion; a perfect journey still allows replay from the map',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.evaluate(()=>{
  highest=10
  unlocked=true
  status('ready')
 })
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[stage,state]),[10,'intro'])
 await p.evaluate(()=>{
  completed=true
  mastery.forEach(m=>{m.clean=true;m.chain=3})
  status('ready')
 })
 await p.click('#start')
 assert.match(await p.getAttribute('main canvas','aria-label'),/30 of 30/)
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[state,stop]),['map',10])
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[state,stage]),['intro',10])
})
