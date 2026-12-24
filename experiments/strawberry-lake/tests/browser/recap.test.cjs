const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('scaled recap portraits select the requested map stop and show missing goals',async()=>{
 const p=page()
 await p.setViewportSize({width:640,height:480})
 await p.emulateMedia({reducedMotion:'reduce'})
 const before=await p.evaluate(()=>{
  completed=unlocked=true
  highest=10
  mastery[7]={chain:4,clean:false}
  toggle()
  return snapshot()
 })
 assert.equal(await p.locator('#revisits button').count(),11)
 const bounds=await p.locator('main canvas').boundingBox()
 const x=bounds.x+610*bounds.width/800,y=bounds.y+216*bounds.height/450
 await p.mouse.move(x,y)
 await p.waitForFunction(()=>recapStop===8)
 assert.match(await p.innerText('#encounter'),/Cotton Candy Sky.*Still needed: No HP lost/)
 assert.equal(await p.getAttribute('#revisits [aria-current="true"]','data-stage'),'8')
 assert.match(await p.getAttribute('#revisits button[data-stage="1"]','aria-label'),/1 star,.*Chain 3\+.*No HP lost/)
 await p.mouse.dblclick(x,y)
 assert.deepEqual(await p.evaluate(()=>[state,stop,route.goal===route.d,snapshot()]),['map',8,true,before])
 assert.ok(await p.isHidden('#revisits'))
})

test('Journey focus moves off Home and arrow navigation reaches both rows',async()=>{
 const p=page()
 await p.evaluate(()=>{
  highest=10
  unlocked=true
  toggle(10)
  status('won')
 })
 await p.locator('#back').press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,document.activeElement.id]),['recap','start'])
 for(const key of ['ArrowUp','ArrowDown','ArrowRight','ArrowUp'])await p.keyboard.press(key)
 assert.deepEqual(await p.evaluate(()=>[recapStop,document.activeElement.dataset.stage]),[2,'2'])
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,stop,route.direction]),['map',2,-1])
})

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
