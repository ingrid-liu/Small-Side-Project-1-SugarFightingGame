'use strict'
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const {execFileSync,spawnSync}=require('node:child_process')

const groups={
 audio:'audio battle-music boss-audio boss-music lab samples scene-mix story-music',
 combat:'boss-aim boss-rush boss-windows chain-aim chain-end chain-sparks cherry cocoa-guards counter direct-practice encounters evil feedback hazard-juice juicer practice recoil strike thread-combo volcano',
 progress:'album campaign celebration enemy-guide finale-gear guide journey loot map-mochi map-reroute mastery new-journey opal recap retry transfer wardrobe',
 story:'boss-finish expressions mochi-welcome opening story-clock story-props story-return storybook thread-wipe',
 interface:'comfort frame-budget navigation report slice startup text-fit'
}
function discover(folder){
 return fs.readdirSync(path.join(__dirname,folder)).filter(f=>f.endsWith('.test.cjs')).sort()
  .map(f=>folder+'/'+f)
}
function plan(){
 const unit=discover('unit'),browser=discover('browser')
 const assigned=new Set()
 const suites={unit}
 for(const [name,names] of Object.entries(groups)){
  suites[name]=names.split(' ').map(id=>{
   const file='browser/'+id+'.test.cjs'
   if(!browser.includes(file)||assigned.has(file))throw Error('Missing or duplicate test: '+file)
   assigned.add(file)
   return file
  })
 }
 // New browser files always run, even before a feature owner classifies them.
 suites.interface.push(...browser.filter(file=>!assigned.has(file)))
 suites.combat.push('bench/dodge.cjs')
 return suites
}
function select(names,suites=plan()){
 const files=new Set()
 for(const name of names.length?names:['all']){
  if(name==='all'||name==='browser'){
   for(const [group,list] of Object.entries(suites)){
    if(group!=='unit'||name==='all')for(const file of list)files.add(file)
   }
  }else if(Object.hasOwn(suites,name)){
   for(const file of suites[name])files.add(file)
  }else throw Error('Unknown suite: '+name+'. Choose all, browser, '+Object.keys(suites).join(', '))
 }
 return [...files]
}
function run(files){
 const env={...process.env}
 let temp
 try{
  if(files.some(f=>!f.startsWith('unit/'))){
   temp=fs.mkdtempSync(path.join(os.tmpdir(),'sugar-suite-'))
   env.SUGAR_TEST_HTML=path.join(temp,'Sugar-Journey.html')
   execFileSync(process.execPath,[path.resolve(__dirname,'../build.cjs'),env.SUGAR_TEST_HTML],{stdio:'inherit'})
  }
  const result=spawnSync(process.execPath,['--test','--test-concurrency=3',...files.map(f=>path.join(__dirname,f))],
   {stdio:'inherit',env})
  if(result.error)throw result.error
  return result.status??1
 }finally{
  if(temp)fs.rmSync(temp,{recursive:true,force:true})
 }
}
if(require.main===module)process.exitCode=run(select(process.argv.slice(2)))
module.exports={select,plan}
