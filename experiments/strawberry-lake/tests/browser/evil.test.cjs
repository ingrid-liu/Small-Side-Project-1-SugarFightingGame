const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('Sugar King unlocks stop 11, passes the last card through reload and keeps a shared timer',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 assert.ok(await p.isHidden('#evil'))
 await p.evaluate(()=>{
  unlocked=true;highest=10
  toggle(10)
  s.ids=['stitch']
  status('won')
 })
 await p.click('#evil',{timeout:3000})
 assert.deepEqual(await p.evaluate(()=>[state,stop]),['map',11])
 await p.click('#start')
 assert.match(await p.textContent('#encounter'),/three minutes/)
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>[state,stop]),['map',11])
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.selectOption('#other','11')
 await p.click('#start')
 const rows=await p.evaluate(()=>{
  const rows=[]
  for(let i=0;i<6;i++){
   rows.push([s.evil.index,Evil.title(),s.ids[0],Math.floor(s.t)])
   if(i<5){s.t+=17;s.boss.hp=0;advance(1/120)}
  }
  return rows
 })
 assert.deepEqual(rows.map(r=>r[3]),[0,17,34,51,68,85])
 assert.equal(new Set(rows.map(r=>r[1])).size,6)
 assert.ok(rows.every(r=>r[2]==='stitch'))
 await p.evaluate(()=>{s.t=179.999;advance(1/120)})
 assert.equal(await p.evaluate(()=>state),'lost')
 await p.click('#start')
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state),'pause')
 await p.click('#endRehearsal')
 assert.deepEqual(await p.evaluate(()=>[state,bossTrack.clip.playbackRate,evilRecord.cleared]),['recap',1,false])
})

test('six real fights require movement and a win persists separate stars, photo, story and portable progress',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 const play=dodge=>{
completed=unlocked=true;highest=10;entries[10]=['shield','shake','double','storm','revive','pierce','vine','heart','dash'];status('recap');Evil.enter();toggle()
let seed=42;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
const rows=[]
for(let i=0;i<48000&&state==='play';i++){
 if(!triggers.size)pressFire('key')
 if(s.power===100)special()
 if(dodge&&i%8===0){
 const target=s.boss.x+34
 let best=Infinity,aim=s.x
 for(let x=65;x<=735;x+=10){
 const cost=Math.abs(x-target)+Math.abs(x-s.x)*.32+
 s.boss.lanes.reduce((v,l)=>v+((s.boss.cell||l.vent)&&Math.abs(x-l.x)<65?1800:0),0)+
 s.sweets.reduce((v,m)=>v+(!m.passed&&m.y>172&&m.y<332&&Math.abs(m.x-x)<57?940:0),0)
 if(cost<best){best=cost;aim=x}
 }
 held.clear()
 if(Math.abs(aim-s.x)>13)held.add(aim>s.x?'right':'left')
 }
 const prev=s.evil.index
 advance(1/120)
 if(prev!==s.evil.index||state!=='play')rows.push([prev,s.life,s.damage,s.score,s.boss.hp,Math.round(s.world),state])
}
return rows
}
 const idle=await p.evaluate(play,false)
 assert.equal(idle.at(-1).at(-1),'lost')
 await p.click('#endRehearsal')
 const rows=await p.evaluate(play,true)
 assert.equal(rows.length,6)
 assert.equal(rows.at(-1).at(-1),'won')
 await p.click('#clearContinue')
 await p.click('#endRehearsal')
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.ok(await p.evaluate(()=>evilRecord.cleared&&saves.portable(snapshot()).data.evil.record.score>0))
 await p.click('#albumButton')
 assert.equal(await p.locator('#prints button').count(),11)
 await p.click('#storyTab')
 await p.selectOption('#chapter','11')
 assert.match(await p.textContent('#storyLine'),/black seed/)
 await p.click('#storyNext')
 assert.match(await p.textContent('#storyLine'),/ember/)
})
