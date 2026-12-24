const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('unchanged map and chain labels preserve their DOM nodes',async()=>{
 const p=page()
 await p.click('#map')
 assert.deepEqual(await p.evaluate(()=>{
  route.d=route.goal+1
  draw()
  const walking=get('start').firstChild
  draw()
  const stable=walking===get('start').firstChild
  route.d=route.goal
  draw()
  const entered=get('start').textContent===ui.enter&&walking.textContent===ui.skipWalk
  toggle(stage)
  s.power=42
  draw()
  const observer=new MutationObserver(()=>{})
  observer.observe(get('chain'),{attributes:true,childList:true,subtree:true})
  draw()
  const writes=observer.takeRecords().length
  observer.disconnect()
  s.power=100
  draw()
  return [stable,entered,writes,get('chain').textContent===ui.readyChain,get('chain').disabled]
 }),[true,true,0,true,false])
})

test('pause paints once, invalidates on settings changes and resumes',async()=>{
 const p=page()
 await p.click('#map')
 assert.deepEqual(await p.evaluate(async()=>{
  toggle(stage)
  s.power=100
  toggle()
  const paint=draw
  let count=0
  draw=()=>{count++;paint()}
  const frame=()=>new Promise(requestAnimationFrame)
  try{
   await frame()
   await frame()
   const paused=count,disabled=get('chain').disabled
   quiet.click()
   await frame()
   await frame()
   const updated=count
   toggle()
   await frame()
   await frame()
   return [paused,disabled,updated,count,state,get('chain').disabled]
  }finally{draw=paint}
 }),[1,true,2,4,'play',false])
})
