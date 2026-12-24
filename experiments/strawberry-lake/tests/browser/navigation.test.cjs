const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('holding Space through the opening fires until release without crossing a draft',async()=>{
 const p=page()
 await p.keyboard.down('Space')
 await p.waitForFunction(()=>state==='play'&&s.fired)
 assert.equal(await p.evaluate(()=>triggers.size),1)
 await p.evaluate(()=>draft())
 await p.keyboard.down('Space')
 assert.deepEqual(await p.evaluate(()=>[state,triggers.size,s.ids.length]),['draft',0,0])
 await p.keyboard.press('1')
 await p.keyboard.down('Space')
 assert.deepEqual(await p.evaluate(()=>[state,triggers.size,s.ids.length]),['play',0,1])
 await p.keyboard.up('Space')
})

test('Space release, blur or a non-play button never arms the opening volley',async()=>{
 const p=page()
 const rows=await p.evaluate(()=>{
  const results=[]
  for(const action of ['release','blur','sound','hold']){
   reset()
   status('ready')
   const target=action==='sound'?get('sound'):get('start')
   target.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true,cancelable:true}))
   if(action==='sound'){
    if(!muted||state!=='ready')throw Error('Space must activate Mute')
    toggle()
   }
   if(state!=='enter')throw Error('Expected the kitchen wipe')
   if(action==='release')window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}))
   if(action==='blur'){
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>false})
    focusChanged()
    delete document.hasFocus
    focusChanged()
   }
   toggle()
   advance(.01)
   results.push([state,s.shots.length,triggers.size])
  }
  return results
 })
 assert.deepEqual(rows,[0,0,0,1].map(n=>['play',n,n]))
})

test('story Play and Skip accept a held Space, including reduced motion',async()=>{
 const p=page()
 for(const mode of ['skip','reduce','normal']){
  await p.emulateMedia({reducedMotion:mode==='reduce'?'reduce':'no-preference'})
  await p.evaluate(()=>visit(3))
  if(mode==='skip')await p.click('#start')
  await p.focus('#start')
  await p.keyboard.down('Space')
  await p.waitForFunction(()=>state==='play'&&s.fired)
  await p.keyboard.up('Space')
  assert.deepEqual(await p.evaluate(()=>[stage,state,triggers.size]),[3,'play',0])
 }
})

test('held movement crosses the kitchen wipe but never pause',async()=>{
 const p=page()
 await p.keyboard.down('ArrowRight')
 await p.waitForFunction(()=>state==='play'&&s.x>458)
 await p.keyboard.press('Escape')
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>held.size),0)
 await p.keyboard.up('ArrowRight')
})

test('release or focus loss during the wipe cancels the first step',async()=>{
 const result=await page().evaluate(()=>{
  const positions=[]
  for(const blur of [false,true]){
   status('ready')
   reset()
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowLeft'}))
   if(blur){
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>false})
    focusChanged()
    delete document.hasFocus
    focusChanged()
   }else window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowLeft'}))
   toggle()
   advance(.01)
   positions.push([state,s.x])
  }
  return positions
 })
 assert.deepEqual(result,[['play',458],['play',458]])
})

test('Tab and Enter visit the map, story and title without starting combat',async()=>{
 const p=page()
 const press=key=>p.keyboard.press(key)
 for(let i=0;i<3;i++)await press('Tab')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'map')
 await press('Enter')
 assert.equal(await p.evaluate(()=>state),'map')
 await press('Enter')
 assert.equal(await p.evaluate(()=>state),'intro')
 await press('Escape')
 assert.equal(await p.evaluate(()=>state),'map')
 await press('Escape')
 assert.deepEqual(await p.evaluate(()=>[state,s.t,s.ids]),['ready',0,[]])
 for(const [id,dialog] of [['room','home'],['guide','book'],['mix','mixer']]){
  await p.locator('#'+id).press('Enter')
  assert.ok(await p.isVisible('#'+dialog))
  await press('Escape')
  assert.equal(await p.evaluate(()=>state),'ready')
 }
})

test('cancel preserves a paused run, confirm discards only that attempt',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 const before=await p.evaluate(()=>{
  highest=3
  unlocked=true
  entries[3]=['dash','shield']
  saveProgress()
  visit(3)
  toggle()
  s.ids.push('battery')
  s.score=800
  s.picked=true
  status('pause')
  return localStorage.getItem('taro.journey')
 })
 await p.locator('#leave').press('Enter')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'stay')
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>[state,s.score,s.ids.length]),['pause',800,3])
 await p.keyboard.press('Enter')
 await p.keyboard.press('Tab')
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,stop,s.score,s.ids]),['map',3,0,['dash','shield']])
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>[state,highest,stage,s.ids]),['ready',3,1,[]])
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,stage,s.ids]),['intro',3,['dash','shield']])
 assert.equal(await p.evaluate(()=>localStorage.getItem('taro.journey')),before)
})

test('a closed draft does not swallow the next pause before focus settles',async()=>{
 const p=page()
 const result=await p.evaluate(()=>{
  toggle(1)
  draft()
  const heading=get('choose')
  heading.dispatchEvent(new KeyboardEvent('keydown',{key:'1',code:'Digit1',bubbles:true}))
  heading.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}))
  return [state,s.ids.length,get('draft').open]
 })
 assert.deepEqual(result,['pause',1,false])
})

test('a composing or modified digit never spends a draft pick',async()=>{
 const p=page()
 await p.evaluate(()=>toggle(1))
 for(const digit of ['1','2','3']){
  const before=await p.evaluate(()=>{
   draft()
   const heading=document.activeElement
   for(const opts of [{isComposing:true},{keyCode:229},{repeat:true},{shiftKey:true},{metaKey:true},{altKey:true},{ctrlKey:true}]){
    heading.dispatchEvent(new KeyboardEvent('keydown',{key:'1',code:'Digit1',bubbles:true,...opts}))
   }
   return [heading.id,state,s.ids.length]
  })
  assert.deepEqual(before,['choose','draft',Number(digit)-1])
  const card=p.locator('#choices button[aria-keyshortcuts="'+digit+'"]')
  assert.equal(await card.locator('img').getAttribute('alt'),'')
  const name=await card.locator('strong').textContent()
  await p.keyboard.press(digit)
  assert.deepEqual(await p.evaluate(()=>[state,s.ids.length,Gear.cards.find(c=>c.id===s.ids.at(-1)).name]),
   ['play',Number(digit),name])
 }
})

test('Space still shoots after clicking mute and cannot dismiss a draft',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.click('#start')
 await p.click('#sound')
 await p.keyboard.press('Space')
 assert.deepEqual(await p.evaluate(()=>[state,s.shots.length,muted]),['play',1,true])
 await p.evaluate(()=>draft())
 for(const key of ['Tab','Space','Enter','Escape'])await p.keyboard.press(key)
 assert.deepEqual(await p.evaluate(()=>[state,s.ids.length]),['draft',0])
 await p.keyboard.press('1')
 assert.equal(await p.evaluate(()=>state),'play')
})
