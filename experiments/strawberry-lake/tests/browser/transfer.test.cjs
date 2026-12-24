const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('a damaged active save allows export of the older checkpoint without a swap',async()=>{
 const p=page()
 const [raw,previous]=await p.evaluate(()=>{
  const previous=snapshot()
  previous.highest=3
  previous.entries[2]=['dash','pierce']
  previous.records[0]=720
  const raw=JSON.stringify({...snapshot(),records:[],restorePoint:previous})
  localStorage.setItem('taro.journey',raw)
  return [raw,previous]
 })
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.click('#mix')
 assert.ok(await p.isHidden('#previousSave'))
 await p.click('#backupPrevious')
 const code=await p.inputValue('#saveCode')
 assert.deepEqual(await p.evaluate(text=>saves.parseImport(text),code),previous)
 assert.ok(await p.isHidden('#confirmSave'))
 assert.equal(await p.evaluate(()=>localStorage.getItem('taro.journey')),raw)
})

test('old conflicting gear is identified before copy and only removed from the code',async()=>{
 const p=page()
 await p.evaluate(()=>{
  const run=snapshot()
  run.highest=5
  run.entries[4]=['heart','double']
  localStorage.setItem('taro.journey',JSON.stringify(run))
 })
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.click('#mix')
 await p.click('#exportSave')
 assert.match(await p.textContent('#exportNotice'),/Stage 5: Double Greens/)
 assert.deepEqual(await p.evaluate(()=>saves.parseImport(get('saveCode').value).entries[4]),['heart'])
 assert.deepEqual(await p.evaluate(()=>snapshot().entries[4]),['heart','double'])
 await p.click('#cancelSave')
 await p.click('#importSave')
 assert.ok(await p.isHidden('#exportNotice'))
})

test('confirmed import can be reversed after restart and ordinary play',async()=>{
 const p=page()
 const [empty,before]=await p.evaluate(()=>{
  const empty=JSON.stringify(snapshot())
  toggle(1)
  s.ids=['shield'];s.score=600;s.best=3
  status('won')
  return [empty,snapshot()]
 })
 async function confirm(){
  await Promise.all([p.waitForEvent('load'),p.click('#confirmSave')])
  await p.waitForSelector('#room:enabled')
 }
 await p.click('#mix')
 assert.equal(await p.isVisible('#previousSave'),false)
 await p.click('#importSave')
 await p.fill('#saveCode',empty)
 await p.click('#reviewSave')
 await confirm()
 const active=await p.evaluate(()=>{
  toggle(1)
  s.score=150
  status('lost')
  return snapshot()
 })
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.setViewportSize({width:375,height:500})
 await p.click('#mix')
 await p.click('#exportSave')
 assert.deepEqual(JSON.parse(await p.inputValue('#saveCode')),active)
 await p.click('#cancelSave')
 await p.click('#backupPrevious')
 assert.deepEqual(JSON.parse(await p.inputValue('#saveCode')),before)
 assert.deepEqual(await p.evaluate(()=>snapshot()),active)
 await p.click('#cancelSave')
 await p.click('#previousSave')
 assert.match(await p.textContent('#saveMessage'),/PREVIOUS SAVE\nStage 2/)
 assert.equal(await p.evaluate(()=>document.activeElement.id),'cancelSave')
 await p.keyboard.press('Enter')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'previousSave')
 assert.deepEqual(await p.evaluate(()=>snapshot()),active)
 await p.click('#previousSave')
 assert.ok(await p.evaluate(()=>get('mixer').scrollWidth<=get('mixer').clientWidth))
 await confirm()
 assert.deepEqual(await p.evaluate(()=>[snapshot(),saves.restorePoint()]),[before,active])
})

