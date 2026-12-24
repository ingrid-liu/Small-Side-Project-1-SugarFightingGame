const {test}=require('node:test')
const assert=require('node:assert/strict')
const {effectBus,musicFader}=require('../../mixer.js')

test('duplicate hits are rate limited and mute drops all tails',()=>{
 const output={gain:{},connect(){}}
 const context={currentTime:0,createGain:()=>output}
 const bus=effectBus(context)
 bus.level(.5)
 assert.equal(output.gain.value,.5)
 assert.ok(bus.allow('hit'))
 context.currentTime=.03
 assert.ok(!bus.allow('hit'))
 context.currentTime=.07
 assert.ok(bus.allow('hit'))
 let stopped=0
 const voices=Array.from({length:4},()=>({
  connect(){return output},disconnect(){},stop(){stopped++}
 }))
 for(const v of voices)bus.connect(v,{})
 assert.ok(!bus.allow('charge'))
 voices[0].onended()
 assert.ok(bus.allow('charge'))
 bus.level(0)
 assert.equal(stopped,3)
 assert.ok(!bus.allow('hit'))
 bus.level(.7)
 assert.ok(bus.allow('hit'))
})

test('mute cancels a pending transition without restoring the old volume',t=>{
 const pending=new Map()
 let id=0
 t.after(()=>{delete global.cancelAnimationFrame;delete global.requestAnimationFrame})
 global.requestAnimationFrame=fn=>{pending.set(++id,fn);return id}
 global.cancelAnimationFrame=key=>pending.delete(key)
 const clip={volume:.8,paused:false}
 const set=musicFader(clip)
 set(.3)
 assert.equal(pending.size,1)
 set(0)
 assert.equal(clip.volume,0)
 assert.equal(pending.size,0)
 clip.paused=true
 set(1)
 assert.equal(clip.volume,1)
})
