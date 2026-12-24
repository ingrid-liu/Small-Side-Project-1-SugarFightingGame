'use strict'
const Cherry=(()=>{
 const palette={k:'#40162e',r:'#eb2350',b:'#9c1545',w:'#fff8d5',g:'#69c64a',y:'#ffbd43',p:'#ff8190'}
 function stamp(g,x,y,rows,size){
  const left=Math.round(x-rows[0].length*size/2),top=Math.round(y-rows.length*size/2)
  rows.forEach((row,j)=>{
   for(let i=0;i<row.length;i++){
    const color=palette[row[i]]
    if(color){g.fillStyle=color;g.fillRect(left+i*size,top+j*size,size,size)}
   }
  })
 }
 const body=[
  '.......kk..kkk.',
  '......kgkkkggk.',
  '......kgkgggk..',
  '....kkkgkkkk...',
  '..kkpprkrrrkk..',
  '.kpwwrrrrrrrbk.',
  '.kpwrrrrrrrrbk.',
  'kprkkrrrrrkkrbk',
  'kprrrkrrrkrrrbk',
  'krrrwkrrrkwrrbk',
  '.krrkkrrrkkrbk.',
  '.kbrrrrrrrrbbk.',
  '..kbbbrrbbbbk..',
  '...kkbbbbkkk...',
  '.....kkkk......'
 ]
 const barrel=['kkkkk','kyyyk','kwwwk','kyyyk','kkkkk','kwwwk','kkkkk']
 const candy=['..kkk..','.kwwrk.','kwrrrwk','krrrwwk','krwwwrk','.krrrk.','..kkk..']
 function draw(g,m){
  stamp(g,m.x,m.y-3,body,4)
  if(m.fired)return
  g.save()
  g.translate(Math.round(m.x),Math.round(m.y))
  g.rotate(-Math.atan2((m.targetX??m.x)-m.x,82))
  stamp(g,0,29,barrel,3)
  g.restore()
 }
 function shot(g,m){stamp(g,m.x,m.y,candy,4)}
 return {draw,shot}
})()
if(typeof module!=='undefined')module.exports=Cherry
