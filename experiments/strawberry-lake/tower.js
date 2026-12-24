'use strict'
const Tower = (() => {
 const rules={
  normal:{hp:1,radius:30,gap:45,speed:1},
  double:{hp:2,radius:35,gap:48,speed:1},
  triple:{hp:3,radius:40,gap:50},
  chocolate:{hp:1,radius:22,gap:36,speed:1.4}
 }
 const pattern=['normal','double','normal','chocolate','normal','chocolate','double','normal']
 function spawn(m,index){
  const type=pattern[index%pattern.length]
  const {hp,radius,gap,speed}=rules[type]
  Object.assign(m,{type,hp,radius,gap,v:m.v*speed})
 }
 function armor(m,stage,roll){
  if(m.type==='normal'&&stage>=5&&roll<.12){
   Object.assign(m,{type:'triple'},rules.triple)
  }
 }
 function damage(m){
  // Earlier stages spawn ordinary sweets without a health field.
  m.hp=(m.hp??1)-1
  if(m.type==='triple'&&m.hp>0){
   const {radius,gap}=m.hp===2?rules.double:rules.normal
   Object.assign(m,{radius,gap})
  }
  return m.hp===0
 }

 const ink='#451735',cream='#fff5ce'
 const berry=['#ff547c','#ba285c','#ffabb0']
 const mint=['#46dcbc','#15888d','#baffdf']
 const shell=[
  '.....########.....',
  '...##hhhhhhhb##...',
  '..#hhwwbbbbbbbs#..',
  '.#bhwbbbbbbbbbbs#.',
  '#bbbbbbbbbbbbbbsS#',
  '#shbsbbshbbsbbsss#',
  '.#wwwwwwwwwwwwls#.',
  '#bshbbhbbbhbbhbss#',
  '.#bbbbbbbbbbsssS#.',
  '..##ssssssssSS##..',
  '....##########....'
 ]
 const bonbon=[
  '....####....',
  '...#hwwh#...',
  '..#hhbbbh#..',
  '.#wwbbwbbb#.',
  '.#hbwwbbww#.',
  '#hbbbbwwbbs#',
  '#bb#bbbb#bs#',
  '#bb#bbbb#bs#',
  '#bppb##bpps#',
  '.#bbbbbbss#.',
  '..#sssssS#..',
  '...######...'
 ]
 function rect(g,x,y,w,h,color){
  g.fillStyle=color
  g.fillRect(x,y,w,h)
 }
 // Paint horizontal runs so every edge lands on the same pixel grid.
 function stamp(g,rows,x,y,size,[b,s,h],outline){
  const colors={'#':outline,b,s,h,S:outline,w:cream,l:'#ffcc89',p:'#ff8192'}
  rows.forEach((row,j)=>{
   for(let i=0;i<row.length;){
    let end=i+1
    while(row[end]===row[i])end++
    if(row[i]!=='.')rect(g,x+i*size,y+j*size,(end-i)*size,size,colors[row[i]])
    i=end
   }
  })
 }
 function draw(g,m){
  const x=Math.round(m.x),y=Math.round(m.y)
  if(m.type==='chocolate'){
   stamp(g,bonbon,x-18,y-18,3,['#a04937','#70273a','#eb9558'],ink)
  }else if(m.type==='double'||m.type==='triple'){
   const top=y-(m.hp===3?40:m.hp===2?30:16)
   const step=m.hp===3?24:27
   if(m.hp===3)stamp(g,shell,x-30,top,3,flavors[2],ink)
   const left=x-(m.hp>1?30:27),base=top+(m.hp-1)*step
   if(m.hp>1)stamp(g,shell,x-24,base-step,3,mint,ink)
   stamp(g,shell,left,base,3,berry,ink)
   for(const eye of [15,36]){
    rect(g,left+eye,base+10,3,8,ink)
    rect(g,left+eye-2,base+18,7,3,'#ff8793')
   }
   rect(g,left+24,base+16,6,3,ink)
  }else return false
  return true
 }

 const flavors=[
  ['#f79099','#d76385','#ffccc0'],
  ['#82cbb9','#529eaa','#c4edd1'],
  ['#ffc364','#df865e','#ffdf97'],
  ['#c29dde','#946da9','#f5c9ea']
 ]
 const stacks=[
  {x:32,layers:[0,2,1,3,0],offsets:[0,12,6,-6,6]},
  {x:768,layers:[3,1,0,2],offsets:[0,-12,0,-6]}
 ]
 function background(g){
  g.save()
  // Let the village show through bands of sunset light.
  rect(g,0,0,800,376,'#ffaf7959')
  rect(g,0,0,800,132,'#d14c8950')
  rect(g,0,132,800,54,'#ff798234')
  rect(g,0,186,800,60,'#ffda8233')
  for(let x=0;x<800;x+=40){
   const red=x%80===0
   rect(g,x,0,40,22,red?'#e76b80':cream)
   rect(g,x+4,22,32,5,red?'#c65173':'#ffcd99')
   rect(g,x+10,27,20,4,red?'#a74565':'#edac8a')
  }
  for(const {x,layers,offsets} of stacks){
   const rim='#935274'
   rect(g,x-14,337,28,32,rim)
   rect(g,x-9,337,12,32,cream)
   rect(g,x-40,365,80,11,rim)
   rect(g,x-34,365,68,5,cream)
   rect(g,x-62,326,124,13,rim)
   rect(g,x-68,323,136,8,cream)
   layers.forEach((flavor,i)=>{
    const cx=x+offsets[i],top=260-i*56
    stamp(g,shell,cx-54,top,6,flavors[flavor],rim)
    if(i===layers.length-1){
     rect(g,cx,top-32,5,16,rim)
     rect(g,cx+5,top-36,14,5,'#518c79')
     rect(g,cx-12,top-21,24,20,'#bb3859')
     rect(g,cx-8,top-25,16,20,'#fa5361')
     rect(g,cx-6,top-20,5,5,cream)
    }
   })
  }
  rect(g,0,376,800,74,'#944568')
  for(let row=0;row<3;row++){
   const y=380+row*24
   for(let x=-40;x<800;x+=80){
    const light=(x+40)/80%2===row%2
    rect(g,x,y,78,22,light?'#ffd8ac':'#ed8895')
    rect(g,x,y,78,3,light?cream:'#ffb7a7')
    rect(g,x,y+18,78,4,light?'#f2ad91':'#cb6681')
   }
  }
  g.restore()
 }
 return {spawn,armor,damage,draw,background}
})()
if(typeof module!=='undefined')module.exports=Tower
