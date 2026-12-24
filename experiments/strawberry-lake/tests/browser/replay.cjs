// Shared deterministic inputs for the source suite and extracted builds.
module.exports=function replay(deliberate){
 const result=[]
 let seed=42
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32)
 Gear.offer=((offer)=>ids=>offer(ids,()=>0,stage))(Gear.offer)
 toggle(1)
 for(let n=1;n<=10;n++){
 if(n>1){toggle();Route.skip(route);toggle();toggle()}
 if(state==='enter')get('start').click()
 if(state!=='play'||stage!==n)throw Error('Failed to enter stage '+n)
 for(let i=0;i<7300&&['draft','play'].includes(state);i++){
 if(state==='draft'){
 const buttons=[...get('choices').children]
 const pick=['Fiber Shield','Double Greens','Protein Shake','Berry Heart','Juicer','Candy Magnet','Dinner Dash'].map(name=>buttons.find(b=>b.textContent.includes(name))).find(Boolean)
 ;(pick||buttons[0]).click()
 }
 if(deliberate&&s.power===100&&s.best<3&&!s.boss){
  releaseFire('key')
  const group=m=>s.sweets.filter(o=>o.y>0&&Math.hypot(o.x-m.x,o.y-m.y)<145).length>=3
  if(s.sweets.some(m=>m.y>85&&m.y<260&&Math.abs(m.x-s.x)<34&&group(m)))special()
 }else{
  if(!triggers.size)pressFire('key')
  if(s.power===100)special()
 }
 if(i%8===0){
 const target=s.boss?s.boss.x+34:400
 const threats=s.sweets.filter(m=>!m.passed&&m.y>155&&m.y<332)
 let best=Infinity,aim=s.x
 for(let x=65;x<=735;x+=10){
 if(s.hazard?.centers.some(center=>Math.abs(center-x)<65))continue
 if(s.boss?.lanes[0]?.vent&&Math.abs(x-s.boss.lanes[0].x)<65)continue
 const cost=Math.abs(x-target)+Math.abs(x-s.x)*.28+threats.reduce((v,m)=>{
  const dx=Math.abs(x-m.x)
  const near=Math.abs(s.x-m.x)
  const crosses=(s.x-m.x)*(x-m.x)<0
  return v+(dx<60?900:0)+(crosses&&m.y>232&&near>44?1050:0)
 },0)
 if(cost<best){best=cost;aim=x}
 }
 held.clear()
 if(Math.abs(aim-s.x)>Gear.speed(s.ids,s.rush)/30)held.add(aim>s.x?'right':'left')
 }
 advance(1/120)
 }
 result.push([stage,state,s.t.toFixed(1),s.life,s.ids.at(-1),s.boss?.hp])
 if(state!=='won')break
 if(!get('celebrate').open)throw Error('Missing stage summary '+stage)
 sceneTime=2
 draw()
 get('clearContinue').click()
 if(get('celebrate').open)throw Error('Summary stuck '+stage)
 }
 return result
}
