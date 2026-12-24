const fs=require('node:fs')
const path=require('node:path')
const {embed}=require('./media.cjs')

function buildLab(){
 const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
 const html=read('sound-lab.html').replace('/* MIXER */',()=>read('mixer.js'))
 return embed(html,require('./media.json').filter(row=>row.scope==='lab'||html.includes(':'+row.file)),'lab')
}
if(require.main===module)fs.writeFileSync(process.argv[2],buildLab())
module.exports={buildLab}
