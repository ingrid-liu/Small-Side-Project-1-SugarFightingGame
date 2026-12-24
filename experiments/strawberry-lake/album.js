'use strict'
function initAlbum(){
 const album=get('album'),photos=get('photos'),credits=get('credits')
 function tab(showCredits){
  get('collection').hidden=showCredits
  get('byline').hidden=!showCredits
  photos.setAttribute('aria-pressed',String(!showCredits))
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
  photo.drawImage(journey,(n-1)%2*w,Math.floor((n-1)/2)*h,w,h,0,0,384,216)
  const marks=Mastery.marks(true,mastery[n-1])
  const stars=surface(54,18)
  Mastery.row(stars,26,8,marks)
  const score=textNode('small',records[n].toLocaleString('en-US'))
  score.prepend(stars.canvas)
  card.setAttribute('aria-label',msg('collection',marks.filter(Boolean).length===1?'single':'summary',{
   title:levels[n],stars:marks.filter(Boolean).length,score:records[n]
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
  const cleared=clearedStages()
  const postcard=get('postcard')
  const half=kitchen.height/2
  postcard.getContext('2d').drawImage(kitchen,0,completed?half:0,kitchen.width,half,0,0,640,360)
  // Settings may be opened over a paused battle or an unfinished restore.
  photos.hidden=get('mixer').open
  if(!photos.hidden){
   const total=Mastery.total(cleared,mastery)
   const best=Math.max(...mastery.map(m=>m.chain))
   get('albumSummary').replaceChildren(
    textNode('span',msg('collection',completed?'complete':'photos',{count:cleared,total:finalStage})),
    textNode('span',msg('collection','stars',{count:total,total:finalStage*3})),
    textNode('span',msg('collection','best',{chain:best?best+'x':collection.none})))
   get('prints').replaceChildren(...levels.slice(1).map((_,i)=>print(i+1,cleared)))
  }
  tab(showCredits)
  album.showModal()
  get('closeAlbum').focus()
 }
 photos.onclick=()=>tab(false)
 credits.onclick=()=>tab(true)
 get('albumButton').onclick=()=>open(false)
 get('aboutGame').onclick=()=>open(true)
 get('closeAlbum').onclick=()=>album.close()
 album.addEventListener('close',()=>{
  if(!album.open)get('prints').replaceChildren()
 })
}
initAlbum()
