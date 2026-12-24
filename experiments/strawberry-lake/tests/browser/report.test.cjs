const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

async function open(p){
 await p.click('#mix')
 await p.click('#showReport')
 return p.inputValue('#reportText')
}
test('an offline report includes only the frozen attempt and survives clipboard denial',async()=>{
 const p=page()
 await p.setViewportSize({width:335,height:580})
 const before=await p.evaluate(()=>{
  localStorage.setItem('private','not-for-report')
  Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(Error())}})
  toggle(7)
  s.t=21
  s.sweets=[]
  advance(0)
  s.ids=['dash','shield']
  s.used=['shield']
  shoot()
  graze(s.x)
  charge(100)
  special()
  records[7]=98765432
  status('pause')
  return JSON.stringify(s)
 })
 const text=await open(p)
 assert.match(text,/Build [a-f0-9]{12}/)
 assert.match(text,/Caramel Volcano.*Paused/)
 assert.match(text,/Molten Pudding: 54\/54 HP.*39.0s/)
 assert.match(text,/Volleys 1.*Charged shots 1\nGrazes 1/)
 assert.match(text,/Cards: Dinner Dash, Fiber Shield\nSpent: Fiber Shield/)
 assert.doesNotMatch(text,/not-for-report|98765432|file:|entries|mastery|undefined/)
 await p.selectOption('#rating','hard')
 await p.click('#copyReport')
 await p.waitForFunction(()=>get('reportStatus').textContent===English.report.manual)
 assert.deepEqual(await p.evaluate(()=>{
  const el=get('reportText'),dialog=get('report')
  return [el.selectionStart,el.selectionEnd===el.value.length,dialog.scrollWidth<=dialog.clientWidth]
 }),[0,true,true])
 assert.match(await p.inputValue('#reportText'),/Too hard/)
 await p.keyboard.press('Escape')
 await p.click('#closeMix')
 assert.deepEqual(await p.evaluate(()=>[state,JSON.stringify(s)]),['pause',before])
})
test('first events use combat time, preserve zero and restart with the attempt',async()=>{
 const p=page()
 await p.evaluate(()=>{
  toggle(2)
  s.sweets=[]
  charge(100)
  s.t=2
  graze(s.x)
  s.t=3
  for(const x of [s.x,s.x+80,s.x+160])spawn(x,230,1)
  special()
  for(let i=0;i<60;i++)advance(1/120)
  graze(s.x)
  charge(100)
  special()
  status('pause')
 })
 const text=await open(p)
 assert.match(text,/First graze: 2.0s.*First full meter: 0.0s/)
 assert.match(text,/First launch: 3.0s.*First 3x: 3.2s/)
 await p.click('#closeReport')
 await p.click('#closeMix')
 await p.evaluate(()=>{status('lost');toggle();status('pause')})
 assert.match(await open(p),/First graze: -.*First full meter: -\nFirst launch: -.*First 3x: -/)
})

test('title and recap exclude stale attempts; copying is explicit',async()=>{
 const p=page()
 await p.evaluate(()=>{
  s.score=67890
  window.copies=[]
  Object.defineProperty(navigator,'clipboard',{value:{writeText:value=>copies.push(value)}})
 })
 const text=await open(p)
 assert.match(text,/Title screen/)
 assert.doesNotMatch(text,/67890|Stage|Score/)
 assert.deepEqual(await p.evaluate(()=>copies),[])
 await p.click('#copyReport')
 assert.deepEqual(await p.evaluate(()=>copies),[text])
 await p.click('#closeReport')
 await p.click('#closeMix')
 await p.evaluate(()=>{highest=10;completed=unlocked=true;toggle()})
 assert.match(await open(p),/Journey complete$/)
})
test('result reports identify environmental damage, timeout and victory',async()=>{
 const p=page()
 for(const [n,screen,reason] of [[9,'lost','Factory press'],[7,'lost','Time expired'],[2,'won','Cleared']]){
  await p.evaluate(([n,screen])=>{
   toggle(n)
   s.t=60
   if(n===9){s.life=1;strikeResult('hit')}
   status(screen)
  },[n,screen])
  assert.ok((await open(p)).includes(reason))
  await p.click('#closeReport')
  await p.click('#closeMix')
 }
})
