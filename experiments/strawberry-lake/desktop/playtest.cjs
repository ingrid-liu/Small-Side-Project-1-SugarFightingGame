'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const {extract}=require('./browser-archive.cjs')
const replay=require('../tests/browser/replay.cjs')

async function session(profile,html,web,check){
 const context=await chromium.launchPersistentContext(profile,{
  offline:!web,reducedMotion:'reduce',viewport:{width:1280,height:720},
  ...(process.platform==='win32'?{channel:'msedge'}:{args:['--single-process','--disable-gpu']})
 })
 const errors=[]
 const split=!!web?.assets
 const requested=new Set()
 try{
  const p=context.pages()[0]||await context.newPage()
  p.on('pageerror',error=>errors.push(error.message))
  p.on('request',request=>{
   const url=request.url()
   if(split&&web.assets.has(url))requested.add(url)
   else if(/^https?:/.test(url)&&url!==web?.url)errors.push(url)
  })
  const started=Date.now()
  const response=await p.goto(web?.url??pathToFileURL(html).href)
  if(web){
   assert.equal(response.status(),200)
   if(!split)assert.equal(response.headers()['content-encoding'],'gzip')
  }
  await p.waitForSelector('#room:enabled',{timeout:10000})
  if(split){
   assert.ok([...requested].every(url=>url.endsWith('.png')),'Audio requested before interaction')
   console.log('Title page bytes:',await p.evaluate(()=>performance.getEntriesByType('navigation')[0].transferSize+
    performance.getEntriesByType('resource').reduce((total,r)=>total+r.transferSize,0)))
  }
  console.log(web?'HTTP':'File',context.browser().version(),'ready in',Date.now()-started,'ms')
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
 const split=process.argv.includes('--split')
 const old=process.argv.slice(3).find(arg=>!['--web','--split'].includes(arg))
 const previous=old?path.resolve(old):zip
 let web
 try{
  const html=split?null:path.join(extract(previous,install),'Sugar-Journey.html')
  let saved
  if(split){
   const files=fs.readdirSync(path.join(zip,'assets'))
   const {server,url}=await require('./static.cjs').serve(zip)
   web={url,close:()=>server.close(),assets:new Set(files.map(file=>url+'assets/'+file))}
  }else if(process.argv.includes('--web'))web=await require('./web-preview.cjs').serveGame(html)
  await session(profile,html,web,async p=>{
   assert.deepEqual(await p.evaluate(()=>[highest,completed]),[1,false])
   await p.click('#mix')
   await p.check('#quiet')
   await p.locator('#musicLevel').fill('17')
   await p.click('#closeMix')
   await p.click('#practice')
   await p.keyboard.down('ArrowRight')
   await p.waitForFunction(()=>s.x>240)
   await p.keyboard.up('ArrowRight')
   await p.waitForFunction(()=>get('music').currentTime>0&&clips.every(id=>samples[id]))
   await p.keyboard.press('Escape')
   assert.equal(await p.evaluate(()=>state),'pause')
   await p.click('#practice')
   const runs=await p.evaluate(replay,true)
   assert.equal(runs.length,10,JSON.stringify(runs))
   assert.ok(runs.every(run=>run[1]==='won'),JSON.stringify(runs))
   await p.click('#sound')
   await p.click('#room')
   await p.click('#closet')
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
  if(!split)extract(zip,install)
  await session(profile,html,web,async p=>{
   assert.deepEqual(await p.evaluate(()=>snapshot()),saved)
   assert.deepEqual(await p.evaluate(()=>[mix.music,muted,quiet.checked]),[17,true,true])
   await p.click('#start')
   assert.equal(await p.evaluate(()=>state),'recap')
   assert.deepEqual(await p.evaluate(()=>snapshot()),saved)
   await p.selectOption('#other','10')
   assert.deepEqual(await p.evaluate(()=>[state,stage,s.ids]),['intro',10,saved.entries[9]])
   await p.click('#start')
   assert.equal(await p.evaluate(()=>get('music').paused),true)
   if(split){
    assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.wav')).length),0)
    await p.click('#sound')
    await p.waitForFunction(()=>get('music').currentTime>0&&clips.every(id=>samples[id]))
   }
   await p.keyboard.down('Space')
   await p.waitForFunction(()=>s.shots.length>0)
   await p.keyboard.up('Space')
   await p.keyboard.press('Escape')
   assert.equal(await p.evaluate(()=>state),'pause')
  })
  console.log(process.platform,process.arch,split?'static preview':previous===zip?'reinstall':'upgrade',
   web?'loopback web':'offline archive','campaign, restart and recap passed.')
 }finally{
  web?.close()
  fs.rmSync(root,{recursive:true,force:true,maxRetries:4,retryDelay:250})
 }
}
main().catch(error=>{console.error(error);process.exitCode=1})
