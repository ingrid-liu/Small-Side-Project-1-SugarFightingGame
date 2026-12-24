const {test}=require('node:test')
const assert=require('node:assert/strict')
const {effectBus,musicFader}=require('../../mixer.js')

test('hazard impacts replace ordinary shots without interrupting danger cues',()=>{
 for(const key of ['zap','press']){
  const stopped=[]
  const bus=effectBus({currentTime:1,createGain:()=>({gain:{value:1},connect(){}})})
  for(const kind of ['damage','warning','chain','shot']){
   bus.connect({connect:()=>({connect(){}}),disconnect(){},stop(){stopped.push(kind)}},{},kind)
  }
  assert.ok(bus.allow(key))
  assert.deepEqual(stopped,['shot'])
 }
})

test('chain sparks can replace gunfire but never a warning',()=>{
 const stopped=[]
 const bus=effectBus({currentTime:1,createGain:()=>({gain:{value:1},connect(){}})})
 for(const key of ['warning','hit','shot','charge']){
  bus.connect({connect:()=>({connect(){}}),disconnect(){},stop(){stopped.push(key)}},{},key)
 }
 assert.ok(bus.allow('chain'))
 assert.deepEqual(stopped,['shot'])
})

test('sample windows stay in the existing recordings and close the volume envelope',()=>{
 const {cues}=require('../../mixer.js')
 const samples={coin:{duration:.4},loss:{duration:.22},charm:{duration:.6},
  graze:{duration:.22},charge:{duration:.33},launch:{duration:.32},transition:{duration:.52},deal:{duration:.32},
  damage:{duration:.16},warning:{duration:.28},arrival:{duration:.36},
  leaf:{duration:.4},pop:{duration:.5},spark:{duration:.6},zap:{duration:.36},press:{duration:.36}}
 const calls=[]
 const context={
  currentTime:4,
  createGain:()=>({connect(){},gain:{
   setValueAtTime:(...args)=>calls.push(args),linearRampToValueAtTime:(...args)=>calls.push(args)
  }}),
  createBufferSource:()=>({playbackRate:{value:1},connect:node=>node,start(...args){calls.push([this.buffer,...args]);this.onended()}})
 }
 const bus=effectBus(context)
 bus.level(.65)
 for(const [key,[id,gain,offset,duration,rate=1]] of Object.entries(cues)){
  calls.length=0
  bus.play(key,samples[id])
  assert.ok(offset+duration<=samples[id].duration)
  assert.deepEqual(calls[0],[0,4])
  assert.equal(calls[1][0],gain)
  assert.deepEqual(calls[3],[0,4+duration/rate])
  assert.deepEqual(calls[4],[samples[id],4,offset,duration])
 }
})

test('duplicate hits are rate limited and mute drops all tails',()=>{
 const output={gain:{},connect(){}}
 const context={currentTime:0,createGain:()=>output}
 const bus=effectBus(context,undefined,()=>context.currentTime)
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

test('warning displaces a shot only when playable and never exceeds four voices',()=>{
 const events=[]
 const context={currentTime:1,createGain:()=>({connect(){},gain:{
  setValueAtTime(){},linearRampToValueAtTime(){}
 }}),createBufferSource:()=>({
  playbackRate:{value:1},connect:node=>node,start(){events.push('start')},stop(){events.push('stop')},disconnect(){}
 })}
 const bus=effectBus(context)
 bus.level(1)
 const voices=['damage','shot','chain','hit'].map(key=>{
  const voice={connect:node=>node,disconnect(){},stop(){events.push(key)}}
  bus.connect(voice,context.createGain(),key)
  return voice
 })
 bus.play('warning',{duration:0})
 assert.deepEqual(events,[])
 bus.play('warning',{duration:.28})
 voices[1].onended()
 bus.play('warning',{duration:.28})
 assert.deepEqual(events,['shot','start'])
 assert.equal(bus.allow('hit'),false)
 bus.level(0)
 assert.deepEqual(events,['shot','start','damage','chain','hit','stop'])
})

test('charge, launch and results survive sustained fire without silencing warnings',()=>{
 for(const cue of ['charge','launch','coin','loss','arrival']){
  const stopped=[]
  const bus=effectBus({currentTime:1,createGain:()=>({gain:{value:1},connect(){}})})
  for(const key of ['warning','chain','hit','damage']){
   bus.connect({connect:()=>({connect(){}}),disconnect(){},stop(){stopped.push(key)}},{},key)
  }
  assert.ok(bus.allow(cue))
  assert.deepEqual(stopped,['hit'])
 }
})

test('a late media start cannot stop a replacement or revive a muted cue',async t=>{
 const starts=[],timers=[]
 t.mock.method(global,'setTimeout',(fn,delay)=>{timers.push({fn,delay});return timers.length})
 t.mock.method(global,'clearTimeout',()=>{})
 const media={play:()=>new Promise(resolve=>starts.push(resolve)),pause(){this.pauses++},pauses:0}
 const bus=effectBus(null)
 bus.fallback('vent',media)
 bus.fallback('transition',media)
 assert.equal(media.pauses,1)
 starts[1]()
 starts[0]()
 await Promise.resolve()
 assert.equal(timers.length,1)
 assert.equal(timers[0].delay,520)
 bus.clear()
 bus.fallback('vent',media)
 bus.level(0)
 starts[2]()
 await Promise.resolve()
 assert.equal(timers.length,1)
 assert.equal(media.pauses,3)
})

test('only an audible media warning requests music focus',async()=>{
 const bus=effectBus(null)
 let starts=0
 const onStart=()=>starts++
 const clip={pause(){},play:()=>Promise.reject(Error('denied'))}
 bus.fallback('warning',clip,onStart)
 await Promise.resolve()
 assert.equal(starts,0)
 bus.clear()
 clip.play=()=>Promise.resolve()
 bus.fallback('warning',clip,onStart)
 bus.clear()
 await Promise.resolve()
 assert.equal(starts,0)
 bus.fallback('warning',clip,onStart)
 await Promise.resolve()
 bus.fallback('warning',clip,onStart)
 assert.equal(starts,1)
 bus.clear()
})

test('overlapping warnings share one release without compounding the dip',t=>{
 const {warningMix,cues}=require('../../mixer.js')
 const pending=new Map(),levels=[]
 let id=0
 t.mock.method(global,'setTimeout',(fn,ms)=>{
  assert.equal(ms,cues.warning[3]*1000)
  pending.set(++id,fn)
  return id
 })
 t.mock.method(global,'clearTimeout',key=>pending.delete(key))
 const track={clip:{paused:false,volume:.4},fade(volume,_,callback,duration){
  levels.push([volume,duration])
  track.clip.volume=volume
 }}
 const focus=warningMix()
 focus.dip(track,.4)
 focus.dip(track,.4)
 assert.equal(pending.size,1)
 pending.get(id)()
 assert.deepEqual(levels,[[.2,40],[.2,40],[.4,260]])
 pending.clear()
 focus.dip(track,.4)
 focus.cancel()
 track.clip.paused=true
 focus.dip(track,.4)
 assert.equal(pending.size,0)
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
