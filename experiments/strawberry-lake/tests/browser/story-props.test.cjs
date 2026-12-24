const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('macaron and pudding layers never move the window, counter or plate, including ambient light',async()=>{
 await page().evaluate(()=>{
  const ctx=surface(800,450)
  for(const n of [3,7])for(const phase of ['intro','return']){
   const frame=t=>{
    Scenes.draw(ctx,journey,n,t,phase,false,true)
    return new Uint32Array(ctx.getImageData(0,0,800,450).data.buffer)
   }
   const base=frame(0)
   for(const time of [.12,.48,1.2,2.4,3.34]){
    const current=frame(time)
    for(let i=0;i<base.length;i++){
     const x=i%800,y=Math.floor(i/800)
     const face=n===3?x>388&&x<456&&y>125&&y<206:x>210&&x<373&&y>135&&y<244
     const prop=n===3?x>=485&&x<=606&&y<=82:x>=375&&x<=714&&y>=204&&y<380&&
       x>413-(y-235)*.32&&x<678+(y-235)*.32
     if(!face&&!prop&&base[i]!==current[i])throw Error('Background moved '+[n,time,x,y])
    }
   }
  }
 })
})

test('photo motion stays in the prop region, with no drift in still mode',async()=>{
 const rows=await page().evaluate(()=>{
  const ctx=surface(800,450)
  // Isolate photographic motion from the window lighting layer.
  ctx.fill=ctx.fillRect=()=>{}
  const regions={2:[593,164,713,320],3:[442,0,626,194],5:[574,282,608,422],7:[348,178,747,382],
   8:[545,0,760,200],10:[200,65,610,265]}
  return Object.entries(regions).map(([id,[left,top,right,bottom]])=>{
   function frame(t,still){
    Scenes.draw(ctx,journey,+id,t,'intro',still,true)
    return new Uint32Array(ctx.getImageData(0,0,800,450).data.buffer)
   }
   const a=frame(.1,false),b=frame(.43,false),c=frame(0,true),d=frame(1.2,true)
   let changed=0
   for(let i=0;i<a.length;i++){
    if(c[i]!==d[i])throw Error('Still frame moved in '+id)
    if(a[i]===b[i])continue
    const x=i%800,y=Math.floor(i/800)
    if(x<left||x>=right||y<top||y>=bottom)throw Error('Escaped prop '+id+' at '+x+','+y)
    changed++
   }
   return changed
  })
 })
 for(const count of rows)assert.ok(count>200)
})
