const {createCanvas,loadImage}=require('@napi-rs/canvas')
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path')
const assets=path.resolve(__dirname,'../../docs/art/strawberry-lake')
const out=path.resolve(process.argv[2]||assets)
fs.mkdirSync(out,{recursive:true})
const {round:R,sin,cos,PI,abs,sqrt,min,max}=Math
const color={
 k:'#36152f',h:'#5e1b31',r:'#943245',b:'#c65756',a:'#ff965d',g:'#ffcd58',
 f:'#ffe2bb',s:'#ffb389',p:'#fa8092',w:'#fff7e2',d:'#392043',v:'#683866',
 m:'#d04073',j:'#ff6195',l:'#ffb1c1',t:'#205941',e:'#509b36',n:'#94d640',
 y:'#e0ff70',u:'#933799',i:'#d465e9'
}
const canvas=(w,h)=>createCanvas(w,h)
const ctx=c=>{let g=c.getContext('2d');g.imageSmoothingEnabled=false;return g}
let g
function rect(c,x,y,w=1,h=1){g.fillStyle=color[c];g.fillRect(R(x),R(y),w,h)}
function disk(c,x,y,w,h=w){
 for(let i=-h;i<=h;i++){let a=R(w*sqrt(1-(i/(h+.35))**2));rect(c,x-a,y+i,2*a+1)}
}
function stroke(c,x,y,X,Y,r){
 const n=max(1,abs(X-x),abs(Y-y))
 for(let i=0;i<=n;i++)disk(c,x+(X-x)*i/n,y+(Y-y)*i/n,r)
}
function stamp(x,y,rows){
 rows.forEach((row,i)=>[...row].forEach((c,j)=>{if(c!=='.')rect(c,x+j,y+i)}))
}
function glint(x,y,r=2){rect('g',x-r,y,2*r+1);rect('g',x,y-r,1,2*r+1);rect('w',x,y)}
function cabbage(x,y){
 stamp(x-6,y-5,[
 '....ttttt....','..ttnnyyett..','.tynyynnnnet.','tyynnettneyet',
 'tynntnnntyent','tnttyynnntnnt','tetnyynnetnet','.teennnetnet.',
 '.tteeeetteet.','...ttnnnet...','.....tttt....'])
}
// Each key pose describes the near boot, far boot, wrist, elbow and hip lift.
const steps=[
 [6,0,-6,1,-2,-1,-5,1,0],[3,0,-6,3,0,-1,-4,2,-1],
 [0,0,-3,5,4,0,-1,2,0],[-3,1,3,3,6,-3,2,1,1],
 [-6,1,6,0,7,-4,3,0,0],[-6,3,3,0,5,-3,1,1,-1],
 [-3,5,0,0,2,0,-2,2,0],[3,3,-3,1,-1,-1,-4,1,1]]
