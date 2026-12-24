const test=require('node:test')
const assert=require('node:assert/strict')
const {checkRelaunch}=require('../../desktop/relaunch.cjs')
const campaign={completed:true,highest:10,records:Array(10).fill(700),outfit:{boots:3}}
const saved='WebKit: controls, ten stages, ending, reload and recap passed.\nSaved: '+JSON.stringify(campaign)

test('Mac 13 never claims cross-process verification',()=>{
 const result=checkRelaunch('app',13,(_,args,{env})=>{
  assert.equal(env.SUGAR_QA_PROFILE,undefined)
  assert.deepEqual(args,['--smoke-test'])
  return saved
 })
 assert.match(result,/requires macOS 14/)
})

test('a new profile per run, same profile through cleanup, including failed restores',()=>{
 const ids=new Set()
 for(const mode of ['ok','changed','crash','cleanup']){
  const calls=[]
  const check=()=>checkRelaunch('app',15,(file,args,{env})=>{
   assert.equal(file,'app')
   assert.equal(args[0],'--smoke-test')
   const id=env.SUGAR_QA_PROFILE
   assert.match(id,/^53465141-[a-f0-9-]{27}$/)
   if(!calls.length)assert.ok(!ids.has(id))
   ids.add(id)
   calls.push([id,args[1]])
   if(args[1]==='--cleanup')return mode==='cleanup'?'failed':'WebKit: QA profile removed.'
   if(args[1]==='--restore'){
    if(mode==='crash')throw Error('crash')
    return 'Restored: '+JSON.stringify(mode==='changed'?{...campaign,outfit:{boots:4}}:campaign)
   }
   return saved
  })
  if(mode==='ok')assert.match(check(),/restoration passed/)
  else assert.throws(check,/changed|crash|QA profile removed/)
  assert.deepEqual(calls.map(c=>c[1]),[undefined,'--restore','--cleanup'])
  assert.equal(new Set(calls.map(c=>c[0])).size,1)
 }
})
