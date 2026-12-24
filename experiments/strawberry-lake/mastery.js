'use strict'
const Mastery=(()=>{
 function update(previous,run){
  return {chain:Math.max(previous.chain,run.best),clean:previous.clean||run.damage===0}
 }
 function marks(cleared,record){
  return [cleared,cleared&&record.chain>=3,cleared&&record.clean]
 }
 function total(cleared,records){
  return records.reduce((sum,record,i)=>sum+marks(i<cleared,record).filter(Boolean).length,0)
 }
 // A small stitched star on the same grid as the pixel interface.
 function star(ctx,x,y,on,scale=2){
  const pattern=['...a...','..aba..','aabbbaa','abbbbba','.abbba.','.ababa.','.a...a.']
  ctx.save()
  pattern.forEach((line,row)=>{
   for(let col=0;col<7;col++){
    const pixel=line[col]
    if(pixel==='.')continue
    ctx.fillStyle=pixel==='a'?(on?'#e97732':'#92738a'):(on?'#ffea65':'#52304a')
    ctx.fillRect(x+(col-3)*scale,y+(row-3)*scale,scale,scale)
   }
  })
  ctx.restore()
 }
 function row(ctx,x,y,marks){
  ctx.save()
  ctx.fillStyle='#401730'
  ctx.fillRect(x-26,y-8,54,18)
  marks.forEach((on,i)=>star(ctx,x+(i-1)*17,y,on))
  ctx.restore()
 }
 return {update,marks,total,star,row}
})()
if(typeof module!=='undefined')module.exports=Mastery
