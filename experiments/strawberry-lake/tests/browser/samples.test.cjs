const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('the collar sounds only on an audible assist, never on cooldown',async()=>{
 const p=page()
 await p.click('#map')
 await p.waitForFunction(()=>audio.state==='running'&&samples.charm)
 const result=await p.evaluate(()=>{
  toggle(2)
  const calls=[]
  effects.play=(key,buffer)=>{if(key==='charm'&&buffer===samples.charm)calls.push(key)}
  s.sweets=[]
  shoot()
  const empty=calls.length
  spawn(s.pet.x,220,0)
  shoot()
  shoot()
  const active=calls.length
  s.pet.cooldown=0
  get('sound').click()
  shoot()
  return [empty,active,calls.length,s.shots.filter(b=>b.pet).length]
 })
 assert.deepEqual(result,[0,1,1,2])
})

test('explicit paused settings preview stops on close and respects mute',async()=>{
 const p=page()
 await p.click('#practice')
 await p.click('#practice')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.click('#start')
 await p.keyboard.press('Escape')
 await p.click('#mix')
 const preview=()=>p.evaluate(()=>{
  get('effectsLevel').dispatchEvent(new Event('change'))
  return [state,get('coin').paused,get('music').paused]
 })
 assert.deepEqual(await preview(),['pause',false,true])
 await p.click('#closeMix')
 await p.waitForFunction(()=>get('coin').paused)
 await p.click('#sound')
 await p.click('#mix')
 assert.deepEqual(await preview(),['pause',true,true])
})

test('ten projectiles use one shot sample and combat tails stop on draft, loss and retry',async()=>{
 const p=page()
 await p.click('#map')
 await p.waitForFunction(()=>audio.state==='running'&&clips.every(id=>samples[id]))
 const result=await p.evaluate(()=>{
  toggle(7)
  s.ids=['storm','double']
  const create=audio.createBufferSource.bind(audio)
  const events=[]
  audio.createBufferSource=()=>{
   const voice=create()
   const start=voice.start.bind(voice),stop=voice.stop.bind(voice)
   voice.start=(when,offset,duration)=>{
    events.push([clips.find(id=>samples[id]===voice.buffer),offset,duration])
    start(when,offset,duration)
   }
   voice.stop=()=>{events.push('stop');stop()}
   return voice
  }
  shoot()
  const shots=s.shots.filter(b=>!b.pet).length
  hit({x:200,y:150},2)
  draft()
  get('choices').firstElementChild.click()
  status('lost')
  toggle()
  return {shots,events}
 })
 assert.equal(result.shots,10)
 assert.deepEqual(result.events,[
  ['leaf',.018,.12],['charm',0,.32],['spark',.066,.32],'stop','stop','stop',
  ['deal',0,.32],'stop',['loss',0,.22],'stop'
 ])
})

test('portal, near miss, charge, launch, draft and victory use distinct clips once',async()=>{
 const p=page()
 await p.click('#map')
 await p.waitForFunction(()=>audio.state==='running'&&clips.every(id=>samples[id]))
 await p.evaluate(()=>{
  window.cueLog=[]
  effects.play=(key,buffer)=>cueLog.push(clips.find(id=>samples[id]===buffer))
  status('ready')
  toggle()
 })
 await p.waitForFunction(()=>state==='play')
 const result=await p.evaluate(()=>{
  graze(s.x)
  graze(s.x)
  graze(s.x)
  special()
  draft()
  get('choices').firstElementChild.click()
  status('won')
  return cueLog
 })
 assert.deepEqual(result,['transition','graze','graze','charge','launch','deal','coin'])
})

test('each strike plays its own sample once and respects mute and pause',async()=>{
 const p=page()
 await p.click('#map')
 await p.waitForFunction(()=>audio.state==='running'&&samples.zap&&samples.press)
 const result=await p.evaluate(()=>{
  const calls=[]
  effects.play=(key,buffer)=>{
   if(['zap','press'].includes(key)&&samples[key]===buffer)calls.push(key)
  }
  for(const n of [8,9]){
   status('ready')
   toggle(n)
   s.sweets=[]
   s.next=s.rain=100
   for(const t of [9,22]){
    s.world=t
    advance(.01)
    s.x-=65
    advance(1.41)
    advance(.01)
    get('sound').click()
   }
   toggle()
   soundEffect('press')
  }
  return calls
 })
 assert.deepEqual(result,['zap','press'])
})

test('a failed sample decode leaves play and the media fallback usable',async()=>{
 const p=page()
 await p.evaluate(()=>{AudioContext.prototype.decodeAudioData=()=>Promise.reject(Error('codec unavailable'))})
 await p.click('#map')
 const result=await p.evaluate(()=>{
  toggle(1)
  const played=[]
  for(const id of clips)get(id).play=()=>{played.push(id);return Promise.resolve()}
  soundEffect('arrival')
  soundEffect('warning')
  soundEffect('damage')
  shoot()
  hit({x:100,y:100},1)
  soundEffect('zap')
  soundEffect('press')
  status('lost')
  get('sound').click()
  soundEffect('coin')
  soundEffect('press')
  return [played,s.score,state]
 })
 assert.deepEqual(result,[['arrival','warning','damage','zap','press','loss'],100,'lost'])
})
