'use strict'
const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const {execFileSync}=require('node:child_process')

function checkRelaunch(executable,major,run=execFileSync){
 assert.ok(Number.isInteger(major)&&major>=13,'Unknown macOS version')
 const env={...process.env}
 delete env.SUGAR_QA_PROFILE
 if(major>=14)env.SUGAR_QA_PROFILE='53465141-'+randomUUID().slice(9)
 const launch=(...args)=>run(executable,['--smoke-test',...args],{env,encoding:'utf8',timeout:75000})
 try{
  const log=launch()
  const message=log.match(/WebKit: .*ten stages, ending, reload and recap passed\./)?.[0]
  assert.ok(message,'Missing WebKit campaign result')
  if(major<14)return message+' Cross-process check requires macOS 14.'
  const saved=JSON.parse(log.match(/^Saved: (.+)$/m)?.[1])
  assert.ok(saved.completed&&saved.highest===10&&saved.records.length===10)
  const restored=JSON.parse(launch('--restore').match(/^Restored: (.+)$/m)?.[1])
  assert.deepEqual(restored,saved,'Campaign changed across process restart')
  return message+' Cross-process campaign and mute restoration passed.'
 }finally{
  if(major>=14)assert.match(launch('--cleanup'),/WebKit: QA profile removed\./)
 }
}
module.exports={checkRelaunch}
