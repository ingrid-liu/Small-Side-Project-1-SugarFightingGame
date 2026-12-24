const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('long boss names, maximum scores and edge hits stay inside their HUD regions',async()=>{
 const result=await page().evaluate(()=>{
  toggle(10)
  s.t=31
  s.sweets=[]
  advance(.001)
  campaign.stages[10].boss='The Enraged King of the Crystal Sugar Palace'
  s.boss.enraged=true
  s.score=999999999
  burst(1,150,hud.close,gold)
  burst(798,150,hud.counter,gold)
  const bounds={}
  const original=g.fillText
  g.fillText=function(str,x,y,width){
   const half=Math.min(this.measureText(str).width,width??Infinity)/2
   bounds[str]=[x-half,x+half]
   original.call(this,str,x,y,width)
  }
  try{draw()}finally{g.fillText=original}
  const boss=bounds[battleText('rage',10)]
  const hp=bounds['76/76 HP']
  return [bounds.SCORE[1]<bounds['999999999'][0],bounds['999999999'][1]<784,
   boss[0]>239,boss[1]<hp[0],hp[1]<561,bounds[hud.close][0]>=3,bounds[hud.counter][1]<=797]
 })
 assert.deepEqual(result,Array(7).fill(true))
})

test('one-star photos use the singular and locked boots keep an undimmed focus ring',async()=>{
 const p=page()
 await p.evaluate(()=>{
  toggle(1)
  s.damage=1
  status('won')
 })
 await p.click('#albumButton')
 assert.match(await p.locator('#prints button').first().getAttribute('aria-label'),/1 star, best score/)
 await p.click('#closeAlbum')
 await p.click('#room')
 await p.click('#closet')
 await p.focus('#gift4')
 assert.deepEqual(await p.evaluate(()=>{
  const style=getComputedStyle(get('gift4'))
  return [style.opacity,style.filter,get('gift4').classList.contains('locked')]
 }),['1','none',true])
})
