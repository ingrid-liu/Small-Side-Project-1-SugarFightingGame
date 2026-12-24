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

 // Native coordinates in the upper kitchen photograph. Keep negative space
 // between the hair curls and the sleeve out of the moving silhouette.
 const outline=`M347 478 L372 453 L381 455 L403 434 L391 432 L390 416
 Q382 421 376 403 Q367 432 347 406 L342 373 L336 382
 Q344 409 316 394 Q283 374 313 310 Q286 316 287 341
 Q269 358 260 330 Q254 298 302 271 Q299 254 339 219
 C284 202 285 156 333 161 C267 101 360 23 409 91
 L397 69 C325 47 377 0 405 39 Q414 13 431 40 L431 66 L439 81
 Q460 75 479 78 L476 65 Q433 32 466 24 L480 30
 C481 -3 525 14 506 53 C543 28 607 73 581 126
 C637 94 642 144 609 174 Q632 201 615 206 L616 228
 Q636 208 656 206 Q700 183 723 197 L720 210 L709 215
 L703 225 Q711 245 680 247 Q652 280 577 319
 Q585 339 574 361 Q580 407 555 407 Q537 456 494 469
 L472 494 L448 520 L322 508 Z
 M344 377 L353 364 L368 359 L345 359 Z`
 let buffer,lastImage,lastLean,lastEyes,room,foreground
 function separate(image){
  room=surface(1182,665)
  foreground=surface(1182,665)
  foreground.clip(new Path2D(outline),'evenodd')
  foreground.drawImage(image,0,0)
  room.drawImage(image,0,0)
  // Only the right rim is uncovered by a leftward lean. Extend the
  // adjacent background into that rim once, never warp the room per frame.
  const mask=foreground.getImageData(0,0,740,510).data
  const plate=room.getImageData(0,0,740,510)
  const source=plate.data.slice()
  const fringe=3
  for(let y=0;y<490;y++){
   let edge=739
   for(let x=738;x>=240;x--){
    const i=4*(740*y+x)
    if(!mask[i+3-4*fringe])edge=x
    else if(edge-x<=22){
     // Sample beyond the stray yarn fibers, without pulling the red
     // strawberry across the gap left by Taro's fingertip.
     const sample=edge>690?680:edge+6
     const center=edge>690?y-35:y
     for(let c=0;c<3;c++){
      let sum=0,count=0
      for(let row=center-5;row<=center+5;row++){
       const src=4*(740*row+sample)
       if(mask[src+3]||row<0)continue
       sum+=source[src+c]
       count++
      }
      plate.data[i+c]=count?sum/count:source[4*(740*y+edge)+c]
     }
    }
   }
  }
  room.putImageData(plate,0,0)
 }
 function doll(out,image,p){
  buffer??=surface(1182,665)
  if(image!==lastImage)separate(image)
  const lean=Math.round(14*(1-p.reach))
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
  g.drawImage(room.canvas,0,0)
  foreground.drawImage(image,0,0)
  eyelid(foreground,image,508,213,22,36,eyes)
  eyelid(foreground,image,577,193,14,34,eyes)
  g.beginPath()
  g.rect(0,0,1182,490)
  g.clip()
  g.transform(1,0,lean/490,1,-lean,0)
  g.drawImage(foreground.canvas,0,0)
  g.restore()
 }

 function draw(g,image,time,still,destination,prologue){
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
  g.strokeText(English.ui.brand,556,350,445)
  g.fillStyle='#ffe6af'
  g.fillText(English.ui.brand,556,350,445)
  if(p.thread>0){
   g.beginPath()
   if(prologue){
    g.moveTo(382,232)
    g.bezierCurveTo(414,275,309,299,316,345)
    g.quadraticCurveTo(318,372,347,369)
   }else g.moveTo(347,369)
   g.bezierCurveTo(452,356,614,381,716,366)
   g.bezierCurveTo(772,358,743,340,734,356)
   g.bezierCurveTo(725,371,756,379,778,359)
   g.setLineDash([(prologue?680:500)*p.thread,700])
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
  if(prologue){
   g.font='italic bold 20px Georgia,serif'
   g.shadowBlur=4
   g.lineWidth=3
   g.strokeStyle='#371627'
   g.setLineDash([])
   const lines=prologue.split(/(?<=\.) /)
   lines.forEach((line,i)=>{
    const y=431-(lines.length-1-i)*25
    g.strokeText(line,167,y,300)
    g.fillText(line,167,y,300)
   })
  }
  g.restore()
 }
 function returnToKitchen(g,image,time,still){
  doll(g,image,pose(Math.max(.55,time-.65),still))
 }
 return {pose,draw,returnToKitchen}
})()
if(typeof module!=='undefined')module.exports=Opening
