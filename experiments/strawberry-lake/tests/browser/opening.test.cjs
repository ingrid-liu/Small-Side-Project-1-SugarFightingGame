const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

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
