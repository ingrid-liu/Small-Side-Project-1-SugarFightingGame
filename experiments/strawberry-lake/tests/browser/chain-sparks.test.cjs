const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('overlapping chains report their own credited points, not unrelated hits',async()=>{
 const result=await page().evaluate(()=>{
  toggle(1)
  s.next=s.rain=Infinity
  s.sweets=[]
  s.picked=true
  s.ids=['pulse']
  for(const [x,count,parry] of [[160,5,true],[640,3,false]]){
   for(let i=0;i<count;i++)spawn(x,225-i*48,0)
   s.shots.push({x,y:225,v:0,chain:true,parry})
  }
  advance(1/120)
  const pending=s.chainToast
  hit({x:400,y:160},1)
  const readouts=[]
  for(let i=0;i<50;i++){
   const before=s.chainToast
   advance(1/120)
   if(before!==s.chainToast)readouts.push([s.chainToast.n,s.chainToast.points])
  }
  return [!!pending,readouts,s.score,s.best]
 })
 assert.deepEqual(result,[false,[[2,300],[3,600],[4,2000],[5,3000]],3700,5])
})

test('a traveling spark advances only with simulation time and respects reduced motion',async()=>{
 const result=await page().evaluate(()=>{
  Practice.start()
  s.x=400
  for(let i=0;i<375;i++)advance(1/120)
  special()
  while(!s.links.length&&s.shots.length)advance(1/120)
  const link=s.links[0]
  function sample(steady){
   g.clearRect(0,0,800,450)
   drawLink(link,steady)
   return g.getImageData(395,141,10,24).data.some(Boolean)
  }
  const initial=sample(false)
  for(let i=0;i<6;i++)advance(1/120)
  const moving=sample(false)
  sceneTime+=8
  return [initial,moving,sample(false),sample(true),!!link.done]
 })
 assert.deepEqual(result,[false,true,true,false,false])
})
