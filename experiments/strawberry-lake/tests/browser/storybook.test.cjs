const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('album playback from defeat cannot reveal later scenes or change the run',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 const before=await p.evaluate(()=>{
  toggle(1)
  s.ids=['dash']
  status('won')
  toggle(2)
  s.score=500
  s.life=0
  status('lost')
  return [state,stage,s.ids,s.score,s.t,localStorage.getItem('taro.journey')]
 })
 await p.click('#albumButton')
 await p.click('#storyTab')
 await p.waitForFunction(()=>!get('thread').paused&&get('music').paused)
 assert.equal(await p.locator('#chapter option').count(),1)
 assert.equal(await p.textContent('#storyPlay'),'Play')
 await p.click('#storyNext')
 assert.ok(await p.isDisabled('#storyNext'))
 assert.match(await p.textContent('#storyLine'),/Mochi/)
 assert.ok(await p.evaluate(()=>{
  const photo=surface(800,450)
  Opening.returnToKitchen(photo,kitchen,0,true)
  return photo.canvas.toDataURL()===get('storyPhoto').toDataURL()
 }))
 await p.click('#storyPlay')
 await p.evaluate(()=>{tickStorybook(5);tickStorybook(5)})
 assert.equal(await p.textContent('#storyPlay'),'Replay')
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>get('thread').paused&&!get('music').paused)
 assert.deepEqual(await p.evaluate(()=>[state,stage,s.ids,s.score,s.t,localStorage.getItem('taro.journey')]),before)
})

test('pause on the final beat holds the photo and resumes without rewinding',async()=>{
 const p=page()
 await p.evaluate(()=>{toggle(1);status('won');toggle(2);status('won')})
 await p.click('#albumButton')
 await p.click('#storyTab')
 const result=await p.evaluate(()=>{
  get('chapter').value='2'
  get('chapter').dispatchEvent(new Event('change'))
  get('storyNext').click()
  const button=get('storyPlay')
  const photo=()=>get('storyPhoto').toDataURL()
  button.click()
  tickStorybook(1)
  button.click()
  const before=photo()
  tickStorybook(6)
  const paused=[button.textContent,before===photo()]
  button.click()
  tickStorybook(.5)
  const resumed=[get('chapter').value,before!==photo()]
  tickStorybook(3.6)
  const end=button.textContent
  button.click()
  return [...paused,...resumed,end,get('chapter').value]
 })
 assert.deepEqual(result,['Play',true,'2',true,'Replay','1'])
})

test('all twenty beats are readable, pausable and finish at the homecoming',async()=>{
 const p=page()
 await p.evaluate(()=>{
  for(let n=1;n<=10;n++){toggle(n);status('won')}
 })
 await p.click('#albumButton')
 await p.click('#storyTab')
 assert.equal(await p.textContent('#storyPlay'),'Pause')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForFunction(()=>get('storyPlay').textContent==='Play')
 const lines=await p.evaluate(()=>{
  const rows=[]
  tickStorybook(6)
  for(let i=0;i<20;i++){
   rows.push(get('storyLine').textContent)
   get('storyNext').click()
  }
  return rows
 })
 assert.equal(new Set(lines).size,20)
 assert.match(lines[0],/berry/)
 assert.match(lines.at(-1),/At last/)
 await p.selectOption('#chapter','9')
 assert.match(await p.textContent('#storyLine'),/winding/)
 for(const [width,height] of [[320,640],[740,350],[1200,760]]){
  await p.setViewportSize({width,height})
  assert.ok(await p.evaluate(()=>['album','albumBody','storybook'].every(id=>get(id).scrollWidth<=get(id).clientWidth)))
 }
 await p.click('#credits')
 assert.equal(await p.isVisible('#storyPhoto'),false)
 await p.click('#closeAlbum')
 await p.click('#mix')
 await p.click('#aboutGame')
 assert.equal(await p.isVisible('#storyTab'),false)
})
