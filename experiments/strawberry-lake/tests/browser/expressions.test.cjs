const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('intro and return expressions differ only around the face at the same prop time',async()=>{
 const rows=await page().evaluate(()=>{
  const ctx=surface(800,450)
  // Suppress ambient dust and rays to compare the underlying photo layers.
  const fill=ctx.fill.bind(ctx),rect=ctx.fillRect.bind(ctx)
  ctx.fill=(...args)=>{if(ctx.globalCompositeOperation!=='screen')fill(...args)}
  ctx.fillRect=(...args)=>{if(ctx.globalCompositeOperation!=='screen')rect(...args)}
  return Array.from({length:11},(_,index)=>{
   const ending=index===10
   function frame(t,phase){
    Scenes.draw(ctx,ending?kitchen:journey,index+1,t,phase,false,true)
    return new Uint32Array(ctx.getImageData(0,0,800,300).data.buffer)
   }
   // Return expressions lag by 1.2s while props use the same photo clock.
   const open=frame(1.2,ending?'ending':'return')
   const blink=frame(ending?2.4:1.2,ending?'ending':'intro')
   let left=800,top=300,right=0,bottom=0,changes=0
   for(let i=0;i<open.length;i++){
    if(open[i]===blink[i])continue
    const x=i%800,y=Math.floor(i/800)
    left=Math.min(left,x);right=Math.max(right,x)
    top=Math.min(top,y);bottom=Math.max(bottom,y)
    changes++
   }
   return {width:right-left,height:bottom-top,changes}
  })
 })
 rows.forEach(({width,height,changes},index)=>{
  assert.ok(changes>40&&width<125&&height<85,'Unexpected face bounds for photo '+(index+1))
 })
})
