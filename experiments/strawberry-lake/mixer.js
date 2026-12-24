// Source clip, gain, source offset, maximum duration.
const originalCombat={
 shot:['point',.065,.075,.045],
 hit:['point',.24,0,.12],
 chain:['point',.34,0,.24]
}
const cues={
 charm:['charm',.32,0,.32],
 shot:['leaf',.31,.018,.12],
 hit:['pop',.30,.024,.29],
 chain:['spark',.68,.066,.32],
 graze:['coin',.15,.08,.1],
 charge:['coin',.32,0,.3],
 launch:['point',.3,.04,.18],
 damage:['loss',.6,0,.23],
 arrival:['loss',.36,.18,.28],
 warning:['loss',.72,.43,.16],
 zap:['zap',.49,0,.35],
 press:['press',.55,0,.35],
 transition:['coin',.22,.03,.19],
 coin:['coin',.48,0,.45],
 loss:['loss',.85,0,.87]
}

// Ordinary hits never interrupt other sounds. Higher tiers can claim a
// lower tier's slot, oldest first, without increasing the four-voice cap.
const cueTier={
 shot:0,hit:1,charm:1,graze:1,
 chain:2,zap:2,press:2,transition:2,
 charge:3,launch:3,arrival:3,
 warning:4,damage:4,coin:5,loss:5
}
const cueRate={warning:1.35,damage:.78,arrival:.9}

// Own the live effect voices so pauses and mute also silence tails in flight.
function effectBus(context,bank=cues){
 const output=context.createGain()
 output.connect(context.destination)
 const active=new Map()
 const last=new Map()
 function clear(){
  for(const voice of active.keys()){
   voice.disconnect()
   voice.stop()
  }
  active.clear()
  last.clear()
 }
 function level(volume){
  output.gain.value=volume
  if(!volume)clear()
 }
 function allow(key){
  const now=context.currentTime
  if(!output.gain.value||now-(last.get(key)??-1)<.065)return false
  if(active.size>=4){
   let lowest=cueTier[key]??0
   if(lowest<2)return false
   let victim
   for(const [voice,kind] of active){
    if(cueTier[kind]<lowest){
     lowest=cueTier[kind]
     victim=voice
    }
   }
   if(!victim)return false
   active.delete(victim)
   victim.disconnect()
   victim.stop()
  }
  last.set(key,now)
  return true
 }
 function connect(voice,envelope,key){
  active.set(voice,key)
  voice.onended=()=>active.delete(voice)
  voice.connect(envelope).connect(output)
 }
 function play(key,buffer){
  if(!buffer)return
  const [,gain,offset,limit]=bank[key]
  const duration=Math.min(limit,buffer.duration-offset)
  if(duration<=0||!allow(key))return
  const voice=context.createBufferSource(),volume=context.createGain()
  const now=context.currentTime
  voice.buffer=buffer
  const rate=cueRate[key]??1
  if(rate!==1)voice.playbackRate.value=rate
  // start() uses source seconds, while the envelope uses wall time.
  const length=duration/rate
  volume.gain.setValueAtTime(0,now)
  volume.gain.linearRampToValueAtTime(gain,now+length*.05)
  volume.gain.linearRampToValueAtTime(gain,now+length*.75)
  volume.gain.linearRampToValueAtTime(0,now+length)
  connect(voice,volume,key)
  voice.start(now,offset,duration)
 }
 return {level,allow,connect,clear,play}
}

// Ease the existing backing track under story beats and card decisions.
function musicFader(clip){
 let pending
 return function set(volume,immediate=false,onSilent){
  cancelAnimationFrame(pending)
  if(immediate||(!volume&&!onSilent)||clip.paused||clip.volume===volume){
   clip.volume=volume
   if(!volume)onSilent?.()
   return
  }
  const from=clip.volume,start=performance.now()
  function tick(now){
   const fraction=Math.min(1,Math.max(0,(now-start)/320))
   clip.volume=fraction===1?volume:from+(volume-from)*fraction
   if(fraction<1)pending=requestAnimationFrame(tick)
   else if(!volume)onSilent?.()
  }
  pending=requestAnimationFrame(tick)
 }
}
const sceneGains={Story:[1,-2,-5],Menu:[-2,0,2],Battle:[-3,-3,1],Boss:[3,-1,-2]}
function scenePreset(state,hasBoss){
 if(['play','pause','draft'].includes(state))return hasBoss?'Boss':'Battle'
 return ['intro','enter','map','won','recap'].includes(state)?'Story':'Menu'
}

function sceneEQ(context,track,output=context.destination){
 const filters=[['lowshelf',220],['peaking',2200],['highshelf',5000]].map(([type,hz])=>{
  const node=context.createBiquadFilter()
  node.type=type
  node.frequency.value=hz
  return node
 })
 // Build the graph before attaching the element: a track can only be bound once.
 filters[0].connect(filters[1]).connect(filters[2]).connect(output)
 const source=context.createMediaElementSource(track)
 try{source.connect(filters[0])}catch(error){
  source.connect(output)
  throw error
 }
 let current=null
 function select(name){
  if(name===current)return
  current=name
  const gains=sceneGains[name]||[0,0,0]
  filters.forEach((node,i)=>node.gain.setTargetAtTime(gains[i],context.currentTime,.055))
 }
 return {select,filters}
}
if(typeof module!=='undefined')module.exports={effectBus,musicFader,cues,scenePreset,sceneGains,sceneEQ}
