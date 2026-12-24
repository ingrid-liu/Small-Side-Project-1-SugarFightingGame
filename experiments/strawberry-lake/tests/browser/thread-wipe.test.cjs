const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('the first and last frame contain only the corresponding scene',async()=>{
 const exact=await page().evaluate(()=>[0,1].map(t=>{
  box(0,0,800,450,'#0000ff')
  pixelDissolve(t,()=>box(0,0,800,450,'#00ff00'))
  const rgba=t?[0,0,255,255]:[0,255,0,255]
  return g.getImageData(0,0,800,450).data.every((value,i)=>value===rgba[i%4])
 }))
 assert.deepEqual(exact,[true,true])
})

test('the seam reveals opposite sides on entry and victory without tinting distant pixels',async()=>{
 const results=await page().evaluate(()=>{
  quiet.checked=true
  toggle()
  const sample=()=>[.25,.5,.75].map(t=>{
   box(0,0,800,450,'#0000ff')
   pixelDissolve(t,()=>box(0,0,800,450,'#00ff00'))
   const row=g.getImageData(0,225,800,1).data
   let incoming=0,thread=0
   for(let i=0;i<row.length;i+=4){
    if(row[i+2]===255)incoming++
    if(row[i]>220&&row[i+1]<100)thread++
   }
   return [row[1],row[2],row[3197],row[3198],incoming,thread]
  })
  const entry=sample()
  status('won')
  return [entry,sample(),g.getLineDash(),g.globalAlpha,s.t]
 })
 const [entry,win,dash,alpha,elapsed]=results
 for(const rows of [entry,win]){
  for(const row of rows){
   assert.deepEqual(row.slice(0,4),rows===entry?[255,0,0,255]:[0,255,255,0])
   assert.ok(row[5]>0)
  }
  assert.ok(rows[0][4]<rows[1][4]&&rows[1][4]<rows[2][4])
 }
 assert.deepEqual([dash,alpha,elapsed],[[],1,0])
})
