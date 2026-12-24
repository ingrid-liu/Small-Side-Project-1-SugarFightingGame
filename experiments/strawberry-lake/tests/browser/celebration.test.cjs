const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('a survival clear waits for Continue, keeps combat input out and saves before acknowledgement',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.evaluate(()=>{
  toggle(2)
  s.t=59.999;s.score=7100;s.best=2;s.grazes=8
  s.next=s.rain=100
  pressFire('key')
  advance(1/120)
 })
 await p.waitForSelector('#clearContinue:enabled')
 for(const key of ['Space','ArrowLeft','Space','Escape','x'])await p.keyboard.press(key)
 assert.equal(await p.isVisible('#celebrate'),true)
 assert.match(await p.textContent('#clearObjective'),/60 seconds/)
 assert.match(await p.textContent('#clearScore'),/7100/)
 assert.deepEqual(await p.locator('#clearStats b').allTextContents(),['2','8','3 / 3'])
 assert.equal(await p.getAttribute('#clearArt','aria-label'),'This run: 2 of 3 stars')
 assert.deepEqual(await p.locator('#clearGoals .earned').allTextContents(),['✓ Clear','✓ No HP lost'])
 const saved=await p.evaluate(()=>localStorage.getItem('taro.journey'))
 assert.equal(JSON.parse(saved).records[1],7100)
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,get('celebrate').open,s.score]),['won',false,7100])
 assert.equal(await p.evaluate(()=>localStorage.getItem('taro.journey')),saved)
 await p.click('#start')
 assert.equal(await p.evaluate(()=>state),'map')
})

test('three stars settle before Continue; the return keeps the next stop, not another score panel',async()=>{
 const p=page()
 const result=await p.evaluate(()=>{
  toggle(3)
  records[3]=20000
  s.t=35;s.score=16500;s.best=5;s.sweets=[]
  advance(.001)
  s.boss.hp=0
  advance(.001)
  const disabled=[]
  for(const t of [.65,.98,1.2]){
   sceneTime=t;draw()
   disabled.push(get('clearContinue').disabled)
  }
  const summary=get('clearScore').textContent
  get('clearContinue').click()
  const labels=[]
  const text=g.fillText
  g.fillText=function(line,...args){labels.push(line);text.call(this,line,...args)}
  sceneTime=2;draw()
  g.fillText=text
  return {disabled,summary,labels}
 })
 assert.deepEqual(result.disabled,[true,true,false])
 assert.match(result.summary,/16500.*Personal best.*20000/)
 assert.match(result.labels.join(' '),/Next: Gummy Forest/)
 assert.doesNotMatch(result.labels.join(' '),/16500|20000|Stage Clear/)
})

test('a finishing pose clears transient damage, movement, recoil and press shake',async()=>{
 const same=await page().evaluate(()=>{
  toggle(9)
  s.sweets=[]
  s.t=60
  const sample=()=>{drawCombat(true);return g.getImageData(360,230,200,150).data.join()}
  const still=sample()
  Object.assign(s,{moving:true,dist:48,face:1,flash:.16,safe:.5,slam:59.9,rush:1})
  return still===sample()
 })
 assert.ok(same)
})

test('boss celebration follows shatter, uses one sound per star and grades this attempt only',async()=>{
 const p=page()
 const result=await p.evaluate(()=>{
  toggle(3)
  mastery[2]={chain:8,clean:true}
  s.t=35
  s.next=s.rain=100
  advance(.001)
  s.boss.hp=0;s.damage=1;s.best=4
  const heard=[]
  const play=soundEffect
  soundEffect=key=>heard.push(key)
  advance(.001)
  const hidden=get('celebrate').classList.contains('waiting')
  get('clearContinue').click()
  for(const time of [.2,.6,.7,.9,1.3,5,8]){sceneTime=time;draw()}
  soundEffect=play
  return [hidden,get('celebrate').open,heard,s.clearCount,mastery[2]]
 })
 assert.deepEqual(result,[true,true,['deal','coin','chain'],2,{chain:8,clean:true}])
 assert.match(await p.textContent('#clearObjective'),/Macaron Queen defeated in 35.0s/)
 for(const [width,height] of [[375,700],[667,375],[1200,800]]){
  await p.setViewportSize({width,height})
  assert.ok(await p.evaluate(()=>{
   const d=get('celebrate')
   return d.scrollWidth<=d.clientWidth&&d.scrollHeight<=d.clientHeight
  }))
 }
 await p.click('#clearContinue')
 assert.equal(await p.isVisible('#celebrate'),false)
})
