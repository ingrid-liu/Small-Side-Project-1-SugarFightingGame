// Classic C sprite. The face center is at column 18, the boots end at row 41.
const juicerColors={k:'#63233a',o:'#ff8625',s:'#e94a25',w:'#fff29e',g:'#a5ee37',d:'#358042'}
function carrotShot(){
 const ctx=surface(9,12)
 const rows=['....k....','...kok...','...kwk...','..kwook..','..kowok..',
  '.kowoosk.','.koooosk.','.kssoosk.','..kkgkk..','.kgkgkgk.','..kdgdk..','...kkk...']
 rows.forEach((row,y)=>[...row].forEach((key,x)=>{
  if(key==='.')return
  ctx.fillStyle=juicerColors[key]
  ctx.fillRect(x,y,1,1)
 }))
 return ctx.canvas
}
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

function classicTaro(ids=[],wearing=false,outfit={},kick=0) {
 const frames=[]
 const dash=ids.includes('dash')
 const boots=outfit.boots||(dash?{edge:'#126466',fill:'#6cfbec'}:{edge:'b',fill:'r'})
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
   c.fillStyle=key.startsWith('#')?key:'#'+colors[key]
   c.fillRect(6+x,4+y,1,1)
  }
  // Boots move behind the shorts. Mirror the entire pose on a rightward run.
  for(const [x0,dx,dy,flip] of [[11,lx,ly,false],[20,rx,ry,true]]){
   for(let y=33;y<=41;y++)for(let x=0;x<4;x++)dot(x0+x+dx,y+dy,'f')
   for(let y=37;y<=41;y++)for(let x=0;x<4+y-35&&x<8;x++){
    const col=x0+dx+(flip?x:3-x)
    const edge=y===37||y===41||x===0||x===y-32
    const shoe=edge?boots.edge:dash&&x===2?'#ffffff':boots.fill
    dot(col,y+dy,shoe)
   }
  }
  // Separate the launcher and grip from the portrait. Refill the narrow
  // strip of hair and sleeve that becomes visible when the arm folds.
  const arm=[]
  for(let y=0;y<35;y++)for(let x=0;x<35;x++){
   let key=portrait[y][x]
   if(key==='.')continue
   if(y>=15&&y<=29&&x<=14&&'gdlyf'.includes(key)&&!(x>=13&&y<20)){
    arm.push([x,y,key])
    if(x>=5)dot(x,y+bob,x<11||y<22?'h':y<28?'m':'p')
    continue
   }
   if(frame===10&&y>=12&&y<=15&&x>=14&&x<=23){
    key=y===15&&((x>=14&&x<=16)||(x>=21&&x<=23))?'e':'f'
   }
   const hair=key==='h'&&x>=26&&y>=20
   const hand=x>=28&&y>=11&&y<=19&&key!=='h'
   const shift=hair?Math.round((y-20)*tail/9):0
   if(shift)for(let i=0;i<shift;i++)dot(x+i,y+bob,key)
   dot(x+shift,y+bob+(hand?Math.round(wave*(20-y)/9):0),key)
  }
  function layer(x,y,rows,palette){
   rows.forEach((row,j)=>[...row].forEach((k,i)=>{
    if(k!=='.')dot(x+i,y+j+bob,palette?palette[k]:k)
   }))
  }
  if(ids.includes('shake')){
   layer(7,6,['.aaaaaaaaaaaaaaaaaaa.','awwwwwwwwwwwwwwwwwwwa'],{a:'#047986',w:'#6cffff'})
  }
  if(ids.includes('rush')){
   layer(24,4,['.ppp..','pwwwpp','pggg.p','.pppp.'],{p:'#ee98bf',w:'#fff9ef',g:'#8c4822'})
  }
  const dx=Math.ceil(kick/2)
  for(const [x,y,key] of arm)dot(x+dx,y+bob+kick,key)
  if(ids.includes('double')){
   layer(-2+dx,20+kick,['.ddd..','dyygd.','dygggd','.ddggg','...ddd'])
  }
  if(ids.includes('storm')){
   layer(3+dx,17+kick,['..y..','yywyy','.ywy.','y...y'],{y:'#ffc2ff',w:'#9b36fb'})
  }
  if(ids.includes('pierce')){
   layer(-3+dx,12+kick,['kkk....','kwwkk..','kwoookk','.koowok','.ksook.','..ksk..','..kk...'],juicerColors)
  }
  if(ids.includes('freeze')){
   layer(5,2,['b.b.b','.bwb.','bbwbb','.bwb.','b.b.b'],{b:'#66edff',w:'#ffffff'})
  }
  if(outfit.clip){
   const {edge,fill}=outfit.clip
   layer(8,8,['.eee.','ewfhe','efffe','ehfhe','.eee.'],
     {e:edge,f:fill,h:'#4c182b',w:'#fff9ec'})
  }
  if(outfit.scarf){
   const knit={r:'#e52a52',d:'#951832',c:'#ffedc0'}
   layer(14,20,['.drrrrrrrd.','drrcrrrrrrd','.dddrrdddd.'],knit)
   layer(22,22,frame<8?['rrrrrcrr','drrrrcrr','..dddd']:
    ['rrd','.rrd','..rrd','..ccd','..rrd'],knit)
  }
  layer(16,21,['...a...','..aba..','aabbbaa','.abbba.','..aba..','.aa.aa.'],
    outfit.prism?{a:'#29ddee',b:'#dcffff'}:wearing?{a:'#ffb322',b:'#fff593'}:{a:'#994ab2',b:'#edb5ff'})
  if(wearing)dot(18,23+bob,'#ffffff')
  frames.push(c.canvas)
 }
 return frames
}

// Cache the three kick distances for the current outfit, outside the render loop.
function playerSprites(ids,wearing,outfit){
 const base=classicTaro(ids,wearing,outfit)
 base.kicks=[1,2,3].map(kick=>classicTaro(ids,wearing,outfit,kick))
 return base
}
