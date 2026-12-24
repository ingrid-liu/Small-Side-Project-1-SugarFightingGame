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
 graze:['graze',.32,0,.22],
 charge:['charge',.62,0,.33],
 launch:['launch',.48,0,.32],
 damage:['damage',.52,0,.16],
 arrival:['arrival',.49,0,.36],
 warning:['warning',.59,0,.28],
 zap:['zap',.52,0,.35,1.16],
 inferno:['transition',.77,0,.52,.46],
 hatch:['pop',.56,0,.45,.56],
 vent:['transition',.60,0,.52,.63],
 press:['press',.68,0,.35,.68],
 transition:['transition',.58,0,.52],
 deal:['deal',.56,0,.32],
 coin:['coin',.48,0,.4],
 loss:['loss',.68,0,.22]
}

// Ordinary hits never interrupt other sounds. Higher tiers can claim a
// lower tier's slot, oldest first, without increasing the four-voice cap.
const cueTier={
 shot:0,hit:1,charm:1,graze:1,
 chain:2,zap:2,press:2,vent:2,transition:2,
 charge:3,launch:3,arrival:3,
 inferno:4,hatch:2,
 warning:4,damage:4,deal:5,coin:5,loss:5
}

// Own the live effect voices so pauses and mute also silence tails in flight.
function effectBus(context,bank=cues,clock=()=>performance.now()/1000){
 const output=context?.createGain()
 output?.connect(context.destination)
 let master=1
 const active=new Map()
 const last=new Map()
 function stop(voice){
  if(!active.delete(voice))return
  if(voice.media){
   clearTimeout(voice.timer)
   voice.media.pause()
  }else{
   voice.disconnect()
   voice.stop()
  }
 }
 function clear(){
  for(const voice of active.keys())stop(voice)
  last.clear()
 }
 function level(volume){
  master=volume
  if(output)output.gain.value=volume
  if(!volume)clear()
  else for(const [voice,key] of active)if(voice.media)voice.media.volume=volume*bank[key][1]
 }
 function allow(key,media){
  const now=clock()
  if(!master||now-(last.get(key)??-1)<.065)return false
  if(media)for(const voice of active.keys())if(voice.media===media)stop(voice)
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
   stop(victim)
  }
  last.set(key,now)
  return true
 }
 function connect(voice,envelope,key){
  active.set(voice,key)
  voice.onended=()=>active.delete(voice)
  voice.connect(envelope).connect(output)
 }
 function play(key,buffer,onStart){
  if(!buffer)return
  const [,gain,offset,limit,rate=1]=bank[key]
  const duration=Math.min(limit,buffer.duration-offset)
  if(duration<=0||!allow(key))return
  const voice=context.createBufferSource(),volume=context.createGain()
  const now=context.currentTime
  voice.buffer=buffer
  if(rate!==1)voice.playbackRate.value=rate
  const end=duration/rate
  volume.gain.setValueAtTime(0,now)
  volume.gain.linearRampToValueAtTime(gain,now+end*.05)
  volume.gain.linearRampToValueAtTime(gain,now+end*.75)
  volume.gain.linearRampToValueAtTime(0,now+end)
  connect(voice,volume,key)
  voice.start(now,offset,duration)
  onStart?.()
 }
 function fallback(key,media,onStart){
  // Reuse one element per recording. A stale play promise must never
  // pause a newer cue using the same element (notably portal and vent).
  const [,gain,offset,duration,rate=1]=bank[key]
  if(!allow(key,media))return
  const voice={media}
  active.set(voice,key)
  media.volume=master*gain
  media.playbackRate=rate
  media.preservesPitch=false
  media.currentTime=offset
  media.play().then(()=>{
   if(!active.has(voice))return
   const left=Math.max(0,offset+duration-media.currentTime)
   if(left>0)onStart?.()
   voice.timer=setTimeout(()=>stop(voice),left*1000/rate)
  },()=>active.delete(voice))
 }
 return {level,allow,connect,clear,play,fallback}
}

// Ease the existing backing track under story beats and card decisions.
function musicFader(clip){
 let pending
 return function set(volume,immediate=false,onSilent,duration=320){
  cancelAnimationFrame(pending)
  if(immediate||(!volume&&!onSilent)||clip.paused||clip.volume===volume){
   clip.volume=volume
   if(!volume)onSilent?.()
   return
  }
  const from=clip.volume,start=performance.now()
  function tick(now){
   const fraction=Math.min(1,Math.max(0,(now-start)/duration))
   clip.volume=fraction===1?volume:from+(volume-from)*fraction
   if(fraction<1)pending=requestAnimationFrame(tick)
   else if(!volume)onSilent?.()
  }
  pending=requestAnimationFrame(tick)
 }
}
// The temporary dip never changes the player's saved volume. A scene
// change cancels the release before the next track takes over.
function warningMix(){
 let release
 function cancel(){
  clearTimeout(release)
  release=undefined
 }
 function dip(track,volume){
  cancel()
  if(!volume||track.clip.paused)return
  track.fade(volume*.5,false,null,40)
  release=setTimeout(()=>{
   release=undefined
   if(!track.clip.paused)track.fade(volume,false,null,260)
  },cues.warning[3]*1000)
 }
 return {dip,cancel}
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
if(typeof module!=='undefined')module.exports={effectBus,musicFader,warningMix,cues,scenePreset,sceneGains,sceneEQ}
