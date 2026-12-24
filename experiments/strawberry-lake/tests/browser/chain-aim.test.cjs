const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('ricochet aim and collision ticks agree across display refresh rates',async()=>{
 const rows=await page().evaluate(()=>[60,90,120,144,165].map(hz=>{
  visit(6)
  toggle(6)
  s.power=100
  s.next=s.rain=Infinity
  s.sweets=[]
  s.x=369
  spawn(367,120,0,{role:'bounce'})
  spawn(290,120,1,{role:'spitter'})
  const predicted=Chain.preview(s,6).length
  special()
  for(let i=0;i<hz;i++)simulateFrame(1/hz)
  return [predicted,s.best,Math.round(s.t*120),s.sweets.length]
 }))
 assert.deepEqual(rows,Array(5).fill([2,2,120,0]))
})

test('preview predicts moving targets without changing combat',async()=>{
 const results=await page().evaluate(()=>{
  const rows=[]
  for(const [n,x,ice,ids] of [[9,330,0,[]],[9,400,0,[]],[6,400,9.94,['freeze']],[1,400,0,['vine','pulse']]]){
   visit(n)
   toggle(n)
   s.ids=ids
   s.power=100
   s.ice=ice
   s.next=s.rain=Infinity
   s.picked=true
   s.sweets=[]
   s.x=400
   s.world=.55
   for(const origin of [x,x+100,x+180,x+250,x+320]){
    spawn(origin,85,0)
    Object.assign(s.sweets.at(-1),{born:0,v:110})
   }
   const original=s.sweets.slice()
   const snapshot=JSON.stringify(s)
   const predicted=Chain.preview(s,n).map(m=>original.indexOf(m))
   draw()
   if(JSON.stringify(s)!==snapshot)throw Error('Preview mutated combat')
   special()
   for(let i=0;i<78&&s.shots.length;i++)advance(1/120)
   const actual=s.links.length?[s.links[0].from,...s.links.map(l=>l.to)].map(m=>original.indexOf(m)):[]
   rows.push([predicted,actual])
  }
  return rows
 })
 for(const [predicted,actual] of results)assert.deepEqual(predicted,actual)
 assert.equal(results[0][0].length,5)
 assert.deepEqual(results[1][0],[])
 assert.equal(results[3][0].length,5)
})

test('an earlier projectile can remove the opportunity; spending X removes the hint',async()=>{
 const result=await page().evaluate(()=>{
  toggle(1)
  s.x=400
  s.power=100
  s.sweets=[]
  spawn(400,186,0)
  spawn(510,140,0)
  const sample=()=>{
   draw()
   return g.getImageData(399,226,3,14).data.join()
  }
  const on=sample()
  quiet.checked=true
  const steady=sample()
  s.shots=[{x:400,y:200,v:328,chain:false}]
  const blocked=Chain.preview(s,stage).length
  s.shots=[]
  special()
  return [on===steady,blocked,on!==sample(),Chain.preview(s,stage).length]
 })
 assert.deepEqual(result,[true,0,true,0])
})
