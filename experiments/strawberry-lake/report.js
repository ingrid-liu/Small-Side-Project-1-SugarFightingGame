'use strict'
function initReport(){
 const buildId='GAME_BUILD_ID'
 const panel=get('report'),text=get('reportText'),rating=get('rating'),notice=get('reportStatus')
 const labels=English.report
 let revision=0
 function render(){
  revision++
  notice.textContent=labels.local
  const line=(key,values)=>msg('report',key,values)
  const lines=[ui.title+' | '+line('build',{id:buildId})]
  // Only describe the visible attempt, never the player's save or device.
  if(['pause','won','lost'].includes(state)){
   const result=state==='lost'&&s.life>0?labels.timeout:labels[state]
   const cards=ids=>ids.map(id=>English.gear[id].name).join(', ')
   lines.push(line('stage',{number:s.evil?11:stage,name:s.evil?Evil.title():levels[stage],result}),
    line('run',{time:s.t.toFixed(1),life:s.life,score:s.score}))
   if(s.boss&&s.arrival!=null)lines.push(line('boss',{name:campaign.stages[stage].boss,
    hp:s.boss.hp,max:s.boss.maxHp,time:(60-s.arrival).toFixed(1)}))
   if(s.fatal){
    const strike={7:'vent',8:'lightning',9:'press',10:'crown'}
    lines.push(line('cause',{source:s.boss?.cell&&s.fatal==='strike'?English.evil.fire:labels[s.fatal==='strike'?strike[stage]:s.fatal]}))
   }
   lines.push(line('shots',{shots:s.volleys,charged:s.charges}),
    line('chain',{best:s.best,grazes:s.grazes}),
    line('kit',{cards:cards(s.ids)||collection.none}))
   if(s.used.length)lines.push(line('used',{cards:cards(s.used)}))
   const time=value=>value==null?'-':value.toFixed(1)+'s'
   lines.push(line('first',{graze:time(s.first.graze),ready:time(s.first.ready)}),
    line('timing',{launch:time(s.first.launch),triple:time(s.first.triple)}))
  }else lines.push(labels[state])
  if(rating.value!=='skip')lines.push(labels.rating+': '+labels[rating.value])
  text.value=lines.join('\n')
 }
 get('showReport').onclick=()=>{
  rating.value='skip'
  render()
  panel.showModal()
 }
 rating.onchange=render
 get('closeReport').onclick=()=>panel.close()
 panel.onclose=()=>{revision++;text.value=''}
 get('copyReport').onclick=async()=>{
  const request=++revision
  try{
   await navigator.clipboard.writeText(text.value)
   if(request===revision)notice.textContent=labels.copied
  }catch{
   if(request!==revision||!panel.open)return
   text.focus()
   text.select()
   notice.textContent=labels.manual
  }
 }
}
