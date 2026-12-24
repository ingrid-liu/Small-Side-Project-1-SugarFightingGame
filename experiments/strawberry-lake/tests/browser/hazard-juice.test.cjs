const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('vent flames flicker on enemy time and surge above the warning',async()=>{
 const tops=await page().evaluate(()=>{
  toggle(7)
  const boss={lanes:[{x:400}],next:1,time:0,warning:1}
  function top(time,impact){
   s.world=time
   g.clearRect(0,0,800,450)
   caramelVent(boss,impact)
   const pixels=g.getImageData(355,0,90,380).data
   return Math.floor(pixels.findIndex((v,i)=>i%4===3&&v>0)/360)
  }
  const start=[top(0),top(.1),top(.1)]
  boss.time=.99
  return [...start,top(.99),top(1.09,{centers:[400],until:1.18})]
 })
 const [first,next,frozen,late,peak]=tops
 assert.notEqual(first,next)
 assert.equal(next,frozen)
 assert.ok(first<330&&late<first-35&&peak>0&&peak<late-70)
})

test('storm rain moves over a dim sky and lightning brightens it only once',async()=>{
 const result=await page().evaluate(()=>{
  toggle(8)
  function sky(t){
   s.world=t
   box(0,0,800,450,'#808080')
   stormWeather()
   const data=g.getImageData(0,0,800,450).data
   let red=0,rain=0,position=0
   for(let i=0;i<data.length;i+=4){
    red+=data[i]
    if(data[i+2]>170){rain++;position+=i}
   }
   return [red/360000,rain,position]
  }
  s.hazard={next:1.4,warning:1.4}
  const a=sky(.9),b=sky(1),held=sky(1)
  s.hazard=null
  s.impact={until:1.58}
  const pulse=Array.from({length:21},(_,i)=>sky(1.4+i*.009)[0])
  s.impact=null
  return {a,b,held,pulse,clear:sky(2)}
 })
 const {a,b,held,pulse,clear}=result
 assert.ok(a[1]>500&&b[0]<a[0]&&a[0]<128)
 assert.notEqual(a[2],b[2])
 assert.deepEqual(b,held)
 assert.ok(pulse.every(v=>v>=100&&v<=150))
 assert.ok(pulse[0]<128&&pulse[5]>135)
 for(let i=1;i<pulse.length;i++)assert.ok(i<=5?pulse[i]>=pulse[i-1]:pulse[i]<=pulse[i-1])
 assert.equal(pulse.at(-1),128)
 assert.deepEqual(clear,[128,0,0])
})

test('both presses throw debris and spread ground waves only on impact',async()=>{
 const frames=await page().evaluate(()=>{
  toggle(9)
  const centers=[300,465]
  function frame(t){
   s.world=t
   g.clearRect(0,0,800,450)
   stageStrike(9,t<1?{centers}:null,t<1?null:{centers,until:1.18})
   return centers.map(x=>[-1,1].map(side=>{
    const visible=(offset,y,w,h)=>g.getImageData(x+side*offset-(side<0?w:0),y,w,h).data.some(v=>v)
    return [visible(46,300,35,60),visible(70,373,10,4)]
   }))
  }
  return [frame(.9),frame(1),frame(1.09)]
 })
 for(const frame of frames.slice(0,2))assert.ok(!frame.flat(2).some(Boolean))
 assert.ok(frames[2].flat(2).every(Boolean))
})

for(const mode of ['quiet','reduced'])test(mode+' keeps static cues without weather or debris',async()=>{
 if(mode==='reduced')await page().emulateMedia({reducedMotion:'reduce'})
 const result=await page().evaluate(quietMode=>{
  toggle(8)
  quiet.checked=quietMode
  function frame(time){
   s.world=time
   g.clearRect(0,0,800,450)
   s.hazard={next:1,warning:1}
   stormWeather()
   s.hazard=null
   s.impact={centers:[400],until:1.18}
   stormWeather()
   const weather=g.getImageData(0,0,800,450).data.some(v=>v)
   stageStrike(9,null,s.impact)
   const debris=g.getImageData(446,300,100,90).data.some(v=>v)
   const boss={lanes:[{x:200}],time,next:1,warning:1}
   caramelVent(boss,null)
   ventBubbles(boss)
   caramelVent(null,{centers:[600],until:1.18})
   return [weather,debris,g.canvas.toDataURL()]
  }
  const a=frame(.5),b=frame(1.09)
  return [a[0],a[1],b[0],b[1],a[2]===b[2]]
 },mode==='quiet')
 assert.deepEqual(result,[false,false,false,false,true])
})
