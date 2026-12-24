const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {plan,select}=require('../run.cjs')

test('the gate runs every rule and browser test exactly once, plus the dodge benchmark',()=>{
 const files=['bench/dodge.cjs']
 for(const dir of ['unit','browser']){
  for(const file of fs.readdirSync(path.join(__dirname,'..',dir))){
   if(file.endsWith('.test.cjs'))files.push(dir+'/'+file)
  }
 }
 assert.deepEqual(Object.values(plan()).flat().sort(),files.sort())
 assert.deepEqual(select([]).sort(),files)
 assert.deepEqual(select(['browser','unit','all']).sort(),files)
})
test('rule-only runs avoid Chromium; named suites combine without duplicates',()=>{
 assert.ok(select(['unit']).every(f=>f.startsWith('unit/')))
 assert.ok(select(['browser']).every(f=>!f.startsWith('unit/')))
 assert.deepEqual(select(['audio','audio']),plan().audio)
 assert.throws(()=>select(['typo']),/Unknown suite/)
})
