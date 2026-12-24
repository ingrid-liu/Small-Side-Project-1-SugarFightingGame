'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const {extract}=require('./browser-archive.cjs')
const replay=require('../tests/browser/replay.cjs')

async function session(profile,html,check){
 const context=await chromium.launchPersistentContext(profile,{
  offline:true,reducedMotion:'reduce',viewport:{width:1280,height:720},
  ...(process.platform==='win32'?{channel:'msedge'}:{args:['--single-process','--disable-gpu']})
 })
 const errors=[]
 try{
  const p=context.pages()[0]||await context.newPage()
  p.on('pageerror',error=>errors.push(error.message))
  p.on('request',request=>{
   if(/^https?:/.test(request.url()))errors.push(request.url())
  })
  await p.goto(pathToFileURL(html).href)
  await p.waitForSelector('#room:enabled',{timeout:10000})
  assert.ok(await p.evaluate(()=>new Set(g.getImageData(0,0,800,450).data).size>100))
  await check(p)
  assert.deepEqual(errors,[])
 }finally{
  await context.close()
 }
}

async function main(){
 const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'Sugar QA #'))
 const profile=path.join(root,'Test Profile')
 const install=path.join(root,'Games & Treats')
 const zip=path.resolve(process.argv[2])
 const previous=process.argv[3]?path.resolve(process.argv[3]):zip
 try{
  const html=path.join(extract(previous,install),'Sugar-Journey.html')
  let saved
  await session(profile,html,async p=>{
   assert.deepEqual(await p.evaluate(()=>[highest,completed]),[1,false])
   await p.click('#mix')
   await p.check('#quiet')
   await p.locator('#musicLevel').fill('17')
   await p.click('#closeMix')
   await p.click('#practice')
   await p.keyboard.down('ArrowRight')
   await p.waitForFunction(()=>s.x>240)
   await p.keyboard.up('ArrowRight')
   await p.waitForFunction(()=>get('music').currentTime>0&&samples.point)
   await p.keyboard.press('Escape')
   assert.equal(await p.evaluate(()=>state),'pause')
   await p.click('#practice')
   const runs=await p.evaluate(replay,true)
   assert.equal(runs.length,10,JSON.stringify(runs))
   assert.ok(runs.every(run=>run[1]==='won'),JSON.stringify(runs))
   await p.click('#sound')
   await p.click('#room')
   await p.click('#gift4')
   await p.click('#gift5')
   await p.click('#close')
   saved=await p.evaluate(()=>snapshot())
   assert.deepEqual(saved.outfit,{boots:4,clip:5})
   assert.ok(saved.completed&&saved.records.every(score=>score>0))
   assert.equal(saved.entries[9].length,9)
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('taro.journey'))),saved)
  })
  // Re-extract over the same path, as a player replacing an installed build would.
  extract(zip,install)
  await session(profile,html,async p=>{
   assert.deepEqual(await p.evaluate(()=>snapshot()),saved)
   assert.deepEqual(await p.evaluate(()=>[mix.music,muted,quiet.checked]),[17,true,true])
   await p.click('#start')
   assert.equal(await p.evaluate(()=>state),'recap')
   assert.deepEqual(await p.evaluate(()=>snapshot()),saved)
   await p.selectOption('#other','10')
   assert.deepEqual(await p.evaluate(()=>[state,stage,s.ids]),['intro',10,saved.entries[9]])
   await p.click('#start')
   assert.equal(await p.evaluate(()=>get('music').paused),true)
   await p.keyboard.down('Space')
   await p.waitForFunction(()=>s.shots.length>0)
   await p.keyboard.up('Space')
   await p.keyboard.press('Escape')
   assert.equal(await p.evaluate(()=>state),'pause')
  })
  console.log(process.platform,process.arch,previous===zip?'reinstall':'upgrade',
   'offline archive: campaign, restart, in-place replacement and recap passed.')
 }finally{
  fs.rmSync(root,{recursive:true,force:true,maxRetries:4,retryDelay:250})
 }
}
main().catch(error=>{console.error(error);process.exitCode=1})
