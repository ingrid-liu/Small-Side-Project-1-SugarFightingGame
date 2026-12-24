const test=require('node:test')
const assert=require('node:assert/strict')
const Chain=require('../../chain.js')
const shortcake=require('../../boss.js')
const foes=require('../../foes.js')

function run(stage=1){
 const encounter=stage===1?shortcake:foes
 return {encounter,boss:encounter.create(stage),x:400,power:100,world:0,ice:0,
  ids:[],parry:false,sweets:[],shots:[]}
}

test('a locked strike invalidates a late chain unless the player can survive it',()=>{
 const field={...run(),boss:null,life:1,used:[],hazard:{next:.1,centers:[400,565]},
  sweets:[400,500].map(x=>({x,origin:x,y:45,v:0,born:0,volley:true}))}
 assert.equal(Chain.preview(field,9).length,0)
 for(const safe of [{life:2},{safe:.11},{ids:['shield']},{ids:['freeze'],ice:10}]){
  assert.equal(Chain.preview({...field,...safe},9).length,2)
 }
 assert.equal(Chain.preview({...field,safe:.09},9).length,0)
})

test('an impact on the last tick still scores, but the next tick cannot',()=>{
 const s={...run(),boss:null,life:1,used:[],
  sweets:[400,500].map(x=>({x,origin:x,y:216,v:0,born:0,volley:true}))}
 const terminal={hazard:{next:1/120,centers:[400]}}
 for(const last of [terminal,{t:59.999}]){
  assert.equal(Chain.preview({...s,...last},8).length,2)
  const later=s.sweets.map(m=>({...m,y:213}))
  assert.equal(Chain.preview({...s,...last,sweets:later},8).length,0)
 }
})

test('a new boss or combat ending can invalidate an otherwise clear route',()=>{
 const s=run()
 s.sweets=[400,490].map(x=>({x,origin:x,y:45,v:0,born:0}))
 const field={...s,boss:null,encounter:null}
 assert.equal(Chain.preview(field,1).length,2)
 assert.equal(Chain.preview({...field,t:39.95},1).length,0)
 assert.equal(Chain.preview({...field,t:39.95,ids:['freeze'],ice:10},1).length,0)
 assert.equal(Chain.preview({...field,t:59.95},2).length,0)
 s.boss.hp=1
 s.shots=[{x:400,y:150,v:460}]
 assert.equal(Chain.preview(s,1).length,0)
})

test('an announced volley can intercept a direct shot before reaching the boss',()=>{
 const s=run()
 s.boss.next=.08
 s.boss.lanes=[400]
 assert.deepEqual(Chain.aim(s,1),{route:[],damage:0})
 assert.deepEqual(s.boss.lanes,[400])
})

test('only a fully charged direct hit deals damage to Shortcake',()=>{
 const s=run()
 assert.deepEqual(Chain.aim(s,1),{route:[],damage:3})
 assert.deepEqual(Chain.aim({...s,power:99},1),{route:[],damage:0})
 assert.deepEqual(Chain.aim({...s,x:100},1),{route:[],damage:0})
 s.sweets.push({x:400,origin:400,y:200,v:50,born:0})
 assert.deepEqual(Chain.aim(s,1),{route:[],damage:0,blocker:s.sweets[0]})
})

test('aim accounts for Shortcake moving into and out of range during flight',()=>{
 const s=run()
 // Shortcake starts at x=400 with a half-width of 76 and moves right.
 assert.deepEqual(Chain.aim({...s,x:495},1),{route:[],damage:3})
 assert.deepEqual(Chain.aim({...s,x:340},1),{route:[],damage:0})
})

for(const stage of [3,5,7,10]){
 test(`stage ${stage} predicts direct damage from Stitch and active parry`,()=>{
  const s=run(stage)
  for(const [ids,parry,damage] of [
   [['parry'],false,3],
   [['parry','stitch'],false,5],
   [['parry'],true,6],
   [['parry','stitch'],true,8]
  ]){
   assert.deepEqual(Chain.aim({...s,ids,parry},stage),{route:[],damage})
  }
 })
}

test('predicting a cleared lane leaves the live boss, sweets and shots unchanged',()=>{
 const s=run()
 s.sweets.push({x:400,origin:400,y:200,v:50,born:0})
 s.shots.push({x:400,y:220,v:460},{x:400,y:140,v:460,volley:{hits:0}})
 const before={...structuredClone({...s,encounter:null}),encounter:s.encounter}
 assert.deepEqual(Chain.aim(s,1),{route:[],damage:3})
 assert.deepEqual(s,before)
})
