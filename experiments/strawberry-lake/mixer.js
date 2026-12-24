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
 function hit(buffer){
  if(!allow('point'))return
  const voice=context.createBufferSource(),volume=context.createGain()
  const now=context.currentTime
  voice.buffer=buffer
  volume.gain.setValueAtTime(.24,now)
  volume.gain.linearRampToValueAtTime(.24,now+.09)
  volume.gain.linearRampToValueAtTime(0,now+.12)
  connect(voice,volume)
  voice.start(now,0,.12)
 }
 return {level,allow,connect,clear,hit}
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
if(typeof module!=='undefined')module.exports={effectBus,musicFader}
