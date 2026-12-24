const Route=(()=>{
 // Map coordinates are half-resolution. Sample each road once for both paint and travel.
 const stops=[[42,181],[142,164],[235,181],[353,161],[286,112],
              [177,109],[70,111],[38,51],[153,43],[311,53],[365,101]]
 const bends=[
  [77,201,112,155],[175,173,188,197],[284,156,317,191],
  [373,127,315,139],[249,136,224,107],[142,123,109,119],
  [22,116,12,80],[80,31,110,62],[207,68,261,30],[351,44,382,66]
 ]
 const road=[{x:42,y:181,d:0}]
 const distances=[0]
 bends.forEach(([a,b,c,e],i)=>{
  const [x0,y0]=stops[i],[x1,y1]=stops[i+1]
  for(let j=1;j<=80;j++){
   const t=j/80,u=1-t
   const curve=(p,q,r,s)=>u*u*u*p+3*u*u*t*q+3*u*t*t*r+t*t*t*s
   const x=curve(x0,a,c,x1),y=curve(y0,b,e,y1),prev=road[road.length-1]
   road.push({x,y,d:prev.d+Math.hypot(x-prev.x,y-prev.y)})
  }
  distances.push(road[road.length-1].d)
 })

 function create(fromStage,toStage){
  const d=distances[fromStage-1],goal=distances[toStage-1]
  const direction=goal<d?-1:1
  return {d,goal,time:0,walked:0,facing:direction,direction,lag:24*direction}
 }
 function redirect(m,stage){
  const goal=distances[stage-1]
  if(goal===undefined)return
  m.goal=goal
  m.direction=Math.sign(goal-m.d)||m.direction
 }
 function position(d){
  const i=road.findIndex(p=>p.d>=d)
  if(i<=0)return road[0]
  const a=road[i-1],b=road[i],t=(d-a.d)/(b.d-a.d)
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
 }
 function step(m,dt){
  m.time+=dt
  // Ease through a reversal instead of teleporting Mochi to the other side.
  const shift=24*m.direction-m.lag
  m.lag+=Math.sign(shift)*Math.min(Math.abs(shift),dt*120)
  const left=m.goal-m.d
  if(!left)return true
  const before=position(m.d)
  const travel=Math.min(Math.abs(left),dt*98)
  m.walked+=travel
  m.d=travel===Math.abs(left)?m.goal:m.d+Math.sign(left)*travel
  const dx=position(m.d).x-before.x
  if(dx)m.facing=Math.sign(dx)
  return m.d===m.goal
 }
 function skip(m){m.d=m.goal;m.lag=24*m.direction}
 function trail(m){
  // Facing changes at hairpin bends; road direction only changes on a new trip.
  const d=Math.max(0,Math.min(distances.at(-1),m.d-m.lag))
  const {x,y}=position(d)
  return {x,y}
 }
 function pick(x,y,highestUnlocked,standing){
  const i=stops.findIndex(([a,b])=>Math.hypot(x-2*a,y-2*b)<=26||
   (Math.abs(x-2*a)<=27&&y-2*b>=19&&y-2*b<37))
  if(i>=0)return i<highestUnlocked?i+1:null
  if(standing>=1&&standing<=highestUnlocked){
   const [a,b]=stops[standing-1]
   if(Math.abs(x-2*a)<=24&&y>=2*b-68&&y<=2*b-20)return standing
  }
  return null
 }

 const ink='#512749',cream='#fff6d6',white='#fffaff',gold='#ffca45'
 const berry=['#a12d59','#ee4466','#ff8590']
 const mint=['#16656c','#29bc92','#93f287']
 const grape=['#653680','#aa63d7','#ec9df7']
 const lemon=['#b95943','#ffa737','#fff078']
 const sky=['#375dab','#52c8ed','#b6ffff']
 const round=Math.round
 function brush(g){
  function box(x,y,w,h,color){
   g.fillStyle=color
   g.fillRect(round(x),round(y),w,h)
  }
  function oval(x,y,w,h,color){
   for(let j=-h;j<=h;j++){
    const r=round(w*Math.sqrt(1-(j/(h+.35))**2))
    box(x-r,y+j,2*r+1,1,color)
   }
  }
  function gem(x,y,w,h,[edge,base,light]){
   oval(x,y,w,h,edge)
   oval(x,y-1,w-1,h-1,base)
   oval(x-1,y-2,w-2,h-2,light)
   box(x-round(w/2),y-round(h/2),2,2,white)
  }
  return {box,oval,gem}
 }

 function paint(g){
  const {box,oval,gem}=brush(g)
  let seed=72
  function rand(n){
   seed=seed*16807%2147483647
   return seed%n
  }
  // Soda sea and the sunset behind the high islands.
  box(0,0,400,225,'#279fc3')
  for(let i=0;i<360;i++)box(rand(400),rand(225),2+rand(10),1,i%3?'#59dece':'#1b87b6')
  ;['#8774d6','#b38bea','#e499da','#ffb6c8','#ffdfb4'].forEach((color,i)=>box(0,i*15,400,15,color))
  function cloud(x,y,w){
   for(const [dx,dy,r] of [[-w,0,7],[w,0,8],[0,-3,w],[7,-6,8]]){
    oval(x+dx,y+dy,r,6,'#dc96d9')
    oval(x+dx,y+dy-2,r,6,'#ffdbeb')
    oval(x+dx-1,y+dy-4,r-2,4,white)
   }
  }
  for(let i=0;i<14;i++)cloud(rand(400),rand(65),5+rand(10))
  for(let i=0;i<46;i++)box(rand(400),rand(42),2,1,cream)

  // Layered sponge cliffs, with a scalloped frosting rim.
  function island(x,y,w,h,top,rim){
   for(const [dy,pad,color] of [[8,2,'#245785'],[6,1,'#90445c'],[4,1,'#d8795a'],
    [3,0,'#ffd47a'],[1,1,rim],[0,0,cream],[-1,-2,top]]){
    oval(x,y+dy,w+pad,h+pad,color)
   }
   for(let i=0;i<w*h/48;i++){
    const a=rand(w*2)-w,b=rand(h*2)-h
    if((a/w)**2+(b/h)**2<.83)box(x+a,y+b,1+rand(3),1,i%3?rim:cream)
   }
  }
  island(196,140,195,66,'#97da68','#49ad73')
  island(84,167,84,36,'#b7e962','#69bb52')
  island(206,174,101,30,'#ffb2aa','#e57b94')
  island(331,158,72,38,'#57d995','#279f80')
  island(87,101,79,27,'#ffb45b','#de704b')
  island(207,99,76,29,'#99ebf6','#52add8')
  island(319,99,69,30,'#f4b66c','#bc6355')
  island(222,42,160,24,'#ce8fe9','#9455bd')
  for(let i=0;i<8;i++)cloud(4+i*13,58+rand(7),10)
  cloud(45,46,17)
  cloud(19,47,11)
  cloud(72,46,14)

  function tree(x,y,p,h=9){
   oval(x,y,7,2,'#247360')
   box(x-2,y-9,5,9,ink)
   box(x-1,y-8,2,7,'#ed9253')
   gem(x,y-h-3,6,h,p)
   box(x-4,y-h-3,1,3,cream)
  }
  function cane(x,y){
   box(x-2,y-17,5,18,berry[0])
   oval(x+3,y-17,5,5,berry[0])
   oval(x+3,y-17,4,4,cream)
   box(x-1,y-17,3,17,cream)
   for(let j=0;j<4;j++){
    box(x-1,y-3-j*4,2,2,berry[1])
    box(x+1,y-4-j*4,1,2,berry[1])
   }
   box(x+3,y-21,2,3,berry[1])
   box(x+2,y-17,3,5,berry[0])
  }
  function flag(x,y){
   box(x,y-9,1,10,ink)
   box(x+1,y-9,8,4,berry[0])
   box(x+1,y-9,6,3,berry[1])
   box(x+1,y-9,5,1,berry[2])
  }
  // Cotton candy balloons.
  for(const [x,y,p] of [[13,19,sky],[69,17,berry],[91,27,grape]]){
   box(x-3,y+5,1,9,ink);box(x+3,y+5,1,9,ink)
   box(x-3,y+13,7,4,ink);box(x-2,y+13,5,3,gold)
   gem(x,y,9,11,p)
   oval(x,y,4,10,cream);oval(x,y,2,10,p[1])
  }
  // Chocolate factory.
  for(const x of [181,195,212]){
   cloud(x+7,9,5)
   box(x-4,10,9,24,ink)
   for(let i=0;i<5;i++)box(x-3,11+4*i,7,4,i%2?cream:'#c55452')
   box(x-5,10,11,3,ink)
   box(x-4,10,9,2,'#f59264')
  }
  for(const x of [171,188,205]){
   box(x,28,18,15,ink);box(x+1,29,16,12,'#965052')
   for(let i=0;i<8;i++)box(x+2*i,28-i,2,i+2,ink)
   for(let i=0;i<7;i++)box(x+2*i+2,29-i,2,i+1,'#db7d54')
   for(let i=0;i<3;i++){
    box(x+2+i*5,32,4,7,ink);box(x+3+i*5,33,2,4,gold)
   }
  }
  // The Sugar King's striped turrets and crown.
  function turret(x,y,h,w){
   box(x-w,y-h,2*w+1,h,ink)
   box(x-w+1,y-h,2*w-1,h-2,'#e685b4')
   box(x-w+2,y-h,w+1,h-2,cream)
   for(let i=0;i<=w+2;i++){
    box(x-i,y-h-2*w-5+i*2,i*2+1,2,ink)
    if(i)box(x-i+1,y-h-2*w-5+i*2,i*2-1,2,i%3?berry[1]:white)
   }
   box(x-w-2,y-h,2*w+5,2,ink);box(x-w-1,y-h,2*w+3,1,gold)
   oval(x,y-h+7,2,4,ink);box(x-1,y-h+5,2,4,gold)
  }
  for(const x of [262,289,333,365]){
   const h=x===289||x===333?23:16
   flag(x,44-h-11);turret(x,45,h,5)
  }
  box(267,31,98,15,ink);box(268,32,96,12,'#ffcda7')
  for(let x=269;x<364;x+=6){
   box(x,29,4,5,cream);box(x,38,3,4,berry[0])
  }
  turret(348,48,26,9)
  for(const x of [337,359])turret(x,49,15,5)
  oval(348,45,5,7,ink);box(343,45,11,4,ink)
  for(let j=0;j<3;j++){
   const x=340+j*8
   box(x,6,2,8,gold);oval(x,6,2,2,ink);oval(x,6,1,1,gold)
  }
  box(340,11,18,4,ink);box(341,11,16,3,gold);box(347,11,3,3,berry[1])

  // Chocolate rapids with wafer banks.
  for(let y=64;y<139;y++){
   const x=round(331+13*Math.sin(y/9))
   box(x-16,y,33,1,'#f9da84');box(x-14,y,29,1,'#783544')
   box(x-11,y,21,1,'#a65341');box(x-9,y,2,1,'#ed9356')
   if(y%4===0)box(x+rand(12)-5,y,5,1,'#ffbc70')
  }
  for(let j=0;j<10;j++)tree(358+rand(30),82+rand(34),lemon,5)
  for(const x of [303,364]){
   box(x,85,13,21,ink)
   for(let j=0;j<6;j++){
    const a=x+1+j%2*6,b=86+Math.floor(j/2)*6
    box(a,b,5,5,'#974844');box(a,b,5,1,'#f39160');box(a,b,1,4,'#d66e51')
   }
  }
  function peak(x,y,h,ice){
   const [dark,shade,face,glaze,shine]=ice?
    ['#4c4d9e','#657dd2','#82dfff','#d9faff',white]:
    ['#833044','#b54836','#ee7836','#ffb112','#fff576']
   for(let j=0;j<h;j++){
    const r=6+Math.floor(j*.7+Math.sin(j*.4))
    box(x-r,y+j,r*2+1,1,dark)
    box(x-r+2,y+j,r+round(j*.24),1,shade)
    box(x-r+2,y+j,r-round(j*.21),1,face)
    for(let k=-r+1;k<r;k++){
     const drip=Math.sin(k*.47)*4+Math.cos(k*.77)*3
     if(j<8+drip||(!ice&&Math.abs(k+round(j*.42)+round(Math.sin(j/3)*2))<3))
      box(x+k,y+j,1,1,j<4+drip?shine:glaze)
    }
   }
   oval(x,y,6,2,glaze);oval(x,y,5,1,ice?white:dark)
  }
  peak(135,74,24,false);peak(108,61,42,false)
  for(let i=0;i<9;i++)box(99+rand(17),54+rand(6),2,2,i%2?gold:'#ff5a24')
  for(const [x,y] of [[45,93],[57,89],[67,98],[129,106],[143,103]]){
   gem(x,y,5,4,lemon)
   box(x-3,y,7,1,'#e78036')
  }
  peak(248,71,29,true);peak(200,75,23,true);peak(222,62,42,true)
  for(const [x,y,p] of [[215,65,berry],[230,65,mint],[222,56,lemon]]){
   gem(x,y,9,8,p)
   for(let i=0;i<4;i++)oval(x-6+i*4,y+5,2,2,p[2])
  }
  oval(223,46,3,3,berry[0]);box(223,41,1,4,ink)
  for(const x of [153,161,259,267])tree(x,99+rand(9),sky,7)
  // Strawberry Lake.
  oval(77,151,47,22,'#519b53');oval(77,150,46,21,cream)
  oval(77,150,44,20,'#1685bd');oval(77,153,42,17,'#38cddb')
  for(let i=0;i<35;i++)box(46+rand(58),143+rand(21),rand(5)+2,1,'#9dfaf1')
  function strawberry(x,y){
   for(let j=0;j<15;j++){
    const r=j<4?5+j:Math.max(1,round((15-j)*.77))
    box(x-r,y+j,2*r+1,1,berry[0])
    box(x-r+1,y+j,2*r-1,1,berry[1])
    if(r>4)box(x-r+1,y+j,3,1,berry[2])
    if(j%3===1)for(let k=2-r;k<r;k+=4)box(x+k,y+j,1,2,cream)
   }
   for(let i=-1;i<2;i++)gem(x+i*4,y-Math.abs(i),3,3,mint)
  }
  for(const [x,y] of [[20,145],[60,134],[87,149],[110,133],[18,172],[118,180]])strawberry(x,y)
  for(let i=0;i<6;i++){
   for(let j=0;j<10;j++){
    const x=148+j*7,y=155+i*5
    if((i+j)%2===0&&Math.abs(x-180)+Math.abs(y-163)<32)box(x,y,7,5,'#ffd2b5')
   }
  }
  // Candy Waltz pavilion.
  for(const x of [151,194])cane(x,153)
  box(159,133,29,21,ink);box(161,135,25,18,grape[0])
  for(let i=0;i<4;i++)box(161+i*8,134,2,19,cream)
  for(let i=0;i<14;i++){
   box(173-i,122+i,2*i+1,1,berry[0])
   for(let j=-i+1;j<i;j++)box(173+j,122+i,1,1,Math.abs(j)<i*.3?cream:berry[1])
  }
  flag(173,123)
  for(let j=0;j<6;j++)oval(161+j*5,136,2,2,j%2?cream:gold)
  box(156,153,35,3,ink);box(156,153,35,1,gold)
  for(const [x,y] of [[138,147],[207,152],[194,169]]){
   oval(x,y,3,2,ink);box(x+2,y-9,2,9,ink);box(x+3,y-9,4,3,ink)
  }
  // Macaron Tower.
  for(let i=0;i<5;i++){
   const p=[grape,mint,berry,lemon,sky][i],w=16-i,y=159-i*7,x=246+i%2*2
   gem(x,y,w,6,p);box(x-w,y-1,2*w+1,4,p[0]);box(x-w+1,y,2*w-1,2,cream)
  }
  for(const [x,y] of [[219,161],[270,151],[278,159]])gem(x,y,5,5,berry)
  // Gummy Forest and the foreground fringe.
  for(let i=0;i<26;i++){
   const x=289+rand(110),y=138+Math.floor(i/3)*6,h=6+rand(7)
   if(x>368||y>151&&y<167&&x<339)tree(x,y,[mint,grape,berry,lemon][i%4],h)
  }
  for(const x of [299,321,381]){
   const y=x===381?128:153
   for(const s of [-1,1])gem(x+s*5,y-6,3,4,mint)
   gem(x,y,8,8,mint)
   for(const s of [-1,1])box(x+s*3,y-2,1,3,ink)
   box(x-1,y+2,3,1,ink)
  }
  for(let i=0;i<58;i++)tree(rand(400),210+rand(23),[mint,mint,sky,grape][i%4],5+rand(9))
  for(const x of [5,67,131,240,369])cane(x,217)
  for(let i=0;i<45;i++){
   const x=rand(394),y=185+rand(33)
   box(x,y,3,1,cream);box(x+1,y-1,1,3,cream);box(x+1,y,1,1,berry[1])
  }
 }

 const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717']
 function landscape(g,limit){
  paint(g)
  const {oval,box}=brush(g)
  const end=distances[limit-1]??-1
  for(const [r,open,locked] of [[5,'#973f51','#694466'],[4,cream,'#eacdd5'],[3,gold,'#b28aa9']]){
   for(const p of road)oval(round(p.x),round(p.y),r,r,p.d<=end?open:locked)
  }
  for(let d=0;d<distances.at(-1);d+=7){
   const p=position(d)
   box(p.x-1,p.y-1,3,2,d<=end?cream:'#725477')
  }
  stops.forEach(([x,y],i)=>{
   const open=i<limit
   oval(x,y+2,11,10,ink);oval(x,y,11,10,ink)
   oval(x,y,10,9,open?'#ed8041':'#72618e')
   oval(x,y-1,10,8,open?gold:'#aaa1c8')
   oval(x,y,8,7,i===10?'#4a1029':open?cream:'#514566')
   box(x-6,y-7,4,1,white)
   const label=String(i+1)
   if(i===10){
    for(const dx of [-4,2])box(x+dx,y-5,3,10,open?'#ff6562':white)
    return
   }
   if(i===9){
    box(x-5,y-5,2,10,open?ink:white)
    box(x-6,y-4,1,2,open?ink:white)
   }
   ;[...label].forEach((digit,k)=>{
    if(i===9&&!k)return
    for(let row=0;row<5;row++)for(let col=0;col<3;col++){
     if(digits[digit][row]&(4>>col))
      box(x-3+k*3+col*2,y-5+row*2,2,2,open?ink:white)
    }
   })
   if(!open){
    oval(x+8,y+5,3,4,ink);oval(x+8,y+5,1,2,white)
    box(x+4,y+5,9,7,ink);box(x+5,y+6,7,5,'#c3b6dc');box(x+8,y+7,1,3,ink)
   }
  })
 }

 // Keep direction markers clear of the numbered stops and their stars.
 const signs=[]
 for(let d=0;d<distances.at(-1);d+=21){
  const p=position(d),q=position(d+2)
  const x=round(p.x*2),y=round(p.y*2)
  if(stops.some(([a,b])=>Math.abs(x-2*a)<35&&y-2*b>-29&&y-2*b<44))continue
  const dx=q.x-p.x,dy=q.y-p.y
  const horizontal=Math.abs(dx)>=Math.abs(dy)
  signs.push({x,y,d,u:horizontal?Math.sign(dx):0,v:horizontal?0:Math.sign(dy)})
 }
 function drawSigns(box,m){
  for(const {x,y,d,u,v} of signs){
   if((d-m.d)*m.direction<10||(m.goal-d)*m.direction<0)continue
   for(const pad of [1,0])for(let i=-2;i<=2;i++){
    const tip=(1-Math.abs(i))*m.direction
    box(x+2*(u*tip-v*i)-1-pad,y+2*(v*tip+u*i)-1-pad,
     3+2*pad,3+2*pad,pad?ink:'#ff5274')
   }
  }
 }

 let cached,unlocked
 function draw(g,m,highestUnlocked,poses,mastery,cleared,companion,scarf=false){
  g.save()
  g.imageSmoothingEnabled=false
  if(typeof document!=='undefined'){
   if(!cached||unlocked!==highestUnlocked){
    cached=document.createElement('canvas')
    cached.width=400;cached.height=225
    landscape(cached.getContext('2d'),highestUnlocked)
    unlocked=highestUnlocked
   }
   g.drawImage(cached,0,0,800,450)
  }else{
   g.save();g.scale(2,2);landscape(g,highestUnlocked);g.restore()
  }
  const {box,oval}=brush(g)
  for(const [x,y] of [[104,311],[201,286],[449,141],[714,37],[251,36],[76,26],[522,74],[594,290]]){
   const r=round(2+2*Math.sin(m.time*4+x))
   box(x-r,y,2*r+2,2,white);box(x,y-r,2,2*r+2,white)
  }
  if(mastery)stops.slice(0,highestUnlocked).forEach(([x,y],i)=>{
   Mastery.row(g,x*2,y*2+27,Mastery.marks(i<cleared,mastery[i]))
  })
  const p=position(m.d),x=round(p.x*2),y=round(p.y*2)
  const walking=m.d!==m.goal
  const frame=walking?Math.floor(m.walked/6)%8:m.time%3.4>3.25?10:8+Math.floor(m.time*2)%2
  if(walking){
   drawSigns(box,m)
   const goal=position(m.goal)
   const cx=round(goal.x*2),cy=round(goal.y*2)-30
   g.save()
   g.globalAlpha=Math.min(1,Math.abs(m.goal-m.d)/36)
   for(let i=0;i<6;i++){
    const w=12-i*2
    box(cx-w-2,cy-14+2*i,w*2+4,6,ink)
   }
   for(let i=0;i<6;i++){
    const w=12-i*2
    box(cx-w,cy-13+2*i,w*2,3,gold)
   }
   g.restore()
  }else{
   const r=25+round(2*Math.sin(m.time*5))
   for(const s of [-1,1])for(let j=0;j<5;j++)
    box(x+s*(r+j*2)-1,y-j*2,2,j*4+2,j===4?ink:cream)
  }
  if(companion){
   const dog=trail(m)
   const gap=Math.abs(m.d-(m.lag>0?0:distances.at(-1)))
   const dx=round(dog.x*2)-Math.sign(m.lag)*Math.max(0,round(Math.abs(m.lag)*1.75-gap*2))
   const dy=round(dog.y*2)-20+round(25*(1-Math.abs(m.lag)/24))
   // Use the local road tangent rather than flipping as Taro rounds a bend.
   const ahead=position(Math.max(0,Math.min(distances.at(-1),m.d-m.lag+4*m.direction)))
   const face=Math.sign(walking?ahead.x-dog.x:x-dx)||m.direction
   oval(dx,dy,13,3,'#51274988')
   companion.draw(g,{x:dx,face,running:walking,time:m.time,
    cheer:0,cooldown:0,wag:walking?m.walked*.25:m.time*9},dy,1,false,scarf)
  }
  oval(x,y-22,15,3,'#51274988')
  g.translate(x,y-20)
  if(m.facing>0)g.scale(-1,1)
  if(poses&&poses[frame])g.drawImage(poses[frame],-24,-48,48,48)
  g.restore()
 }
 return {create,redirect,step,draw,pick,skip,trail}
})()
if(typeof module!=='undefined')module.exports=Route
