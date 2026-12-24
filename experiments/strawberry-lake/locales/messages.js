'use strict'
function messages(catalog){
 return function msg(group,key,values={}){
  const template=catalog[group]?.[key]
  if(typeof template!=='string'||!template.trim())throw Error('Missing '+group+'.'+key)
  return template.replace(/\{(\w+)\}/g,(_,name)=>{
   if(!Object.hasOwn(values,name)||values[name]==null)throw Error('Missing '+name+' for '+key)
   return String(values[name])
  })
 }
}
function renderLabels(html,catalog){
 const text=messages(catalog)
 const entities={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
 const rendered=html.replace(/\{\{(ui|transfer|rush|report|evil)\.(\w+)\}\}/g,(_,group,key)=>
  text(group,key).replace(/[&<>"']/g,c=>entities[c]))
 if(rendered.includes('{{'))throw Error('Malformed UI reference')
 return rendered
}
if(typeof module!=='undefined')module.exports={messages,renderLabels}
