const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('story expressions move only the face in every photo and respect reduced motion',async()=>{
 const rows=await page().evaluate(()=>{
  const ctx=surface(800,450)
  // Suppress ambient dust and rays to compare the underlying photo layers.
  const fill=ctx.fill.bind(ctx),rect=ctx.fillRect.bind(ctx)
  ctx.fill=(...args)=>{if(ctx.globalCompositeOperation!=='screen')fill(...args)}
  ctx.fillRect=(...args)=>{if(ctx.globalCompositeOperation!=='screen')rect(...args)}
  return Array.from({length:11},(_,index)=>{
   const ending=index===10
   function frame(t,still){
    Scenes.draw(ctx,ending?kitchen:journey,index+1,t+(ending?1.2:0),ending?'ending':'intro',still)
    return new Uint32Array(ctx.getImageData(0,0,800,300).data.buffer)
   }
   const open=frame(0,false),blink=frame(1.2,false),still=frame(1.2,true)
   let left=800,top=300,right=0,bottom=0,changes=0
   for(let i=0;i<open.length;i++){
    if(open[i]!==still[i])throw Error('Motion reduction changed the photograph')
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
