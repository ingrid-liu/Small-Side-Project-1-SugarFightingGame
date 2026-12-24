// Source clip, gain, source offset, maximum duration. Use only the original recordings.
const cues={
 shot:['point',.065,.075,.045],
 hit:['point',.24,0,.12],
 chain:['point',.34,0,.24],
 graze:['coin',.15,.08,.1],
 charge:['coin',.32,0,.3],
 launch:['point',.3,.04,.18],
 damage:['loss',.6,0,.23],
 arrival:['loss',.36,.18,.28],
 transition:['coin',.22,.03,.19],
 coin:['coin',.48,0,.45],
 loss:['loss',.85,0,.87]
}

// Own the live effect voices so pauses and mute also silence tails in flight.
function effectBus(context){
 const output=context.createGain()
 output.connect(context.destination)
 const active=new Set()
 const last=new Map()
 function clear(){
  for(const voice of active){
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
  if(!output.gain.value||active.size>=4||now-(last.get(key)??-1)<.065)return false
  last.set(key,now)
  return true
 }
 function connect(voice,envelope){
  active.add(voice)
  voice.onended=()=>active.delete(voice)
  voice.connect(envelope).connect(output)
 }
 function play(key,buffer){
  if(!buffer||!allow(key))return
  const [,gain,offset,limit]=cues[key]
  const duration=Math.min(limit,buffer.duration-offset)
  if(duration<=0)return
  const voice=context.createBufferSource(),volume=context.createGain()
  const now=context.currentTime
  voice.buffer=buffer
  volume.gain.setValueAtTime(0,now)
  volume.gain.linearRampToValueAtTime(gain,now+duration*.05)
  volume.gain.linearRampToValueAtTime(gain,now+duration*.75)
  volume.gain.linearRampToValueAtTime(0,now+duration)
  connect(voice,volume)
  voice.start(now,offset,duration)
 }
 return {level,allow,connect,clear,play}
}

// Ease the existing backing track under story beats and card decisions.
function musicFader(clip){
 let pending
 return function set(volume,immediate=false){
  cancelAnimationFrame(pending)
  if(immediate||!volume||clip.paused||clip.volume===volume){
   clip.volume=volume
   return
  }
  const from=clip.volume,start=performance.now()
  function tick(now){
   const fraction=Math.min(1,Math.max(0,(now-start)/320))
   clip.volume=fraction===1?volume:from+(volume-from)*fraction
   if(fraction<1)pending=requestAnimationFrame(tick)
  }
  pending=requestAnimationFrame(tick)
 }
}
if(typeof module!=='undefined')module.exports={effectBus,musicFader,cues}
