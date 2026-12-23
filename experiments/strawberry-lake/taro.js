// Classic C sprite. The face center is at column 18, the boots end at row 41.
const colors = {" ":"ffffff","h":"561325","a":"fa9855","f":"ffe0c4","e":"1f1419","s":"ffb18e","r":"fe8283","m":"d95093","p":"412043","y":"ffdc50","g":"7ebe17","d":"467416","l":"c9ec42","b":"bd4248"}
const portrait = [
  '..........aa.aa.....aa.aa..........',
  '..........aa.aa.....aa.aa..........',
  '......hhh..aaa.......aaa..hhh......',
  '.....hhhhh..a.hhhhhhh.a..hhhhh.....',
  '.....hhhhhhhahhhhhhhhhahhhhhhh.....',
  '.....hhhhhhhahhhhhhhhhahhhhhhh.....',
  '......hhhhhhhhhhhhhhhhhhhhhhh......',
  '.......hhhhhhhhhhhhhhhhhhhhh.......',
  '....hhhhhhhhhhhhhhhhhhhhhhhhhhh....',
  '....hssshhhhhhhfhhhfhhhhhhhsssh....',
  '....hsfffhhhhhhfhhhfhhhfhhhffsh....',
  '.....rssrhhhhhffffffffffhhhssr..ff.',
  '......rrhhhhhhbefffffffebhhhh..ffff',
  '.......hhhhhhffeeffffeeffhhhh.fffff',
  '......hhhhhhhffeeffffeeffhhhh.fffff',
  '.ggg.hhhhhhhhffeeffffeeffhhhmmmfff.',
  'gdllyhhhhhhhhfrrffffffrrfhhmmmmmf..',
  'ddlygggggghhhfrrfrfffrrrfhhmmmmmf..',
  'dlyggggdggdhhfffffrrrfffhhmmmmm....',
  '.ddggggdylghhhfffffffffhhmmmmmm....',
  '..dggglggggdhhhhhhsffshhmmmmmmh....',
  '..ddyllgggglhhhmmmmymmmmmmmmmmhh...',
  '..ddlgggllllhhmmmmyyyyymmmmmhhhhh..',
  '.dlllgglgggdhmmmmmmyyymmmmmhhhhhh..',
  '.dyllglggggdmmmmmmymmmymmmmhhhhhh..',
  '..dddglggdfffmmmmmmmmmmmmhhhhhhh...',
  '...gdddddfffffmmmmmmmmmmmhhhhhhh...',
  '....hhhhhfffffdmmmmmmmmmmhhhh.h....',
  '....hhhhhhfffdgppppppppppphh.......',
  '....hh.hhhhpdggppppppppppph........',
  '.....h.hhhhpppppppppppppppp........',
  '........hhppppppppppppppppp........',
  '..........ppppppppppppppppp........',
  '..........pppppppp.ppppppp.........',
  '...........pppppp..pppppp..........',
  '...........ffff.....ffff...........',
  '...........ffff.....ffff...........',
  '.........bbbbbb.....bbbbbb.........',
  '.........rrrrrb.....brrrrr.........',
  '........brrrrrb.....brrrrrb........',
  '.......brrrrrrb.....brrrrrrb.......',
  '.......bbbbbbbb.....bbbbbbbb.......',
]

function classicTaro() {
 const frames=[]
 // Offsets for the two boots, raised hand, trailing hair and torso.
 const stride=[
  [-3,0,3,-2, 0,0,0],[-2,0,2,-3, -1,1,1],
  [0,0,0,-4, -2,1,0],[2,-1,-2,-3, -1,2,-1],
  [3,-2,-3,0, 0,1,0],[2,-3,-2,0, 1,0,1],
  [0,-4,0,0, 2,0,0],[-2,-3,2,-1, 1,0,-1]
 ]
 for(let frame=0;frame<11;frame++){
  const c=surface(48,48)
  const [lx,ly,rx,ry,wave,tail,bob]=stride[frame]||[0,0,0,0,0,0,frame===9?1:0]
  function dot(x,y,key){
   c.fillStyle='#'+colors[key]
   c.fillRect(6+x,4+y,1,1)
  }
  // Boots move behind the shorts. Mirror the entire pose on a rightward run.
  for(const [x0,dx,dy,flip] of [[11,lx,ly,false],[20,rx,ry,true]]){
   for(let y=33;y<=41;y++)for(let x=0;x<4;x++)dot(x0+x+dx,y+dy,'f')
   for(let y=37;y<=41;y++)for(let x=0;x<4+y-35&&x<8;x++){
    const col=x0+dx+(flip?x:3-x)
    dot(col,y+dy,y===37||y===41||x===0||x===y-32?'b':'r')
   }
  }
  for(let y=0;y<35;y++)for(let x=0;x<35;x++){
   let key=portrait[y][x]
   if(key==='.')continue
   if(frame===10&&y>=12&&y<=15&&x>=14&&x<=23){
    key=y===15&&((x>=14&&x<=16)||(x>=21&&x<=23))?'e':'f'
   }
   const hair=key==='h'&&x>=26&&y>=20
   const hand=x>=28&&y>=11&&y<=19&&key!=='h'
   const shift=hair?Math.round((y-20)*tail/9):0
   if(shift)for(let i=0;i<shift;i++)dot(x+i,y+bob,key)
   dot(x+shift,y+bob+(hand?Math.round(wave*(20-y)/9):0),key)
  }
  frames.push(c.canvas)
 }
 return frames
}
