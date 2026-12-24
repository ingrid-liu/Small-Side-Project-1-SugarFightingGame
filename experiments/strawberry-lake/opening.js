'use strict'
const Opening=(()=>{
 const ease=x=>{
  const t=Math.max(0,Math.min(1,x))
  return t*t*(3-2*t)
 }
 function pose(time,still){
  if(still)return {reach:1,eyes:1,thread:1}
  const wake=ease((time-.34)/.2)
  const blink=Math.abs(((time+1.1)%4.3)-2.15)
  const reach=ease((time-.55)/.87)
  return {eyes:wake*ease(blink/.13),reach:reach*(.92+.08*Math.cos((time-1.42)*3)),
   thread:ease((time-1.25)/1.35)}
 }

 // Each eye closes along its local stitch direction. Sample felt from the cheek
 // beside it so the lid keeps the doll's texture under the kitchen light.
 function eyelid(g,image,x,y,width,height,open){
  if(open>=1)return
  g.save()
  g.translate(x,y)
  g.rotate(-.36)
  g.beginPath()
  g.ellipse(0,0,width*.75,height*.63,0,0,Math.PI*2)
  g.clip()
  g.rotate(.36)
  g.drawImage(image,527,176,34,44,-23,-27,46,54)
  g.rotate(-.36)
  g.scale(1,.13+.87*open)
  g.beginPath()
  g.ellipse(0,0,width*.57,height*.52,0,0,Math.PI*2)
  g.clip()
  g.rotate(.36)
  g.drawImage(image,x-22,y-25,44,50,-22,-25,44,50)
  g.restore()
 }

 let buffer,lastImage,lastLean,lastEyes
 function doll(out,image,p){
  buffer??=surface(1182,665)
  const lean=Math.round(17*(1-p.reach))
  if(image!==lastImage||lean!==lastLean||lastEyes!==p.eyes){
   paint(buffer,image,lean,p.eyes)
   lastImage=image
   lastLean=lean
   lastEyes=p.eyes
  }
  out.drawImage(buffer.canvas,0,0,800,450)
 }
 function paint(g,image,lean,eyes){
  g.save()
  g.drawImage(image,0,0,1182,665,0,0,1182,665)
  // Pin the tabletop, cake and boots. Shift the upper body in narrow bands,
  // blending back to the untouched photo on either side of the doll.
  if(lean){
   for(let y=0;y<490;y+=4){
    const dx=-lean*ease((490-y)/220)
    const left=y<240?280:220
    const edge=Math.round(625+66*ease((y-144)/52)*ease((275-y)/48))
    const end=y<260?704:650
    g.drawImage(image,left-40,y,40,4,left-40,y,40+dx,4)
    g.drawImage(image,left,y,edge-left,4,left+dx,y,edge-left,4)
    g.drawImage(image,edge,y,end-edge,4,edge+dx,y,end-edge-dx,4)
   }
  }
  g.translate(-lean,0)
  eyelid(g,image,508,213,22,36,eyes)
  eyelid(g,image,577,193,14,34,eyes)
  g.restore()
 }

 function draw(g,image,time,still,destination){
  const p=pose(time,still)
  g.save()
  g.imageSmoothingEnabled=true
  doll(g,image,p)
  const shade=g.createLinearGradient(0,269,0,450)
  shade.addColorStop(0,'#260e2000')
  shade.addColorStop(1,'#260e20ce')
  g.fillStyle=shade
  g.fillRect(0,269,800,181)
  g.textAlign='center'
  g.textBaseline='alphabetic'
  g.font='bold italic 59px Georgia,serif'
  g.lineJoin='round'
  g.lineWidth=9
  g.strokeStyle='#542035'
  g.strokeText('Sugar Fighting',556,350,445)
  g.fillStyle='#ffe6af'
  g.fillText('Sugar Fighting',556,350,445)
  if(p.thread>0){
   g.beginPath()
   g.moveTo(347,369)
   g.bezierCurveTo(452,356,614,381,716,366)
   g.bezierCurveTo(772,358,743,340,734,356)
   g.bezierCurveTo(725,371,756,379,778,359)
   g.setLineDash([500*p.thread,550])
   g.lineCap='round'
   for(const [color,width] of [['#47182d',7],['#f54365',4],['#ffb194',1]]){
    g.strokeStyle=color;g.lineWidth=width;g.stroke()
   }
  }
  g.fillStyle='#fff6e6'
  g.font='bold 19px Menlo,monospace'
  g.shadowColor='#2b0a15'
  g.shadowBlur=5
  g.fillText(destination,556,408,435)
  g.restore()
 }
 return {pose,draw}
})()
if(typeof module!=='undefined')module.exports=Opening
