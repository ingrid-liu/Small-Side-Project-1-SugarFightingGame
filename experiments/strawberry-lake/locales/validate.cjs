'use strict'
const {bossArrival,finalStage}=require('../story.js')
const {cards}=require('../gear.js')

function validate(catalog){
 function text(group,key,tokens=[]){
  const value=catalog[group]?.[key]
  if(typeof value!=='string'||!value.trim())throw Error('Missing '+group+'.'+key)
  const names=Array.from(value.matchAll(/\{(\w+)\}/g),m=>m[1]).sort()
  if(names.join(',')!==tokens.join(',')||/[{}]/.test(value.replace(/\{\w+\}/g,'')))
   throw Error('Invalid placeholders: '+group+'.'+key)
 }
 function fields(group,expected){
  const actual=Object.keys(catalog[group]||{}).sort()
  if(JSON.stringify(actual)!==JSON.stringify(expected.sort()))throw Error('Invalid keys: '+group)
 }
 function record(group,id,keys){
  const data=catalog[group]?.[id]
  if(!data||Object.keys(data).length!==keys.length||
    keys.some(key=>typeof data[key]!=='string'||!data[key].trim()||/[{}]/.test(data[key])))
   throw Error('Invalid '+group+'.'+id+' (expected '+keys.join(', ')+')')
 }
 fields('stages',Array.from({length:finalStage},(_,i)=>String(i+1)))
 for(let n=1;n<=finalStage;n++){
  const keys=['title','intro',bossArrival[n]?'boss':'wave']
  if(n<finalStage)keys.push('return')
  record('stages',n,keys)
 }
 fields('gear',cards.map(card=>card.id))
 const enemies=['basic','double','chocolate','gummy','triple','guard','iced','bounce','spitter','cannon']
 fields('enemies',enemies.slice())
 for(const id of enemies)record('enemies',id,['name','note'])
 for(const {id} of cards)record('gear',id,['name','effect','note'])
 fields('ending',['title','line'])
 text('ending','title')
 text('ending','line')
 const messages={defeat:['boss'],survive:[],arrival:['seconds'],countdown:['boss','seconds'],
  rage:['boss'],health:['remaining','total'],approaching:['boss'],arrived:['boss','health'],
  enraged:['boss'],left:['boss','health']}
 fields('battle',Object.keys(messages))
 for(const [key,tokens] of Object.entries(messages))text('battle',key,tokens)
 function section(group,labels,templates){
  const keys=labels.trim().split(/\s+/)
  fields(group,[...keys,...Object.keys(templates)])
  for(const key of keys)text(group,key)
  for(const [key,tokens] of Object.entries(templates))text(group,key,tokens)
 }
 section('collection','mint copper glacier ruby lavender gold golden felt scarves scarfGoal scarfReady opal opalGoal wearFelt wearGold equipped spent unknown none Common Silver Gold Purple',{
  temporary:['text'],
  unlock:['item','level'],
  collect:['item','level'],
  locked:['item','level'],
  detail:['item','status'],
  photo:['title'],
  single:['score','title'],
  summary:['score','stars','title'],
  complete:['count'],
  photos:['count','total'],
  stars:['count','total'],
  best:['chain'],
  unlockGear:['note','stage'],
  spentItem:['item']
 })
 section('hud','heal counter triple crack close parry graze lightning cannon guards press crown vent freeze score berry ready xp over blocked saved goalClear goalChain goalClean threeStars master stars clear complete perfect allClear thread pair queenSplit queenLock',{
  missing:['goals'],
  survived:[],defeated:['boss','seconds'],thisRun:['count'],
  dodges:[],topChain:[],hearts:[],goalMet:[],goalMiss:[],
  star:['amount'],
  chain:['count'],
  direct:['damage'],
  rush:['seconds'],
  run:['chain','score'],
  record:['score'],
  personal:['score'],
  mapBest:['chain','score'],
  newStars:['count'],
  result:['chain','score'],
  best:['score'],
  next:['level'],
  mochi:[],
  gift:['name'],
  recap:['chain','total'],
  summary:['chain','title','total'],
  bestChain:['chain'],
  newRecord:['score'],
  bestScore:['score']
 })
 section('retryTips','title trade fire direct finish lead volley strike bolt shell chocolate ice shift chain graze move',{})
 section('rush','title exit restart next win lost clear',{
  best:['seconds'],record:['seconds'],
  round:['number'],progress:['count'],result:['score','seconds'],prepare:['boss'],label:['boss','number']
 })
 section('practice','again title chain ready paused clear points boss borrow win timeout same only dodged',{
  round:['count'],
  graze:['count'],progress:['count'],damage:['dealt','total'],time:['seconds'],change:['amount']
 })
 section('transfer','complete paste copied manual invalid failed previous backupPrevious unavailable newJourney restart overwrite identical',{
  omitted:['cards'],excludedCard:['name','number'],
  fresh:['current'],replacing:['backup'],
  stage:['number'],summary:['cards','progress','score','stars','title'],
  current:['summary'],confirm:['backup','current'],compare:['backup','current']
 })
 section('report','title copy copied manual local rating skip easy fair hard ready pause won lost timeout recap normal double volley chocolate bolt vent lightning press crown',{
  build:['id'],stage:['name','number','result'],run:['life','score','time'],
  boss:['hp','max','name','time'],shots:['charged','shots'],chain:['best','grazes'],
  first:['graze','ready'],timing:['launch','triple'],
  kit:['cards'],used:['cards'],cause:['source']
 })
 section('ui',`
  startup retry title brand windowTitle saveWarning start back leave practice rehearse exit
  map album story chapter previousScene nextScene jump room guide equipment settings chainTitle empty mute unmute leaveTitle leaveNote
  stay leaveConfirm credits closeAlbum original team artist musicCredit samples archive thanks
  closeBook gear enemies chainLabel charge launch closeMix music effects sceneMix warningFocus battleMusic storyMusic bossMusic quiet reduceMotion autoStory save
  export import code cancel copy review replace backpack gifts outfits close pin musicBox badge
  swap play pick journey backMap home newGift stages again continue viewMap enter skip pause
  resume next replay repeatDrill skipWalk chainPractice journeyMap readyChain
 `,{bossPractice:['title'],power:['percent']})
}
module.exports=validate
