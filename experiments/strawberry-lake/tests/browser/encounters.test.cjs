const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('lane warning and timer stay visible over the boss and below Taro',async()=>{
 const pixels=await page().evaluate(()=>{
  const expected=gold.toLowerCase()
  const sample=(x,y)=>'#'+Array.from(g.getImageData(x,y,1,1).data.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('')
  return [1,3,5,7,10].map(n=>{
   visit(n)
   toggle(n)
   if(state!=='play')throw Error('Expected combat in stage '+n)
   s.t=bossArrival[n]
   advance(.005)
   s.encounter.step(s.boss,1.7,spawn)
   const lane=s.boss.lanes[0]
   const x=n===1?lane:lane.x
   s.x=x
   s.boss.x=x
   draw()
   return [sample(x,210),sample(x-15,385),expected]
  })
 })
 for(const [symbol,bar,expected] of pixels)assert.deepEqual([symbol,bar],[expected,expected])
})

test('boss alerts follow stage time during freeze and survive pause and drafts',async()=>{
 const p=page()
 const frames=await p.evaluate(()=>{
  const message=()=>get('encounter').textContent
  const frames=[]
  for(const n of [1,3,5,7,10]){
   visit(n)
   const intro=message()
   toggle(n)
   s.t=bossArrival[n]-5
   s.ids=['freeze']
   s.ice=10
   advance(.01)
   const warning=message()
   status('pause')
   draw()
   status('play')
   draft()
   get('choices').firstElementChild.click()
   const resumed=message()
   s.t=bossArrival[n]-.001
   s.next=s.rain=s.world
   const count=s.sweets.length
   advance(.002)
   const b=s.boss
   frames.push([intro,warning,resumed,message(),b.time,b.hp,b.maxHp,s.sweets.length-count])
  }
  return frames
 })
 for(const [intro,warning,resumed,arrival,time,hp,maxHp,extra] of frames){
  assert.match(intro,/Defeat .*Boss arrives in/)
  assert.match(warning,/approaching/)
  assert.equal(warning,resumed)
  assert.match(arrival,/arrived/)
  assert.deepEqual([time,hp,extra],[0,maxHp,0])
 }
})

test('King rage and subsequent survival stage have distinct announcements',async()=>{
 const result=await page().evaluate(()=>{
  toggle(10)
  s.t=30
  advance(.005)
  s.boss.hp=39
  s.sweets=[]
  s.shots.push({x:s.boss.x,y:s.boss.y,v:1})
  advance(.005)
  const rage=get('encounter').textContent
  visit(6)
  const intro=get('encounter').textContent
  toggle(6)
  s.t=29
  advance(.005)
  return [rage,intro,get('encounter').textContent,canvas.getAttribute('aria-label')]
 })
 assert.equal(result[0],'Sugar King enraged.')
 assert.match(result[1],/Freeze, then speed up/)
 assert.deepEqual(result.slice(2),['','Ice Cream Mountain'])
})
