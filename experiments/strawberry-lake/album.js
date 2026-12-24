'use strict'
function initAlbum(){
 const album=get('album'),photos=get('photos'),credits=get('credits')
 const tabStory=get('storyTab'),book=get('storybook'),chapter=get('chapter')
 const frame=get('storyPhoto').getContext('2d'),play=get('storyPlay')
 let scene=0,elapsed=0,playing=false
 const photoCount=()=>evilRecord.cleared?11:clearedStages()
 const lastScene=()=>photoCount()*2-1
 function paint(){
  const n=Math.floor(scene/2)+1
  const ending=n===finalStage&&scene%2
  const phase=ending?'ending':scene%2?'return':'intro'
  journeyPhoto(frame,n,elapsed,phase,reduced(),true)
  if(scene===1){
   const pup=Mochi.create(0)
   const icon=get('storyPup').getContext('2d')
   icon.clearRect(0,0,68,54)
   pup.x=34
   pup.wag=reduced()?0:elapsed*12
   Mochi.draw(icon,pup,53,2,false,scarf)
  }
 }
 function showScene(index,auto=false){
  scene=Math.max(0,Math.min(lastScene(),index))
  elapsed=0
  const n=Math.floor(scene/2)+1
  chapter.value=String(n)
  get('storyPup').hidden=scene!==1
  const entry=n===11?{intro:English.evil.intro,return:English.evil.ending}:campaign.stages[n]
  get('storyLine').textContent=scene%2?(entry.return??campaign.ending.line):entry.intro
  get('storyPrev').disabled=scene===0
  get('storyNext').disabled=scene===lastScene()
  setPlaying(auto)
  paint()
 }
 function setPlaying(on){
  playing=on
  play.textContent=on?ui.pause:elapsed>=5&&scene===lastScene()?ui.replay:ui.play
 }
 get('storyPrev').onclick=()=>showScene(scene-1)
 get('storyNext').onclick=()=>showScene(scene+1)
 chapter.onchange=()=>showScene((Number(chapter.value)-1)*2)
 play.onclick=()=>{
  if(!playing&&elapsed>=5&&scene===lastScene())showScene(0,true)
  else setPlaying(!playing)
 }
 function tick(dt){
  if(!playing)return
  elapsed+=dt
  if(elapsed>=5){
   if(scene===lastScene())setPlaying(false)
   else showScene(scene+1,true)
  }else if(!reduced())paint()
 }
 document.addEventListener('motionchange',()=>{
  if(album.open&&!book.hidden){
   if(reduced())setPlaying(false)
   paint()
  }
 })
 function tab(name){
  const story=name==='story',showCredits=name==='credits'
  get('collection').hidden=showCredits||story
  book.hidden=!story
  tabStory.setAttribute('aria-pressed',String(story))
  if(story){
   chapter.replaceChildren(...levels.slice(1,photoCount()+1).map((name,i)=>new Option((i+1)+'  '+name,String(i+1))))
   showScene(0,!reduced())
  }else setPlaying(false)
  if(album.open)syncAudio()
  get('byline').hidden=!showCredits
  photos.setAttribute('aria-pressed',String(!showCredits&&!story))
  credits.setAttribute('aria-pressed',String(showCredits))
  get('albumBody').scrollTop=0
 }
 function textNode(tag,text){
  const node=document.createElement(tag)
  node.textContent=text
  return node
 }
 function print(n,cleared){
  const card=document.createElement('button')
  const number=String(n).padStart(2,'0')
  if(n>cleared){
   card.disabled=true
   const stamp=textNode('span',number)
   stamp.className='unknown'
   card.append(stamp,textNode('span',collection.unknown))
   return card
  }
  const photo=surface(384,216)
  const w=journey.naturalWidth/2,h=journey.naturalHeight/5
  if(n===11){
   photo.scale(.48,.48)
   journeyPhoto(photo,11,0,'intro',true,true)
  }else photo.drawImage(journey,(n-1)%2*w,Math.floor((n-1)/2)*h,w,h,0,0,384,216)
  const marks=Mastery.marks(true,stopRecords()[n-1])
  const stars=surface(54,18)
  Mastery.row(stars,26,8,marks)
  const points=n===11?evilRecord.score:records[n]
  const score=textNode('small',points.toLocaleString('en-US'))
  score.prepend(stars.canvas)
  card.setAttribute('aria-label',msg('collection',marks.filter(Boolean).length===1?'single':'summary',{
   title:levels[n],stars:marks.filter(Boolean).length,score:points
  }))
  card.title=msg('collection','photo',{title:levels[n]})
  card.append(photo.canvas,textNode('span',levels[n]),score)
  card.onclick=()=>{
   album.close()
   startAudio()
   travel(state==='ready'?highest:stage,n)
  }
  return card
 }
 function open(showCredits){
  const cleared=photoCount()
  const postcard=get('postcard')
  const half=kitchen.height/2
  postcard.getContext('2d').drawImage(kitchen,0,completed?half:0,kitchen.width,half,0,0,640,360)
  // Settings may be opened over a paused battle or an unfinished restore.
  photos.hidden=get('mixer').open
  tabStory.hidden=photos.hidden||!cleared
  if(!photos.hidden){
   const total=Mastery.total(cleared,mastery)
   const best=Math.max(...mastery.map(m=>m.chain))
   get('albumSummary').replaceChildren(
    textNode('span',msg('collection',completed?'complete':'photos',{count:cleared,total:finalStage})),
    textNode('span',msg('collection','stars',{count:total,total:finalStage*3})),
    textNode('span',msg('collection','best',{chain:best?best+'x':collection.none})))
   if(completed)get('albumSummary').append(textNode('span',English.evil.title+'  '+Mastery.count(Mastery.marks(evilRecord.cleared,evilRecord))+' / 3'))
   get('prints').replaceChildren(...levels.slice(1,completed?12:11).map((_,i)=>print(i+1,cleared)))
  }
  tab(showCredits?'credits':'photos')
  album.showModal()
  get('closeAlbum').focus()
 }
 photos.onclick=()=>tab('photos')
 tabStory.onclick=()=>{if(!tabStory.hidden){startAudio();tab('story')}}
 credits.onclick=()=>tab('credits')
 get('albumButton').onclick=()=>open(false)
 get('aboutGame').onclick=()=>open(true)
 get('closeAlbum').onclick=()=>album.close()
 album.addEventListener('close',()=>{
  if(album.open)return
  get('prints').replaceChildren()
  if(!book.hidden){
   book.hidden=true
   setPlaying(false)
   syncAudio()
  }
 })
 return tick
}
const tickStorybook=initAlbum()
