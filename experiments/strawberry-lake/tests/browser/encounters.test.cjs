const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('the edge of a boss warning is the first safe position',async()=>{
 const result=await page().evaluate(()=>{
  return [1,3,5,7,10].map(n=>{
   visit(n)
   toggle(n)
   s.sweets=[]
   s.t=bossArrival[n]
   advance(.005)
   const b=s.boss
   s.encounter.step(b,1.6,spawn)
   const {bands}=Waves.warning(b.lanes)
   const edge=bands.find(({end})=>end>=Waves.left+1&&end<=Waves.right).end
   s.encounter.step(b,.41,spawn)
   const candy=s.sweets.find(m=>m.x===edge-Waves.gap)
   s.sweets=[candy]
   candy.y=270
   s.x=edge
   advance(.001)
   const safe=s.life
   s.x=edge-.01
   advance(.001)
   return [safe,s.life]
  })
 })
 for(const pair of result)assert.deepEqual(pair,[3,2])
})

test('opening marker survives reduced flashes and disappears on release',async()=>{
 const result=await page().evaluate(()=>{
  quiet.checked=true
  return [1,3,5,7,10].map(n=>{
   visit(n)
   toggle(n)
   if(state!=='play')throw Error('Expected combat in stage '+n)
   s.sweets=[]
   s.t=bossArrival[n]
   advance(.005)
   const b=s.boss
   if(n===10)b.enraged=true
   s.encounter.step(b,1.6,spawn)
   const {opening,bands}=Waves.warning(b.lanes)
   const sample=(x,y)=>Array.from(g.getImageData(x,y,1,1).data).join()
   draw()
   const marker=sample(opening.x,382)
   const edge=bands[0].end-1
   const stripe=sample(edge,388)
   s.encounter.step(b,.41,spawn)
   draw()
   return [marker,stripe,sample(opening.x,382)!==marker,sample(edge,388)!==stripe]
  })
 })
 for(const row of result)assert.deepEqual(row,['116,255,207,255','64,23,48,255',true,true])
})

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
   // The outside Truffle lane sits below the HUD and above the escort.
   const top=n===5?114:201
   return [sample(x,top+9),sample(x,top+24),sample(x-15,385),expected]
  })
 })
 for(const [symbol,dot,bar,expected] of pixels)assert.deepEqual([symbol,dot,bar],[expected,expected,expected])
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
