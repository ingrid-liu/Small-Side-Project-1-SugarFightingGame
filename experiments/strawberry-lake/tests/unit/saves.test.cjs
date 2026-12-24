const {test}=require('node:test')
const assert=require('node:assert/strict')
const system=require('../../saves.js')
const gear=require('../../gear.js'),wardrobe=require('../../wardrobe.js')
function create(data={}){
 const db={getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v}
 return system(gear,wardrobe,10,()=>db)
}
test('matching scarves travel with earned stars and cannot be imported early',()=>{
 const saves=create()
 const data={...saves.fresh(),highest:6,scarf:true}
 for(let i=0;i<5;i++)data.mastery[i]={chain:3,clean:true}
 assert.deepEqual(saves.parseImport(saves.portable(data).text),data)
 assert.throws(()=>saves.parse(JSON.stringify({...data,scarf:1})))
 data.mastery[0].clean=false
 assert.throws(()=>saves.parseImport(JSON.stringify(data)))
 delete data.scarf
 assert.deepEqual(saves.parseImport(JSON.stringify(data)),data)
})

test('Opal Star survives portable backups only with complete mastery',()=>{
 const saves=create()
 const gold={...saves.fresh(),completed:true,highest:10,wearing:true,
  mastery:Array.from({length:10},()=>({chain:3,clean:true}))}
 const opal={...gold,prism:true}
 assert.ok(!saves.same(gold,opal))
 assert.deepEqual(saves.parseImport(saves.portable(opal).text),opal)
 assert.deepEqual(saves.parse(JSON.stringify(gold)),gold)
 for(const patch of [{wearing:false},{prism:1},{mastery:undefined},{completed:false},
  {mastery:[{chain:2,clean:true},...gold.mastery.slice(1)]},
  {mastery:[{chain:4,clean:false},...gold.mastery.slice(1)]}]){
  assert.throws(()=>saves.parseImport(JSON.stringify({...opal,...patch})))
 }
})

test('damaged active progress exposes a readable backup but protects the record',()=>{
 const backup=create().fresh()
 backup.highest=4
 const raw=JSON.stringify({...backup,highest:42,restorePoint:backup})
 const db={'taro.journey':raw},saves=create(db)
 saves.load()
 assert.ok(saves.protected())
 assert.deepEqual(saves.restorePoint(),backup)
 assert.equal(saves.store(backup),false)
 assert.equal(db['taro.journey'],raw)
 db['taro.journey']=JSON.stringify({...backup,version:99,restorePoint:backup})
 saves.load()
 assert.equal(saves.restorePoint(),null)
})

test('portable copy keeps valid cards and never edits original legacy kits',()=>{
 const saves=create(),run=saves.fresh()
 run.highest=6
 run.entries[4]=['heart','double','mochi','pierce']
 run.entries[5]=['freeze','pulse','shield','heart','mochi']
 const before=JSON.stringify(run)
 const {text,omitted}=saves.portable(run)
 assert.deepEqual(omitted,[{stage:5,id:'double'},{stage:6,id:'pulse'}])
 assert.deepEqual(saves.parseImport(text).entries.slice(4,6),
  [['heart','mochi','pierce'],['freeze','shield','heart','mochi']])
 assert.equal(JSON.stringify(run),before)
 assert.throws(()=>saves.parseImport(before),/drafts/)
})

test('even a locked legacy record changed in another window prevents migration',()=>{
 const db={},saves=create(db),run=saves.load()
 db['taro.best.9']='3400'
 assert.equal(saves.store(run),false)
 assert.equal(db['taro.journey'],undefined)
})

test('an identical import never displaces the previous journey',()=>{
 const db={},a=create(db),original=a.load()
 original.records[0]=300
 const empty=a.fresh()
 assert.ok(a.store(empty,original))
 assert.ok(a.store(empty,empty))
 const b=create(db)
 assert.deepEqual(b.load(),empty)
 assert.deepEqual(b.restorePoint(),original)
})

test('checkpoints keep one previous campaign and never nest it',()=>{
 const db={},a=create(db),first=a.load()
 const second={...first,highest:2}
 assert.ok(a.store(second,first))
 const b=create(db),active=b.load()
 assert.deepEqual(active,second)
 assert.deepEqual(b.restorePoint(),first)
 active.records[0]=300
 assert.ok(b.store(active))
 assert.equal(a.store(first,second),false)
 assert.deepEqual(b.restorePoint(),first)
 assert.ok(b.store(b.restorePoint(),active))
 const c=create(db)
 assert.deepEqual(c.load(),first)
 assert.deepEqual(c.restorePoint(),active)
 assert.equal(JSON.parse(db['taro.journey']).restorePoint.restorePoint,undefined)
})
test('failed replacements preserve both campaigns and damaged recovery data stays isolated',()=>{
 let text=null,full=false
 const a=system(gear,wardrobe,10,()=>({
  getItem:k=>k==='taro.journey'?text:null,
  setItem(k,v){if(full)throw Error('full');text=v}
 }))
 const first=a.load(),second={...first,highest:2}
 assert.ok(a.store(second,first))
 const before=text
 full=true
 assert.equal(a.store(first,second),false)
 assert.equal(text,before)
 assert.deepEqual(a.restorePoint(),first)
 text=JSON.stringify({...second,restorePoint:{version:99}})
 assert.deepEqual(a.load(),second)
 assert.equal(a.restorePoint(),null)
})
test('imports require distinct draft slots while local checkpoints remain readable',()=>{
 const saves=create(),run=saves.load()
 run.highest=6
 run.entries[4]=['heart','double']
 assert.throws(()=>saves.parseImport(JSON.stringify(run)),/drafts/)
 assert.ok(saves.store(run))
 assert.deepEqual(saves.load().entries[4],['heart','double'])
 run.entries[4]=['double','mochi','revive','pierce']
 run.entries[5]=['double','heart','freeze']
 assert.throws(()=>saves.parseImport(JSON.stringify(run)),/drafts/)
 run.entries[5]=['heart','double','shield']
 assert.deepEqual(saves.parseImport(JSON.stringify(run)).entries,run.entries)
})

