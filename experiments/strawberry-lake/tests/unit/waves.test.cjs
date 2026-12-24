const test=require('node:test')
const assert=require('node:assert/strict')
const {move}=require('../../waves.js')
const Waves=require('../../waves.js')
const lake=require('../../boss.js')
const foes=require('../../foes.js')

test('warning stripes merge overlaps and never point to slivers',()=>{
 const lanes=[{x:256},{x:100},{x:164}]
 assert.deepEqual(Waves.warning(lanes).bands,[{start:55,end:209},{start:211,end:301}])
 assert.equal(lanes[0].x,256)
 assert.equal(Waves.warning([]).opening,null)
 assert.equal(Waves.warning([100,200,300,400,500,600,700]).opening,null)
})

test('each boss points to the widest playable gap in its actual volley',()=>{
 for(const stage of [1,3,5,7,10]){
  const boss=stage===1?lake:foes
  const b=boss.create(stage)
  for(let i=0;i<20;i++){
   if(stage===10&&i===10)b.enraged=true
   const drops=[]
   const spawn=x=>drops.push(x)
   boss.step(b,b.next-b.time-.5,spawn)
   const {opening,bands,centers}=Waves.warning(b.lanes)
   const vent=boss.step(b,.501,spawn)
   if(stage===7&&vent!==undefined)drops.push(vent)
   assert.deepEqual(centers,drops.sort((a,b)=>a-b))
   let longest=0,run=0
   for(let x=62;x<=738;x++){
    const danger=drops.some(cx=>Math.abs(cx-x)<45)
    assert.equal(bands.some(band=>x>band.start&&x<band.end),danger)
    run=danger?0:run+1
    longest=Math.max(longest,run)
   }
   assert.ok(opening)
   assert.equal(opening.width,longest-1)
   assert.ok(drops.every(cx=>Math.abs(cx-opening.x)>=45+18))
  }
 }
})

test('all stages respect final lanes and boss warnings',()=>{
 for(let n=1;n<=10;n++){
  const m={x:170,origin:170,y:269,born:0,v:100}
  move(m,n,1.3,.01)
  assert.equal(m.x,170)
  m.y=130
  m.volley=true
  move(m,n,.75,.01)
  assert.deepEqual([m.x,m.y],[170,131])
 }
})
test('forest sweets bounce high up but commit to their lane before reaching Taro',()=>{
 for(const role of ['gummy',undefined]){
  for(const kind of [0,1]){
   const m={origin:320,y:50,kind,role,born:0,v:250}
   move(m,4,.65,1/120)
   assert.notEqual(m.x,m.origin)
   for(let i=0;i<80;i++){
    m.y=170+i
    move(m,4,1+i/120,1/120)
    assert.equal(m.x,m.origin)
   }
  }
 }
})

test('moving swarms never show a freeze cue',()=>{
 const m={origin:200,y:0,born:0,v:100,swarm:true}
 move(m,6,.7,.01)
 assert.equal(m.iced,false)
 assert.equal(m.y,1)
})

test('ice stops then releases and factory candies change lanes',()=>{
 const m={x:200,origin:200,y:0,born:0,v:100}
 move(m,6,.7,.01)
 assert.equal(m.iced,true)
 assert.equal(m.y,0)
 move(m,6,1.1,.01)
 assert.equal(m.iced,false)
 assert.ok(m.y>1)
 move(m,9,.9,.01)
 assert.equal(m.x,271)
})
