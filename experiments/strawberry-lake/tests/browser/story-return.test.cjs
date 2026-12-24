const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('the final story line is announced only for a campaign win',async()=>{
 const results=await page().evaluate(()=>{
  toggle(10)
  s.rehearsal=true
  status('won')
  const practice=get('encounter').textContent
  s.rehearsal=false
  status('play')
  status('won')
  return [practice,get('encounter').textContent.includes(campaign.ending.line)]
 })
 assert.deepEqual(results,['',true])
})

test('each intermediate victory dissolves to its own new story beat before the walk',async()=>{
 const p=page()
 for(const mode of ['reduce','no-preference']){
  await p.emulateMedia({reducedMotion:mode})
  const frames=await p.evaluate(()=>{
   const result=[]
   const sample=()=>g.getImageData(95,80,4,4).data.join()
   const text=g.fillText
   let caption
   g.fillText=function(line,x,y,...args){
    if(y===423)caption=line
    text.call(this,line,x,y,...args)
   }
   for(let n=2;n<=9;n++){
    visit(n)
    draw()
    const before=caption
    toggle(n)
    draw()
    const battle=sample()
    status('won')
    draw()
    const immediate=sample()
    sceneTime=4
    draw()
    const after=sample()
    const captured=!!s.lastFrame
    const announced=get('encounter').textContent.includes(caption)
    toggle()
    result.push([captured,battle===immediate,battle!==after,caption!==before,caption,state,stop,announced])
   }
   g.fillText=text
   return result
  })
  const motion=mode==='no-preference'
  assert.equal(new Set(frames.map(f=>f[4])).size,8)
  frames.forEach(([captured,initial,changed,fresh,line,state,stop,announced],i)=>{
   assert.ok(announced)
   assert.deepEqual([captured,initial,changed,fresh,state,stop],[motion,motion,true,true,'map',i+3])
   assert.ok(line.length>20)
  })
 }
})