test('late cards persist only after the stage that offers them',()=>{
 const saves=create()
 const run=saves.load()
 run.highest=10
 for(const [card,stage] of [['parry',7],['vine',8]]){
  run.entries[stage-1]=[card]
  assert.throws(()=>saves.parse(JSON.stringify(run)),/Invalid stage/)
  run.entries[stage-1]=[]
  run.entries[stage]=[card]
  assert.deepEqual(saves.parse(JSON.stringify(run)).entries[stage],[card])
 }
})

test('legacy saves retain valid checkpoints and isolate bad entries',()=>{
 const db={'taro.stage2':'yes','taro.musicBox':'yes','taro.crown':'yes','taro.highest':'10',
  'taro.best.1':'Infinity','taro.best.2':'-1','taro.best.3':'1.5','taro.best.4':'1300',
  'taro.entry.2':'{','taro.entry.3':'["shield","storm"]','taro.entry.4':'["dash","dash"]',
  'taro.outfit':'{"boots":10,"clip":5}'}
 const saves=create(db),run=saves.load()
 assert.deepEqual(run.records.slice(0,4),[0,0,0,1300])
 assert.deepEqual(run.entries.slice(1,4),[[],['shield'],[]])
 assert.deepEqual(run.outfit,{boots:0,clip:5})
 assert.equal(run.wearing,true)
 assert.equal(run.completed,false)
 assert.equal(db['taro.journey'],undefined)
 assert.ok(saves.store(run))
 db['taro.highest']='5'
 assert.deepEqual(create(db).load(),run)
})
test('invalid, premature or duplicate gear and inconsistent saves cannot replace progress',()=>{
 const db={},saves=create(db),run=saves.load()
 assert.ok(saves.store(run))
 const before=db['taro.journey']
 for(const change of [
  {version:2},{game:'Other'},{highest:11},{completed:true},{wearing:true},
  {records:[]},{records:[-1,...run.records.slice(1)]},{outfit:{boots:4,clip:0}},
  ...[['storm'],['shield','shield'],['unknown']].map(ids=>({highest:3,entries:[[],[],ids,...run.entries.slice(3)]}))
 ]){
  assert.equal(saves.store({...run,...change},run),false)
  assert.equal(db['taro.journey'],before)
 }
 assert.throws(()=>saves.parse(' '.repeat(9000)+before))
})
test('older backups preserve clears without inventing special achievements',()=>{
 const saves=create({'taro.stage2':'yes'})
 const data=saves.load()
 delete data.mastery
 const restored=saves.parse(JSON.stringify(data))
 assert.deepEqual(restored.mastery[0],{chain:0,clean:false})
 restored.mastery[1].clean=true
 assert.equal(saves.store(restored),false)
 restored.mastery[1].clean=false
 restored.mastery[0].chain=17
 assert.equal(saves.store(restored),false)
})

test('newer snapshots and other windows are never silently overwritten',()=>{
 const db={'taro.journey':'{"version":99}','taro.stage2':'yes'}
 const saves=create(db),run=saves.load()
 assert.equal(run.highest,2)
 assert.equal(saves.store(run),false)
 assert.equal(db['taro.journey'],'{"version":99}')
 assert.equal(saves.store(run,run),false)
 assert.equal(db['taro.journey'],'{"version":99}')
 delete db['taro.journey']
 saves.load()
 assert.ok(saves.store(run))
 const other=create(db),second=other.load()
 second.records[0]=2500
 assert.ok(other.store(second))
 assert.equal(saves.store(run),false)
 assert.equal(saves.store(run,run),false)
 assert.equal(create(db).load().records[0],2500)
})
test('legacy progress changed in another tab blocks initial import',()=>{
 const db={},saves=create(db),run=saves.load()
 db['taro.stage2']='yes'
 assert.equal(saves.store(run,run),false)
 assert.equal(db['taro.journey'],undefined)
 assert.equal(saves.load().highest,2)
})
test('failed writes preserve the previous checkpoint and allow retry',()=>{
 let raw=null,full=false
 const saves=system(gear,wardrobe,10,()=>({
  getItem:k=>k==='taro.journey'?raw:null,
  setItem(k,value){if(full)throw Error('full');raw=value}
 }))
 const run=saves.load()
 assert.ok(saves.store(run))
 full=true
 run.highest=2
 assert.equal(saves.store(run),false)
 assert.equal(saves.parse(raw).highest,1)
 full=false
 assert.ok(saves.store(run))
 assert.equal(saves.parse(raw).highest,2)
})