test('legacy progress migrates after a loss and manual copy survives clipboard denial',async()=>{
 const p=page()
 await p.evaluate(()=>{
  localStorage.setItem('taro.stage2','yes')
  localStorage.setItem('taro.entry.2','["dash"]')
 })
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.evaluate(()=>{
  toggle(2)
  s.score=300
  status('lost')
 })
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
 await p.click('#mix')
 await p.click('#exportSave')
 await p.click('#copySave')
 assert.match(await p.textContent('#saveMessage'),/Code selected/)
 const text=await p.evaluate(()=>{
  const box=get('saveCode')
  return box.value.slice(box.selectionStart,box.selectionEnd)
 })
 const data=JSON.parse(text)
 assert.deepEqual([data.highest,data.records[1],data.entries[1]],[2,300,['dash']])
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('taro.journey'))),data)
})

test('backup moves stage, gear, outfits and records across profiles but not sound settings',async()=>{
 const p=page()
 await p.evaluate(()=>{
  for(let n=1;n<=5;n++){
   toggle(n)
   if(n===1)s.ids=['shield']
   if(n===4)s.best=4
   s.score=n*500
   status('won')
  }
 })
 await p.click('#room')
 await p.click('#gift4')
 await p.click('#gift5')
 await p.click('#close')
 await p.click('#mix')
 await p.click('#exportSave')
 const code=await p.inputValue('#saveCode')
 const other=await require('playwright').chromium.launch({args:['--single-process','--disable-gpu']})
 try{
  const q=await other.newPage({offline:true,reducedMotion:'reduce'})
  await q.goto(p.url())
  await q.waitForSelector('#room:enabled')
  await q.click('#mix')
  await q.locator('#musicLevel').fill('0')
  await q.click('#importSave')
  await q.fill('#saveCode',code)
  await q.click('#reviewSave')
  assert.match(await q.textContent('#saveMessage'),/Ice Cream Mountain/)
  assert.equal(await q.evaluate(()=>highest),1)
  await q.click('#cancelSave')
  assert.equal(await q.evaluate(()=>localStorage.getItem('taro.journey')),null)
  await q.click('#importSave')
  await q.fill('#saveCode',code)
  await q.click('#reviewSave')
  await Promise.all([q.waitForEvent('load'),q.click('#confirmSave')])
  await q.waitForSelector('#room:enabled')
  await q.click('#start')
  assert.deepEqual(await q.evaluate(()=>[stage,s.ids,selectedClothes(),records[5],wearing,mix.music]),
   [6,['shield'],{boots:4,clip:5},2500,true,0])
  assert.deepEqual(await q.evaluate(()=>mastery[3]),{chain:4,clean:true})
 }finally{await other.close()}
})

test('invalid input or storage failure cannot erase a previous save',async()=>{
 const p=page()
 const before=await p.evaluate(()=>{
  toggle(1)
  status('won')
  return localStorage.getItem('taro.journey')
 })
 await p.click('#mix')
 await p.click('#importSave')
 await p.fill('#saveCode','{"version":99}')
 await p.click('#reviewSave')
 assert.equal(await p.isVisible('#confirmSave'),false)
 assert.match(await p.textContent('#saveMessage'),/Invalid/)
 const impossible=JSON.parse(before)
 impossible.highest=5
 impossible.entries[4]=['heart','double']
 await p.fill('#saveCode',JSON.stringify(impossible))
 await p.click('#reviewSave')
 assert.equal(await p.isVisible('#confirmSave'),false)
 assert.match(await p.textContent('#saveMessage'),/Invalid/)
 assert.equal(await p.evaluate(()=>localStorage.getItem('taro.journey')),before)
 await p.fill('#saveCode',before)
 await p.click('#reviewSave')
 await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('full')}})
 await p.click('#confirmSave')
 assert.match(await p.textContent('#saveMessage'),/No changes/)
 assert.equal(await p.evaluate(()=>localStorage.getItem('taro.journey')),before)
})

test('blocked saves still allow exporting current progress',async()=>{
 const p=page()
 await p.evaluate(()=>{
  Storage.prototype.setItem=()=>{throw Error('full')}
  toggle(1)
  status('won')
 })
 assert.ok(await p.isVisible('#saveWarning'))
 await p.click('#mix')
 await p.click('#exportSave')
 assert.equal(JSON.parse(await p.inputValue('#saveCode')).highest,2)
})
