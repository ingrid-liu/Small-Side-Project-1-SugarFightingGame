const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('each boss signals once per lane reveal, including after a freeze and pause',async()=>{
 const reports=await page().evaluate(()=>{
  const original=soundEffect
  let calls
  soundEffect=key=>{if(key==='warning')calls.push(s.boss.time)}
  const tick=frames=>{for(let i=0;i<frames;i++)advance(1/120)}
  try{
   return [1,3,5,7,10].map(n=>{
    calls=[]
    visit(n)
    toggle(n)
    s.t=bossArrival[n]
    s.picked=true
    s.safe=30
    s.sweets=[]
    tick(1)
    const b=s.boss
    b.time=b.next-b.warning-.012
    tick(1)
    const early=calls.length
    tick(1)
    const visible=b.lanes.length>0
    status('pause')
    status('play')
    s.ids=['freeze']
    s.ice=10
    tick(180)
    const frozen=calls.length
    s.ids=[]
    tick(120)
    const fired=b.lanes.length===0
    b.time=b.next-b.warning
    tick(10)
    return [early,visible,frozen,fired,calls.length]
   })
  }finally{soundEffect=original}
 })
 assert.deepEqual(reports,Array.from({length:5},()=>[0,true,1,true,2]))
})

test('boss arrival and lane warning have distinct recordings and muted indicators',async()=>{
 const p=page()
 await p.click('#map')
 await p.waitForFunction(()=>clips.every(id=>samples[id])&&audio.state==='running')
 const result=await p.evaluate(()=>{
  const create=audio.createBufferSource.bind(audio)
  const events=[]
  audio.createBufferSource=()=>{
   const source=create()
   const start=source.start.bind(source)
   source.start=(when,offset,duration)=>{
    events.push([clips.find(id=>samples[id]===source.buffer),offset,duration,source.playbackRate.value])
    start(when,offset,duration)
   }
   return source
  }
  function warn(){
   visit(7)
   toggle(7)
   s.t=21
   advance(.001)
   s.boss.time=s.boss.next-s.boss.warning
   advance(.001)
   draw()
   const x=s.boss.lanes[0].x
   return Array.from(g.getImageData(x,210,1,1).data)
  }
  const on=warn()
  get('sound').click()
  const off=warn()
  return [events,on,off]
 })
 assert.deepEqual(result,[[['arrival',0,.36,1],['warning',0,.28,1]],[255,231,119,255],[255,231,119,255]])
})
