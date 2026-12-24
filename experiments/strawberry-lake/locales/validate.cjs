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
    keys.some(key=>typeof data[key]!=='string'||!data[key].trim()))
   throw Error('Invalid '+group+'.'+id+' (expected '+keys.join(', ')+')')
 }
 fields('stages',Array.from({length:finalStage},(_,i)=>String(i+1)))
 for(let n=1;n<=finalStage;n++){
  const keys=['title','intro',bossArrival[n]?'boss':'wave']
  if(n>1&&n<finalStage)keys.push('return')
  record('stages',n,keys)
 }
 fields('gear',cards.map(card=>card.id))
 for(const {id} of cards)record('gear',id,['name','effect','note'])
 text('ending','title')
 text('ending','line')
 const messages={defeat:['boss'],survive:[],arrival:['seconds'],countdown:['boss','seconds'],
  rage:['boss'],health:['remaining','total'],approaching:['boss'],arrived:['boss','health'],
  enraged:['boss'],left:['boss','health']}
 for(const [key,tokens] of Object.entries(messages))text('battle',key,tokens)
}
module.exports=validate
