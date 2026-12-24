const {before,after,beforeEach}=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
function useGame(){
const shared=process.env.SUGAR_TEST_HTML
const temp=shared?null:fs.mkdtempSync(path.join(require('node:os').tmpdir(),'lake-'))
const file=shared||path.join(temp,'lake.html')
const errors=[]
let browser,p
before(async()=>{
 if(!shared)execFileSync(process.execPath,[path.resolve(__dirname,'../../build.cjs'),file])
 browser=await chromium.launch({args:['--single-process','--disable-gpu']})
 p=await browser.newPage({viewport:{width:1200,height:800},reducedMotion:'no-preference'})
 await p.context().setOffline(true)
 await p.addInitScript(()=>{
  let seed=42
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32)
 })
 p.on('request',request=>{
  if(/^https?:/.test(request.url()))errors.push('External request: '+new URL(request.url()).origin)
 })
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(file).href)
})
beforeEach(async()=>{
 await p.evaluate(()=>localStorage.clear())
 await p.setViewportSize({width:1200,height:800})
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.reload()
 await p.waitForSelector('#room:enabled')
})
after(async()=>{
 await browser?.close()
 if(temp)fs.rmSync(temp,{recursive:true,force:true})
 assert.deepEqual(errors,[])
})
return ()=>p
}
module.exports={useGame}
