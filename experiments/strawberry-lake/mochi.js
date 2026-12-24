'use strict'
const Mochi = (() => {
 const feet=376, cheerTime=.34
 function create(playerX){
  const side=playerX<120?1:-1
  return {x:playerX+side*78,side,face:-side,running:false,time:0,wag:0,cheer:0,cooldown:0}
 }

 function step(p,dt,playerX){
  // Switch sides only near a boundary, leaving space for Taro's feet.
  if(playerX<120)p.side=1
  if(playerX>680)p.side=-1
  const gap=playerX+p.side*78-p.x
  const travel=Math.min(Math.abs(gap),dt*470)
  p.x+=Math.sign(gap)*travel
  p.running=travel>0
  p.time+=dt
  p.cheer=Math.max(0,p.cheer-dt)
  p.wag+=dt*(p.cheer?34:p.running?24:11)
  if(!p.cheer)p.face=p.running?Math.sign(gap):-p.side
  p.cooldown-=dt
 }
 function assist(p,sweets,boss){
  if(p.cooldown>0)return null

  const y=feet-28
  let target=null, nearest=340
  for(const m of sweets){
   if(m.dead||m.passed||m.x<0||m.x>=800||m.y<0||m.y>=y)continue
   const distance=Math.hypot(m.x-p.x,y-m.y)
   if(distance<nearest){
    target=m
    nearest=distance
   }
  }
  if(!target&&boss&&boss.hp>0&&boss.y<y)target=boss
  if(!target)return null

  p.face=Math.sign(target.x-p.x)||p.face
  const x=p.x+p.face*Math.min(16,Math.abs(target.x-p.x))
  const dx=target.x-x, rise=y-target.y
  // Lead falling candy, keeping even a nearly horizontal shot moving up.
  const fall=target.v||0
  const v=target===boss?560:Math.max(80,Math.min(390,rise*420/Math.max(1,Math.abs(dx))-fall))
  const flight=rise/(v+fall)
  p.cooldown=2
  p.cheer=cheerTime
  const vx=target===boss?dx/flight:Math.max(-420,Math.min(420,dx/flight))
  return {x,y,v,vx,chain:false,pet:true}
 }

 const colors={
  k:'#000000',b:'#ffffff',o:'#ffffff',h:'#ffffff',p:'#ffffff',
  c:'#ffffff',s:'#ffffff',r:'#ffffff',f:'#ffffff',y:'#ffffff',w:'#ffffff'
 }
 const head=[
  '..kk...........kk..',
  '.khok.........kohk.',
  '.khhok.......kohhk.',
  'khpphokkkkkkkohppok',
  'khppohhhhchhhhopppk',
  'khpoohhooccoohoopok',
  'kboooooocccoooooobk',
  '.koohhoocccoohhook.',
  '.koooooocccooooook.',
  '.kooooocccccoooook.',
  'kboooocccccccoooobk',
  'kcpppccckkkcccpppck',
  'kccccccckkkkcccccck',
  '.kscccccckkccccccsk',
  '..ksccckkppkkcccsk.',
  '...kbssckffkcssbk..',
  '.....kkksssskkk....',
  '........kkkk.......'
 ]
 const coat=[
  '....kkkkkkkkkkkkk....',
  '..kkhhhhhhhhhooookk..',
  '.khhhooooooooccccsok.',
  'khoooooooooocccccccsk',
  'kooooooooobocccccccsk',
  'kbooooooobboccccccsbk',
  'kbboooobbbsccccccssk.',
  '.kbbbbbssscsssssskk..',
  '..kkkkkkkkkkkkkkk....'
 ]
 const tail=['..kk..','.kcck.','kccsok','kshook','.kbook','..kbok','...kk.']
 const paw=['kbook','kccck','kscck','.kkk.']
 function draw(g,p,ground=feet,scale=2,still=false,scarf=false){
  function stamp(x,y,rows){
   rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
     if(row[i]==='.')continue
     g.fillStyle=colors[row[i]]
     g.fillRect(x+i,y+j,1,1)
    }
   })
  }
  const happy=p.cheer>0
  const hop=still?0:Math.round(4*Math.sin(Math.PI*p.cheer/cheerTime))
  const stride=p.running?Math.sign(Math.sin(p.wag)):0
  const bob=still?0:stride?1:Math.sin(p.time*3)>0?1:0
  g.save()
  g.translate(Math.round(p.x),ground)
  g.scale(scale*p.face,scale)
  g.translate(-15,-25-hop)
  stamp(0,still?10:10+Math.round(2*Math.sin(p.wag)),tail)
  stamp(9-stride,20,paw)
  stamp(20-stride,20,paw)
  stamp(4,stride?12:13,coat)
  stamp(5+stride,21-(stride>0?2:0),paw)
  stamp(17+stride,21-(stride<0?2:0),paw)
  g.translate(12,-bob)
  stamp(0,0,head)
  if(scarf){
   g.fillStyle='#951832'
   g.fillRect(-3,15,11,4)
   g.fillStyle='#e52a52'
   g.fillRect(-3,15,11,2)
   g.fillRect(-5,16,5,3)
   const tip=p.running&&!still?15:17
   g.fillRect(-7,tip,4,3)
   g.fillStyle='#ffedc0'
   g.fillRect(-5,tip,1,3)
  }
  stamp(0,16,['.kkkkkkkkkkkkk','..kkkkkkkkkkk','.......kkk','.......kkk','.......kkk'])
  if(p.cooldown<=0){
   g.fillStyle='#ffda20'
   g.fillRect(8,19,1,1)
  }
  const eye=happy?['.kk.','k..k']:!still&&p.time%3.7>3.55?['.kk.']:['.kk.','.wk.','.kk.']
  stamp(3,9,eye)
  stamp(13,9,eye)
  if(happy)stamp(8,14,['kppk','kffk','.kk.'])
  g.restore()
 }
 return {create,step,assist,draw}
})()
if(typeof module!=='undefined')module.exports=Mochi