function pose(t){
 const E=x=>.5-.5*cos(PI*max(0,min(x,1)))
 const a=E((t-1.1)/2.05),b=E((t-7)/2.55),c=E((t-10.15)/1.6)
 const x=R(64+14.55*(-2.08*a+4.1*b-2.02*c))
 const moving=[a,b,c].some(q=>q>.01&&q<.99)
 const aim=t>=3.05&&t<5.32,duck=R(10*(E((t-5.32)/.36)-E((t-6.32)/.5)))
 const side=moving||aim||duck||t>=3&&t<7.2
 const dir=t>1.21&&t<2.97||t>10.24&&t<11.61?-1:1
 const phase=R(8*(2.08*a+4.1*b+2.02*c)/1.65)%8
 const kick=max(...[3.8,4.49].map(u=>t<u?0:R(4*(1-E((t-u)/.32)))))
 return {x,moving,aim,duck,side,dir,phase,kick}
}
function hero(t){
 const {moving,aim,duck,side,dir,phase,kick}=pose(t)
 const frame=canvas(64,64);g=ctx(frame);g.translate(32,59);g.scale(dir,1)
 const [nx,ny,fx,fy,wx,wy,ex,ey,lift]=moving?steps[phase]:[-1,0,1,0,0,0,0,0,0]
 const crouch=R(duck*.45),hip=-11-lift+crouch,top=hip-10+R(duck*.3)+(moving?0:R(sin(t*4)*.6))
 const lean=(moving?2:0)+R(duck*.65)-kick,face=lean+(side?3:0)
 const cy=top-10+R(duck*.27),blink=[.82,3.17,4.48,9.85,11.86].some(v=>abs(t-v)<.068)||duck>7
 // Back hair trails the body. The crown and ears carry a delayed bounce.
 let tail=lean-(moving?5:1)-R(duck*.7)
 disk('k',tail,cy+7,14,11);disk('h',tail,cy+7,13,10)
 for(let i=0;i<3;i++){
  const y=cy+11+3*i+R(sin(phase*PI/4+i))-R(duck*.3)
  stroke('h',tail-7,y,tail-14-i,y-1,2);rect('r',tail-14-i,y-2,4)
 }
 for(const near of [false,true]){
  let sign=near?-1:1,xx=sign*(moving?1:3)+(near?nx:fx)+sign*R(duck*.23)
  let yy=-3-(near?ny:fy),knee=R((xx+sign*2)/2)+(side?2:0)+R(duck*.25)
  stroke('k',sign*3,hip,knee,hip+3,3);stroke('k',knee,hip+3,xx,yy,3)
  stroke(near?'f':'s',knee,hip+3,xx,yy,2)
  disk('k',xx+1,yy,4,3);rect(near?'m':'r',xx-2,yy-2,6,4)
  rect('p',xx-2,yy-2,5,1);rect(near?'p':'b',xx+2,yy,3,2)
  rect('k',xx-2,yy+3,7)
 }
 disk('k',0,hip,8,5);disk('d',0,hip,7,4);rect('v',-6,hip-1,2,3)
 const gx=side?(aim?15-kick:13): -14,gy=top+(aim?1-kick:5)+R(duck*.2)
 stroke('m',side?5:-5,top+1,gx,gy+3,3)
 disk('k',lean,top+3,8,6);disk('j',lean,top+3,7,5)
 rect('m',lean-6,top+6,13,2);rect('l',lean-5,top+1,9)
 const starX=lean+(side?4:0)
 disk('k',lean,cy,15,12);disk('h',lean,cy,14,11)
 for(let s of [-1,1]){
  const offset=moving?R(cos(phase*PI/2+.9)):0
  let bx=lean+s*10,by=cy-10+offset
  disk('k',bx,by,5,5);disk('h',bx,by,4);rect('r',bx-2,by-3,4);rect('b',bx-3,by-2,2)
  let hx=lean+6*s
  stamp(hx-2,by-8,['a...a','g...g','ag.ga','.aaa.','..a..','..a..','..b..','..b..'])
  let ear=lean+s*15
  disk('k',ear,cy-1+offset,4,3);disk('s',ear,cy-1+offset,3,2);rect('p',ear-2,cy-1+offset,5,2)
 }
 disk('s',face,cy+2,11,9);disk('f',face,cy+2,11,8)
 rect('h',face-10,cy-7,21,3)
 for(let j=-2;j<3;j++)rect('h',face-9+j*4+8,cy-6,3,2+(j%2===0?1:2))
 rect('r',lean-6,cy-9,9);rect('r',lean-8,cy-8,3)
 for(let s of [-1,1]){
  let e=face+s*5+(side?2:0)
  rect('k',e-1,cy+1,2,blink?1:4);rect('k',e-1,cy-1,2)
  rect('k',e-1+s,cy-2,2);rect('p',e+s*2-1,cy+5,3)
 }
 rect('r',face+(side?2:0)-1,cy+6,3)
 for(let s of [-2,2])rect('r',face+(side?2:0)+s,cy+5)
 stamp(starX-2,top+2,['..g..','ggwgg','.ggg.','.g.g.'])
 if(!moving&&!side){rect('m',7,top,4,6);disk('f',9,top+7,2)}
 const elbowX=aim?1:side?-5+ex:7,elbowY=top+(aim?7:5+ey)
 const wristX=aim?gx-5:side?-4+wx:9,wristY=top+(aim?4-kick:5+wy)
 if(side){
  for(const [r,c] of [[3,'k'],[2,'j']]){
   stroke(c,lean-5,top+1,elbowX,elbowY,r);stroke(c,elbowX,elbowY,wristX,wristY,r)
  }
  disk('k',wristX,wristY,3);disk('f',wristX,wristY,2)
 }
 cabbage(gx,gy)
 const sign=side?1:-1
 stroke('t',gx+sign*4,gy-1,gx+sign*8,gy-3,2)
 rect('n',gx+(side?4:-8),gy-4,5,2);rect('t',gx+sign*8,gy-4,1,3)
 disk('s',gx-sign*4,gy+4,2);rect('f',gx-sign*4-1,gy+3,3,2)
 return frame
}
const W=128,H=72,FPS=15
function scene(t,bg,sprite,scale){
 const c=canvas(W,H),{x,duck,moving,kick}=pose(t)
 g=ctx(c);g.drawImage(bg,0,0,834,465,0,0,W,H)
 for(let i=0;i<9;i++){
  const xx=(i*23+R(t*5))%128,yy=12+(i*13)%32+R(sin(t*PI+i))
  if(i%3===0)glint(xx,yy,1)
  else rect('w',xx,yy,2)
 }
 disk('r',x,60,13,1)
 if(moving)for(let i=0;i<3;i++)rect('w',x-pose(t).dir*(9+i*3),58-R(abs(sin(t*13+i))*3),2,2)
 g.drawImage(sprite,x-32,1)
 for(const time of [3.8,4.49]){
  const q=t-time
  if(q<0||q>.69)continue
  const bx=R(57+106*q),by=R(37-39*q)
  for(let j=1;j<=3;j++)rect('y',bx-j*4,by+j,3,2)
  if(q<.14)glint(58,36,5)
  if(q>.04)cabbage(bx,by)
 }
 if(t>4.82&&t<6.86){
  const xx=R(34+(6-t)*99),yy=15+R(sin(8*t))
  for(let j=0;j<3;j++)rect('l',xx+10+3*j,yy+2*j-2,4)
  for(const s of [-1,1]){
   rect('u',xx+7*s-2,yy-3,4,7);rect('i',xx+8*s-1,yy-2,2,4)
  }
  disk('k',xx,yy,6,5);disk('u',xx,yy,5,4);disk('i',xx,yy-1,5,3)
  rect('w',xx-3,yy-3,3);rect('k',xx-2,yy,1,2);rect('k',xx+2,yy,1,2)
  if(duck>8)glint(x-12,22,2)
 }
 const result=canvas(W*scale,H*scale)
 ctx(result).drawImage(c,0,0,result.width,result.height)
 return result
}
const raw=c=>Buffer.from(ctx(c).getImageData(0,0,c.width,c.height).data.buffer)
async function gif(name,frames,width,height){
 const dest=path.join(out,name+'.gif')
 await sharp(Buffer.concat(frames),{raw:{width,height:height*frames.length,pageHeight:height,channels:4}})
 .gif({loop:0,effort:2,dither:.05,keepDuplicateFrames:true,delay:frames.map((_,i)=>i%3===1?60:70)}).toFile(dest)
 const data=await sharp(dest,{animated:true}).metadata()
 if(data.delay.reduce((a,b)=>a+b)!==frames.length*1000/FPS)throw Error('Unexpected duration')
 console.log(name,data.pages)
}
async function main(){
 const bg=await loadImage(path.join(assets,'village.png'))
 const sheet=canvas(64*15,64*12),tiles=canvas(1024,288)
 const frames=[]
 for(let i=0;i<180;i++){
  const t=i/FPS,sprite=hero(t)
  ctx(sheet).drawImage(sprite,i%15*64,Math.floor(i/15)*64)
  const c=scene(t,bg,sprite,6)
  frames.push(raw(c))
  const idx=[0,26,28,30,55,58,90,125].indexOf(i)
  if(idx>=0)ctx(tiles).drawImage(c,idx%4*256,Math.floor(idx/4)*144,256,144)
 }
 fs.writeFileSync(path.join(out,'Taro-poses.png'),sheet.toBuffer('image/png'))
 fs.writeFileSync(path.join(out,'C-check.png'),tiles.toBuffer('image/png'))
 if(process.argv[3])return
 await gif('Pixel-Taro',frames,768,432)
 const h=await sharp(path.join(assets,'Taro-motion.gif'),{animated:true}).resize(512,288).ensureAlpha().raw().toBuffer()
 const bytes=512*288*4
 const join=[],portal=[]
 for(let i=0;i<180;i++){
  const p=raw(scene(i/FPS,bg,hero(i/FPS),4))
  const yarn=h.subarray(i*bytes,(i+1)*bytes)
  join.push(Buffer.concat([yarn,p]))
  // The first few beats are a tiled wipe outward from the star brooch.
  const result=Buffer.from(yarn)
  for(let y=0;y<288;y+=8)for(let x=0;x<512;x+=8){
   const distance=Math.hypot(x-256,y-167)+((x*7+y*13)%37)
   const edge=min((i-10)*15,(178-i)*19)
   if(distance>edge)continue
   for(let j=0;j<8;j++){
    const start=((y+j)*512+x)*4
    if(edge-distance<11)result.fill(Buffer.from([255,234,149,255]),start,start+32)
    else p.copy(result,start,start,start+32)
   }
  }
  portal.push(result)
 }
 await gif('Taro-duet',join,512,576)
 await gif('Taro-awakens',portal,512,288)
}
main()
