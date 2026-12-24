'use strict'
const Gummy=(()=>{
 const rows=[
  '..###.....###..',
  '.#whh#####hhh#.',
  '.#hhlllllllhh#.',
  '..#lhhllllll#..',
  '.#lhwllllllll#.',
  '.#lhlllllllll#.',
  '.#ll##lll##ll#.',
  '.#ll##lll##ll#.',
  '.#lpphh#hhppl#.',
  '..#lllhhhlll#..',
  '.##sllllllls##.',
  '#hllsslllssllh#',
  '#llslhhhhhlsll#',
  '.##slhhhhhls##.',
  '..##sllllls##..',
  '.#hhlsssssllh#.',
  '.#lll#####lll#.',
  '..###.....###..'
 ]
 function draw(ctx,m){
  const palette={'#':'#2c0c28',w:'#fff',p:'#ff8595',...(
   m.kind===0?{h:'#e2ffa2',l:'#7add43',s:'#37a34d'}:{h:'#ffda8c',l:'#ff7957',s:'#c73952'})}
  ctx.save()
  ctx.translate(Math.round(m.x)-22,Math.round(m.y)-27)
  ctx.fillStyle='#fffac9'
  rows.forEach((row,y)=>{
   for(let x=0;x<row.length;x++)if(row[x]==='#')ctx.fillRect(x*3-1,y*3-1,5,5)
  })
  rows.forEach((row,y)=>{
   for(let x=0;x<row.length;x++){
    if(row[x]==='.')continue
    ctx.fillStyle=palette[row[x]]
    ctx.fillRect(x*3,y*3,3,3)
   }
  })
  ctx.restore()
 }
 function link(ctx,a,b,time){
  ctx.save()
  const sag=12+Math.sin(time*4)*3
  for(let x=0;x<b.x-a.x;x+=3){
   const t=x/(b.x-a.x)
   const y=Math.round(a.y+(b.y-a.y)*t+4*t*(1-t)*sag)
   ctx.fillStyle='#681237'
   ctx.fillRect(Math.round(a.x)+x,y,4,6)
   ctx.fillStyle='#ff365d'
   ctx.fillRect(Math.round(a.x)+x,y+1,4,3)
  }
  ctx.restore()
 }
 return {draw,link}
})()
