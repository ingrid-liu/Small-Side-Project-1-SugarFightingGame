const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('the first kitchen scene tells the lake story without delaying Start',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 const result=await p.evaluate(()=>{
  const story=campaign.stages[1].intro
  const announcement=get('encounter').textContent
  const paint=g.fillText
  const captions=[]
  g.fillText=function(str,...args){
   if(story.includes(str))captions.push(str)
   paint.call(this,str,...args)
  }
  try{
   draw()
   const lines=captions.splice(0)
   toggle()
   const started=state
   unlocked=true
   highest=2
   status('ready')
   draw()
   return [announcement.includes(story),lines.length,lines.join(' ')===story,
    started,captions.length,get('encounter').textContent.includes(story)]
  }finally{g.fillText=paint}
 })
 assert.deepEqual(result,[true,2,true,'play',0,false])
})

test('kitchen props stay fixed while Taro reaches and the title stitches in',async()=>{
 const p=page()
 const result=await p.evaluate(()=>{
  function frame(t){
   sceneTime=t
   draw()
   const sample=(x,y)=>g.getImageData(x,y,18,18).data.join()
   return [[330,136],[450,135],[404,362],[520,110],[244,358],[40,411],[729,115]].map(a=>sample(...a))
  }
  const asleep=frame(0),awake=frame(3)
  const before=canvas.toDataURL()
  toggle()
  draw()
  pixelDissolve(0,()=>titleFrame(dissolveFrom))
  return [asleep.map((v,i)=>v!==awake[i]),state,s.t,fromTitle,before===canvas.toDataURL()]
 })
 assert.deepEqual(result,[[true,true,true,false,false,false,false],'enter',0,true,true])
})

test('reduced motion shows the completed title and Continue opens the saved stop',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 const result=await p.evaluate(()=>{
  highest=7
  unlocked=true
  status('ready')
  draw()
  const first=canvas.toDataURL()
  sceneTime=6
  draw()
  const still=first===canvas.toDataURL()
  toggle()
  return [still,stage,state,s.t]
 })
 assert.deepEqual(result,[true,7,'intro',0])
})

test('only Taro leans, leaving kitchen, boots and cake stationary',async()=>{
 const result=await page().evaluate(()=>{
  const ctx=surface(800,450)
  function frame(t,still=false){
   Opening.draw(ctx,kitchen,t,still,'Stage')
   return ctx.getImageData(0,0,800,450).data
  }
  const a=frame(.55),b=frame(1.42),c=frame(0,true),d=frame(5,true)
  function changed(x,y,w,h){
   for(let row=y;row<y+h;row++){
    const i=(row*800+x)*4
    if(a.subarray(i,i+w*4).some((v,j)=>v!==b[i+j]))return true
   }
   return false
  }
  return {
   face:changed(313,120,60,55),
   kitchen:changed(0,0,155,450)||changed(160,0,65,43)||changed(430,0,60,90),
   cake:changed(490,80,300,250),
   boots:changed(215,335,92,55),
   still:c.every((v,i)=>v===d[i])
  }
 })
 assert.deepEqual(result,{face:true,kitchen:false,cake:false,boots:false,still:true})
})
