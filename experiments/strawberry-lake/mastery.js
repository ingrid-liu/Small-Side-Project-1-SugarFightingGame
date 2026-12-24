'use strict'
const Mastery=(()=>{
 function update(previous,run){
  return {chain:Math.max(previous.chain,run.best),clean:previous.clean||run.damage===0}
 }
 function marks(cleared,record){
  return [cleared,cleared&&record.chain>=3,cleared&&record.clean]
 }
 function count(marks){
  return marks.filter(Boolean).length
 }
 function total(cleared,records){
  return records.reduce((sum,record,i)=>sum+count(marks(i<cleared,record)),0)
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
 // Unlabelled ratings show the count. Only labelled goals use mark positions.
 function rating(ctx,x,y,marks,spacing,scale){
  const earned=count(marks)
  for(let i=0;i<3;i++)star(ctx,x+(i-1)*spacing,y,i<earned,scale)
 }
 function row(ctx,x,y,marks){
  ctx.save()
  ctx.fillStyle='#401730'
  ctx.fillRect(x-26,y-8,54,18)
  rating(ctx,x,y,marks,17,2)
  ctx.restore()
 }
 return {update,marks,count,total,star,row,rating}
})()
if(typeof module!=='undefined')module.exports=Mastery
