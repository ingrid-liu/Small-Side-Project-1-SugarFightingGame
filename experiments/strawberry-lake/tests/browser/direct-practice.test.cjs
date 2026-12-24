const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('a charged threshold crossing activates the Queen lock and retry restores her shell',async()=>{
 const result=await page().evaluate(()=>{
  highest=4
  visit(3)
  Rehearsal.start()
  get('choices').firstElementChild.click()
  for(let i=0;i<10;i++)Foes.hit(s.boss,s.boss)
  Foes.hit(s.boss,{...s.boss,chain:true})
  for(let i=0;i<140;i++)advance(1/120)
  const before=[s.boss.hp,s.boss.enraged,s.boss.lockedX===s.x]
  s.life=0
  advance(1/120)
  Rehearsal.start()
  return [before,s.boss.hp,s.boss.enraged,s.boss.lanes.length,s.boss.lockedX??null]
 })
 assert.deepEqual(result,[[11,true,true],24,false,0,null])
})

test('only cleared bosses allow borrowing, with campaign time and card gates',async()=>{
 const results=await page().evaluate(()=>{
  const results=[]
  for(let n=1;n<=10;n++){
   highest=n
   visit(n)
   Rehearsal.start()
   if(state!=='intro'||!get('rehearse').hidden)throw Error('Premature drill '+n)
   highest=Math.min(10,n+1)
   completed=n===10
   visit(n)
   if(get('rehearse').hidden)continue
   const before=JSON.stringify(snapshot())
   get('rehearse').click()
   const picks=get('choices').children
   if(picks.length!==3)throw Error('Expected three choices')
   picks[0].click()
   results.push([stage,60-s.t,s.boss.hp===s.boss.maxHp,Gear.unlockStage(s.ids.at(-1))<=stage])
   s.boss.hp=0
   advance(.001)
   draw()
   if(state!=='won'||!s.rehearsal)throw Error('Expected practice win')
   Rehearsal.exit()
   if(JSON.stringify(snapshot())!==before||state!=='intro')throw Error('Practice leaked')
  }
  return results
 })
 assert.deepEqual(results,[[1,20],[3,30],[5,30],[7,39],[10,30]].map(r=>[...r,true,true]))
})

test('keyboard cancellation, retry and exit preserve the checkpoint and story',async()=>{
 const p=page()
 const save=await p.evaluate(()=>{
  highest=8
  unlocked=true
  entries[7]=['shield']
  visit(7)
  saveProgress()
  autoStory.checked=true
  get('rehearse').focus()
  sceneTime=6
  return localStorage.getItem('taro.journey')
 })
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
 await p.keyboard.press('Enter')
 await p.keyboard.press('Space')
 await p.keyboard.press('ArrowLeft')
 assert.ok(await p.isVisible('#draft'))
 await p.click('#exitDraft')
 assert.deepEqual(await p.evaluate(()=>[state,document.activeElement.id,s.ids]),['intro','rehearse',['shield']])
 await p.keyboard.press('Enter')
 await p.keyboard.press('2')
 const kit=await p.evaluate(()=>{
  const ids=[...s.ids]
  takeHit()
  s.t=60
  advance(.001)
  return ids
 })
 assert.equal(kit.length,2)
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[state,s.ids,s.used]),['play',kit,[]])
 await p.click('#endRehearsal')
 await p.evaluate(()=>{sceneTime=7;get('start').focus()})
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
 assert.deepEqual(await p.evaluate(()=>[state,s.ids,localStorage.getItem('taro.journey')]),['intro',['shield'],save])
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[s.ids,!!s.rehearsal,s.picked]),[['shield'],false,false])
})
