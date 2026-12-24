'use strict'
const Worlds = (() => {
 const cache = new Map()
 const palettes = [
  // Sky, haze, distant silhouette, floor edge, tile, shadow, trim
  ['#82ddcf','#fff6b9','#afe6ad','#306969','#51b787','#38867a','#d4fb82'],
  ['#ffad93','#ffe5b3','#efb58c','#592e47','#a45a48','#743847','#ffc680'],
  ['#8cceff','#ffeffb','#c6d5fa','#625b9d','#aaa8e4','#8682cc','#e2ffff'],
  ['#a96a99','#ffd292','#ea9583','#462d4d','#874357','#5c324e','#ffb541'],
  ['#9e9bea','#ffe3ea','#edc4ed','#855998','#dc95c9','#b477bb','#fff4fb'],
  ['#77afbd','#ffe5bb','#b6c6be','#3f3851','#84606a','#594356','#ffc263'],
  ['#8971c3','#ffd8cc','#d5a5d4','#542f6a','#97568f','#773e80','#ffe080']
 ]
 const cream = '#fff5d8'
 function canvas(){
  const c = document.createElement('canvas')
  c.width = 267
  c.height = 150
  return c
 }
 function brush(ctx){
  function box(x,y,w,h,color){
   ctx.fillStyle = color
   ctx.fillRect(Math.floor(x),Math.floor(y),w,h)
  }
  function oval(x,y,w,h,color){
   for(let i=-h;i<=h;i++){
    const r = Math.round(w*Math.sqrt(1-(i/(h+.3))**2))
    box(x-r,y+i,2*r+1,1,color)
   }
  }
  return {box,oval}
 }
 function scenery(stage,p){
  const layer = canvas()
  const ctx = layer.getContext('2d')
  const {box,oval} = brush(ctx)
  const [sky,haze,far,edge,tile,shadow,trim] = p
  box(0,0,267,125,sky)
  for(let y=0;y<125;y+=3){
   ctx.globalAlpha = Math.min(1,y/96)
   box(0,y,267,3,haze)
  }
  ctx.globalAlpha = 1
  ctx.globalAlpha = .32
  for(let x=6;x<267;x+=53){
   const y = 26+x%34
   oval(x,y,21,3,cream)
   oval(x-5,y-4,9,6,cream)
   oval(x+6,y-2,8,4,cream)
  }
  ctx.globalAlpha = 1
  for(let x=0;x<300;x+=23){
   const h = 25+x%31
   if(stage===6 || stage===7){
    for(let i=0;i<h;i++){
     box(x-i,125-h+i,2*i+1,1,far)
     if(stage===6 && i<9) box(x-i,125-h+i,2*i+1,1,cream)
    }
   }else if(stage>=9){
    box(x-13,125-h,23,h,far)
    if(stage===10){
     for(let i=0;i<20;i++) box(x-2-(i>>1),105-h+i,1+2*(i>>1),1,far)
    }else box(x-8,111-h,6,15,far)
    for(let j=0;j<3;j++) box(x-10+j*7,130-h,3,6,haze)
   }else oval(x,125,24,h,far)
  }
  if(stage===5 || stage===7){
   box(0,99,267,26,stage===5?'#b76d56':'#ff8247')
   for(let i=0;i<52;i++){
    box(i*71%267,99+i*13%25,4+i%14,1,i%3?trim:shadow)
   }
  }
  if(stage===8){
   // A pastel rainbow bridge sinking into the cloud bank.
   const bands = ['#ffafca','#ffcfaf','#fff2cb','#abe5df','#c5c1fb']
   for(const [i,color] of bands.entries()){
    const radius = 110-5*i
    oval(91,139,radius,radius-31,color)
   }
   oval(91,139,85,54,haze)
   for(let x=0;x<290;x+=16){
    oval(x,125,19,10+x%13,cream)
    oval(x,130,19,11+x%13,far)
   }
  }
  landmarks(stage,box,oval,p)
  box(0,125,267,25,edge)
  for(let row=0;row<2;row++){
   for(let x=-row*13;x<267;x+=27){
    const y = 129+row*11
    box(x,y,26,10,shadow)
    box(x,y,25,8,tile)
    box(x+1,y,21,1,trim)
    box(x+2,y+2,3,1,trim)
    box(x+20,y+5,3,2,shadow)
   }
  }
  box(0,126,267,2,trim)
  return layer
 }
 function landmarks(stage,box,oval,p){
  const [,,far,ink,tile,shade,gold] = p
  function jelly(x,y,w,h,base,light){
   oval(x,y,w,h,ink)
   oval(x,y-1,w-1,h-2,base)
   oval(x,y-3,w-2,h-4,light)
   oval(x-3,y-h+4,2,1,cream)
  }
  function bar(x,y){
   box(x,y,14,17,ink)
   box(x+1,y+1,12,14,shade)
   box(x+1,y+1,11,2,'#ea9760')
   box(x+1,y+3,2,10,tile)
   box(x+4,y+4,7,8,tile)
  }
  if(stage===10){
   // Inlaid crown over the distant palace gate.
   oval(133,112,27,41,far)
   box(106,110,55,15,far)
   for(let i=-17;i<=17;i++){
    const h = Math.max(17-Math.abs(i),Math.abs(i)-3)
    box(133+i,96-h,1,h,gold)
   }
   box(116,98,35,3,gold)
   oval(133,90,3,4,tile)
  }
  for(const x of [17,249]){
   const side = x===17?1:-1
   switch(stage){
    case 4:
     box(x-6,50,12,75,ink)
     box(x-4,50,6,75,'#b87461')
     for(let i=0;i<6;i++) box(x-3+i%3,80+i*7,2,4,'#f7af77')
     for(const [dx,y] of [[-15,52],[14,56],[0,33]]){
      oval(x+dx,y,19,23,ink)
      oval(x+dx,y-2,18,20,tile)
      oval(x+dx-6,y-12,6,4,gold)
      oval(x+dx-8,y-13,3,2,cream)
      for(let i=0;i<4;i++) box(x+dx+9-i*4,y+8+i%2*3,2,2,shade)
     }
     for(let i=0;i<5;i++) oval(x-24+i*13,123,11,8+i%3*3,shade)
     // Translucent gummy bears with round ears and mitten paws.
     {
      const a = x+side*17
      const colors = side>0?['#c83477','#ff7994']:['#ae6a24','#ffbd36']
      jelly(a,112,9,12,...colors)
      for(const d of [-1,1]){
       jelly(a+d*7,91,5,5,...colors)
       jelly(a+d*9,111,4,6,...colors)
       jelly(a+d*6,120,5,5,...colors)
      }
      jelly(a,99,11,10,...colors)
      for(const d of [-1,1]) box(a+d*4,98,2,3,ink)
      oval(a,103,4,2,cream)
      box(a-1,101,3,2,ink)
     }
     break
    case 5:
     for(let j=0;j<4;j++){
      for(let i=j%3;i<5;i++) bar(x-24+14*j,27+17*i)
     }
     box(x-13,49,27,65,ink)
     box(x-11,49,20,65,tile)
     box(x-7,49,5,65,'#cc7751')
     oval(x,49,16,6,ink)
     oval(x,48,15,4,tile)
     oval(x-3,47,8,1,gold)
     oval(x,115,24,6,shade)
     for(let i=0;i<6;i++) oval(x-15+i*6,112+i%2*3,6,4,gold)
     for(let i=0;i<4;i++) bar(x-29+14*i,117+i%2*3)
     break
    case 6:
     for(let i=0;i<61;i++){
      const w = 26-Math.floor(i/3)
      box(x-w,64+i,w*2,1,'#9d5965')
      for(let j=-w+2;j<w-2;j++){
       const ridge = (i+j)%10===0 || (i-j)%10===0
       box(x+j,64+i,1,1,ridge?'#bd744e':j<6?'#ffcf83':'#e5965c')
      }
     }
     jelly(x,65,27,21,'#52b7bc','#9ff2d3')
     jelly(x,48,21,18,'#dd628b','#ffacc5')
     oval(x,39,17,8,cream)
     for(let i=0;i<5;i++) oval(x-12+i*6,44,3,3+i%3*2,cream)
     for(let i=0;i<9;i++) box(x+i,26-i,2,2,ink)
     jelly(x,28,6,6,'#bd2157','#ff4774')
     for(let i=0;i<13;i++) box(x-16+i*7%32,55+i*11%19,3,2,[ink,cream,'#ed708a'][i%3])
     for(let i=0;i<5;i++) oval(x-20+i*14,125,15,8+i%2*5,gold)
     break
    case 7:
     for(let i=0;i<69;i++){
      box(x-12-i,56+i,25+i*2,1,ink)
      box(x-9,56+i,16+i,1,shade)
     }
     for(let i=0;i<64;i++){
      const dx = Math.round(Math.sin(i*.19)*3)
      box(x+dx-6,56+i,12,1,'#ef592d')
      box(x+dx-4,56+i,6,1,gold)
      box(x+dx-3,56+i,2,1,cream)
      box(x+side*(9+(i>>1)),56+i,3,1,'#fa7334')
     }
     for(let j=0;j<5;j++) oval(x-15+j*7,57,4,4+j%3*3,gold)
     oval(x,55,16,5,gold)
     oval(x,54,12,2,cream)
     for(let i=0;i<6;i++){
      oval(x-18+i*12,124,10,5+i%3*3,ink)
      box(x-20+i*12,119-i%3*3,6,1,gold)
     }
     break
    case 8:
     box(x-2,55,5,70,cream)
     for(let i=0;i<6;i++) box(x-2,82+i*6,5,3,shade)
     for(let i=0;i<4;i++){
      const y = 32+i*12
      oval(x,y,12+i*5,13,shade)
      oval(x,y-2,11+i*5,12,side>0?'#ffa7cf':'#8de5ef')
      oval(x-4-i*3,y-6,6,3,cream)
     }
     for(const d of [-1,1]) oval(x+d*7,86,8,5,shade)
     oval(x,86,4,4,gold)
     for(let i=0;i<5;i++) oval(x-23+i*14,125,13,10+i%3*5,cream)
     break
    case 9:
     box(x-8,23,16,98,ink)
     for(let i=24;i<95;i+=14) box(x-7,i,14,7,gold)
     box(x-22,78,44,47,shade)
     for(let j=0;j<3;j++){
      bar(x-20+j*14,81)
      box(x-16+j*14,85,6,9,gold)
     }
     for(const y of [20,29,65,74,99,118]){
      box(x-12,y,24,5,ink)
      box(x-11,y+1,22,2,gold)
     }
     box(x+side*20-4,63,9,62,ink)
     box(x+side*20-2,64,5,61,gold)
     box(x-20+(side>0?20:0),63,21,7,ink)
     box(x-20+(side>0?20:0),64,21,2,gold)
     break
    case 10:
     box(x-12,42,24,83,ink)
     box(x-9,42,18,83,tile)
     for(let i=0;i<38;i++) box(x-(i>>1),9+i,1+2*(i>>1),1,shade)
     box(x-19,47,39,4,gold)
     for(let i=0;i<5;i++){
      box(x-3-i*3,16+i*7,7+i*6,2,gold)
      box(x-12,55+i*14,24,3,shade)
     }
     oval(x,67,5,10,ink)
     oval(x,67,3,8,gold)
     box(x-5,66,11,2,ink)
     box(x-1,58,2,18,ink)
     oval(x,10,4,5,gold)
     box(x-20,86,41,4,gold)
     for(let i=0;i<3;i++){
      box(x-18+i*14,80,9,7,shade)
      box(x-18+i*14,80,9,2,gold)
     }
     for(let i=0;i<35;i++){
      const w = Math.min(9,34-i)
      box(x-w,90+i,2*w+1,1,gold)
      if(w>1) box(x-w+1,90+i,2*w-1,1,'#bd2965')
     }
     for(let i=-6;i<=6;i++) box(x-4+Math.abs(i>>1),103+i,9-2*Math.abs(i>>1),1,gold)
   }
  }
 }
 function animate(ctx,stage,t,p){
  const {box,oval} = brush(ctx)
  const [,,,ink,tile,shade,gold] = p
  for(const x of [17,249]){
   const side = x===17?1:-1
   const phase = t+(side>0?0:3)
   if(stage===9){
    const cx = x+side*19
    for(let i=0;i<8;i++){
     const a = i*Math.PI/4+side*t
     box(cx+12*Math.cos(a)-2,104+12*Math.sin(a),5,5,ink)
    }
    oval(cx,106,12,12,ink)
    oval(cx,106,10,10,gold)
    oval(cx,106,8,8,shade)
    for(let i=0;i<4;i++){
     const a = i*Math.PI/2+side*t
     oval(cx+5*Math.cos(a),106+5*Math.sin(a),2,2,gold)
    }
    oval(cx,106,2,2,ink)
   }
   for(let i=0;i<8;i++){
    const u = (phase*.5+i/8)%1
    const dx = x+side*(i*19%46-7)+3*Math.sin(phase+i)
    switch(stage){
     case 4:
     case 10: {
      const y = 113-u*87
      const r = Math.round(1+Math.sin(phase*3+i*7))
      box(dx-r,y,2*r+1,1,gold)
      box(dx,y-r,1,2*r+1,cream)
      break
     }
     case 5:
      box(x-9+i*11%18,54+u*49,2,4+i%3,i%2?gold:shade)
      box(x+side*(23+u*75),102+i*7%20,8,1,gold)
      break
     case 6:
      box(dx,10+u*97,2,2,cream)
      break
     case 7: {
      const a = x+(i%2?1:-1)*u*(20+i*4)
      const y = 53-u*(1-u)*(100+i*10)
      oval(a,y,2,2,'#f56a31')
      box(a-1,y-1,2,2,gold)
      break
     }
     case 8:
      if(i===0){
       const a = x+side*34
       const y = 37+4*Math.sin(phase)
       box(a-4,y+15,9,6,shade)
       for(const d of [-1,1]) box(a+d*3,y+9,1,7,shade)
       oval(a,y,10,12,shade)
       oval(a,y-1,9,11,tile)
       oval(a,y-1,4,11,cream)
      }
      break
     case 9:
      oval(x+side*u*12,17-u*24,2+i%3,2+i%3,cream)
      break
    }
   }
  }
 }
 const midnight = '#25204f', brass = '#e99962', lamp = '#ffe597'
 function lakeside(){
  const layer = canvas()
  const ctx = layer.getContext('2d')
  const {box,oval} = brush(ctx)
  box(0,0,267,90,'#202059')
  for(let y=0;y<90;y+=3){
   ctx.globalAlpha = y/90
   box(0,y,267,3,'#e089b4')
  }
  ctx.globalAlpha = 1
  for(let i=0;i<93;i++){
   const x = 3+i*71%261, y = 3+(i*i*13+i*3)%55
   box(x,y,1,1,i%3?'#ada6ed':cream)
   if(i%13===0){
    box(x-1,y,3,1,cream)
    box(x,y-2,1,5,cream)
   }
  }
  ctx.globalAlpha = .12
  for(const r of [26,21,18]) oval(94,34,r,r,lamp)
  ctx.globalAlpha = 1
  oval(94,34,15,15,lamp)
  oval(93,33,14,14,'#fff8d7')
  for(const [x,y] of [[54,40],[121,47],[163,31],[2,26],[249,36]]){
   oval(x,y,20,1,'#ae83be')
   oval(x-5,y-2,9,3,'#ae83be')
   box(x-18,y+3,25,1,'#eaabbf')
  }
  for(let x=0;x<267;x++){
   const y = Math.round(67+6*Math.sin(x*.052)+3*Math.cos(x*.11))
   box(x,y,1,90-y,'#75599c')
   const h = Math.round(8+4*Math.cos(x*.076))+x*19%5
   box(x,88-h,1,h,'#484882')
  }
  for(let x=0;x<267;x+=4){
   const h = 2+x*13%9
   box(x,89-h,4,h,'#34376d')
   if(x%3) box(x+1,90-h,1,1,brass)
  }
  box(0,88,267,37,'#4067a2')
  for(let y=88;y<125;y++){
   ctx.globalAlpha = (y-88)/40
   box(0,y,267,1,'#212555')
  }
  ctx.globalAlpha = 1
  for(let i=0;i<100;i++) box(i*67%267,89+i*7%35,2+i%10,1,i%2?'#516faa':'#384786')

  // Stagger the gables around a little clock tower.
  for(const [x,w,y] of [[54,8,73],[32,8,55],[15,11,68],[43,9,77],[1,8,78]]){
   const tower = x===32
   box(x-w, y,2*w+1,91-y,midnight)
   box(x-w+2,y,2*w-3,89-y,'#80527e')
   box(x-w+2,y,5,89-y,'#543e77')
   const height = tower?23:w+3
   for(let i=0;i<height;i++){
    const r = Math.floor((w+3)*i/height)
    box(x-r,y-height+i,2*r+1,1,midnight)
    box(x-r+1,y-height+i,r,1,tower?'#4376a0':'#a14573')
    box(x+r,y-height+i,2,1,tower?'#89cada':'#f48b96')
   }
   box(x-w-2,y,2*w+5,1,brass)
   for(let j=y+(tower?15:4);j<87;j+=8){
    for(const d of [-4,2]){
     box(x+d-1,j-1,5,6,midnight)
     box(x+d,j,3,4,lamp)
     box(x+d+1,j,1,4,brass)
    }
   }
   if(tower){
    box(x,26,1,7,midnight)
    oval(x,26,1,1,lamp)
    oval(x,62,6,6,midnight)
    oval(x,62,5,5,lamp)
    box(x,58,1,5,midnight)
    box(x-2,62,3,1,midnight)
   }
  }
  for(const [x,w] of [[0,66],[183,84]]){
   box(x,90,w,5,midnight)
   box(x,90,w,1,'#c27a95')
   for(let i=3;i<w;i+=10) box(x+i,95,2,5,midnight)
  }
  // Lacquered boardwalk with brass star inlays.
  box(0,125,267,25,midnight)
  box(0,126,267,2,'#ffa675')
  for(let row=0;row<3;row++){
   const y = 129+row*7
   for(let x=-row*15;x<267;x+=31){
    box(x,y,30,6,'#583e70')
    box(x,y,30,1,'#996080')
    box(x+4,y+3,14,1,'#704974')
    box(x+27,y+2,1,1,brass)
   }
  }
  for(let x=10;x<267;x+=31){
   oval(x,138,5,5,midnight)
   for(let i=-3;i<=3;i++){
    const r = [3,1,0,0][Math.abs(i)]
    box(x-r,138+i,2*r+1,1,lamp)
   }
  }
  return layer
 }
 function waltz(ctx,t){
  const {box,oval} = brush(ctx)
  for(const x of [12,32,51,94,204,225,246]){
   for(let i=0;i<14;i++){
    const moon = x===94
    const w = moon?17-i:3+i%5
    const dx = Math.round(Math.sin(t*1.6+i*7+x)*4)
    box(x+dx-(w>>1),(moon?89:96)+i*2,w,1,
     moon?(i%3?'#ffcea3':cream):(i%3?'#946690':brass))
   }
  }
  const cx = 225
  oval(cx,86,37,4,midnight)
  oval(cx,84,36,4,brass)
  oval(cx,83,35,3,'#944670')
  // Back riders pass behind the spindle, front riders pass in front.
  for(const front of [false,true]){
   if(front){
    box(cx-4,49,9,35,midnight)
    box(cx-3,49,7,34,brass)
    for(let i=0;i<6;i++) box(cx-3,51+i*5,7,2,lamp)
   }
   for(let i=0;i<6;i++){
    const a = t*.62+i*Math.PI/3+.3
    const depth = Math.sin(a)
    if((depth>=0)!==front) continue
    const x = cx+Math.round(29*Math.cos(a))
    const base = 83+Math.round(3*depth)
    const y = base-12+Math.round(2*Math.sin(t*2+i))
    box(x,52,1,base-52,front?lamp:brass)
    const coat = front?cream:'#ad83ac'
    const mane = front?(i%2?'#ff6386':'#51d5cc'):'#624179'
    const d = front?1:-1
    for(let j=0;j<5;j++){
     box(x+d*(4+j),y+j,2,2,mane)
     box(x-d*(3+(j>>1)),y-3+j,2,5,coat)
    }
    for(const leg of [-1,1]) box(x+leg*4,y+1,2,5,coat)
    oval(x,y,5,2,coat)
    box(x-2,y-2,5,3,mane)
    box(x-d*5,y-8,1,3,coat)
    oval(x-d*5,y-5,3,2,coat)
    box(x-d*6,y-6,1,1,midnight)
    box(x-d*3,y-6,2,4,mane)
   }
  }
  box(cx,21,1,12,brass)
  for(let i=0;i<10;i++) box(cx+1+i,22+(i>>2),1,6-(i>>1),'#ff6988')
  oval(cx,21,1,1,lamp)
  for(let i=0;i<=20;i++){
   const r = 3+Math.floor(36*(i/20)**1.45)
   box(cx-r,31+i,2*r+1,1,midnight)
   for(let j=0;j<7;j++){
    const start = Math.round(j*(2*r+1)/7)
    const end = Math.round((j+1)*(2*r+1)/7)
    box(cx-r+start,31+i,end-start,1,j%2?'#ffca98':'#d44973')
   }
  }
  for(let j=-3;j<=3;j++){
   const x = cx+j*11
   oval(x,52,6,5,midnight)
   oval(x,52,5,4,brass)
   oval(x,51,5,4,'#a93266')
   oval(x,53,1,1,Math.sin(t*3+j)>0?cream:brass)
  }
  box(cx-39,50,79,2,lamp)
 }
 function draw(g,stage,elapsed=0,reduced=false){
  const p = palettes[stage-4]
  if(stage!==2 && !p) return
  if(!cache.has(stage)) cache.set(stage,stage===2?lakeside():scenery(stage,p))
  const frame = buffer || (buffer = canvas())
  const ctx = frame.getContext('2d')
  ctx.drawImage(cache.get(stage),0,0)
  const time = reduced?0:elapsed
  if(stage===2) waltz(ctx,time)
  else animate(ctx,stage,time,p)
  g.save()
  g.imageSmoothingEnabled = false
  // Pin the walkable edge exactly between destination rows 375 and 376.
  g.drawImage(frame,0,0,267,125,0,0,800,376)
  g.drawImage(frame,0,125,267,25,0,376,800,74)
  g.restore()
 }
 let buffer
 return {draw}
})()
if(typeof module !== 'undefined') module.exports = Worlds
