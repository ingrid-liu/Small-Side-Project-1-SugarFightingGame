const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('14 to 15 stars unlocks the pair once; both scarves persist without changing a run',async()=>{
 const p=page()
 await p.evaluate(()=>{
  highest=6
  badge=wearing=unlocked=musicBox=true
  for(let n=0;n<5;n++)mastery[n]={chain:3,clean:n!==4}
  status('ready')
 })
 await p.click('#room')
 await p.click('#scarves')
 assert.match(await p.innerText('#note'),/15 stars/)
 assert.ok(await p.isHidden('#knit'))
 await p.click('#close')
 await p.evaluate(()=>{toggle(5);status('won')})
 assert.equal(await p.evaluate(()=>s.newScarf),true)
 await p.click('#room')
 assert.match(await p.innerText('#note'),/Twin Scarves/)
 await p.click('#scarves')
 assert.ok(await p.isVisible('#knit'))
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.ok(await p.evaluate(()=>scarf&&outfit().scarf&&snapshot().scarf))
 const before=await p.evaluate(()=>{
  toggle(5)
  status('pause')
  return JSON.stringify(s)
 })
 await p.click('#room')
 await p.click('#scarves')
 assert.equal(await p.getAttribute('#scarves','aria-pressed'),'false')
 assert.equal(await p.evaluate(()=>JSON.stringify(s)),before)
 await p.click('#close')
 await p.evaluate(()=>{status('play');status('won')})
 assert.ok(await p.evaluate(()=>!s.newScarf&&!scarf&&!snapshot().scarf))
})

test('scarves leave the badge and ready charm visible on every pose',async()=>{
 const result=await page().evaluate(()=>{
  function has(ctx,r,g,b){
   const pixels=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data
   return pixels.some((v,i)=>i%4===0&&v===r&&pixels[i+1]===g&&pixels[i+2]===b)
  }
  const frames=playerSprites(['storm','pierce'],true,{scarf:true,prism:true})
  const visible=[frames,...frames.kicks].flat().filter(c=>{
   const ctx=c.getContext('2d')
   return has(ctx,229,42,82)&&has(ctx,41,221,238)
  })
  const pup=Mochi.create(0)
  pup.x=50
  const checks=[0,1].map(time=>{
   const ctx=surface(100,80)
   pup.cooldown=time
   Mochi.draw(ctx,pup,70,2,false,true)
   return [has(ctx,229,42,82),has(ctx,255,218,32)]
  })
  return [visible.length,checks]
 })
 assert.deepEqual(result,[44,[[true,true],[true,false]]])
})

test('a replay unlocks Opal once; clips, boots and every kick keep the equipped star',async()=>{
 const p=page()
 await p.evaluate(()=>{
  highest=10
  completed=badge=wearing=unlocked=musicBox=true
  mastery.forEach(m=>{m.clean=true;m.chain=3})
  mastery[3].clean=false
  status('ready')
 })
 await p.click('#room')
 await p.click('#opal')
 assert.match(await p.innerText('#note'),/30 stars/)
 assert.equal(await p.evaluate(()=>prism),false)
 await p.click('#close')
 await p.evaluate(()=>{toggle(4);status('won')})
 await p.click('#room')
 assert.match(await p.innerText('#note'),/Opal Star.*Equipped/)
 assert.equal(await p.innerText('#count'),'5 / 5')
 await p.click('#closet')
 await p.click('#gift4')
 await p.click('#gift5')
 const opalFrames=()=>p.evaluate(()=>[poses,...poses.kicks].flatMap(set=>set.map(c=>{
  const pixels=c.getContext('2d').getImageData(20,23,12,12).data
  return pixels.some((v,i)=>i%4===0&&v===41&&pixels[i+1]===221&&pixels[i+2]===238)
 })).filter(Boolean).length)
 assert.equal(await opalFrames(),44)
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.equal(await opalFrames(),44)
 await p.click('#room')
 await p.click('#opal')
 assert.match(await p.innerText('#note'),/Starlight Badge.*Equipped/)
 await p.click('#badge')
 assert.match(await p.innerText('#note'),/Felt Star.*Equipped/)
 await p.click('#close')
 await p.evaluate(()=>{toggle(4);status('won')})
 assert.deepEqual(await p.evaluate(()=>[prism,wearing,hasOpal()]),[false,false,true])
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.equal(await opalFrames(),0)
 await p.click('#room')
 await p.click('#opal')
 assert.equal(await opalFrames(),44)
})
