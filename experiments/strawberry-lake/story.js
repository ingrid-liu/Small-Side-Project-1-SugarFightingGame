'use strict'
const bosses={1:'Shortcake',3:'Macaron Queen',5:'Truffle',7:'Molten Pudding',10:'Sugar King'}
function outcome(stage,run){
 if(run.life<=0)return 'lost'
 if(bosses[stage]&&run.boss?.hp===0)return 'won'
 if(run.t>=60)return bosses[stage]?'lost':'won'
 return null
}

function lakeClear(){
 const h=kitchen.height/2
 g.save()
 g.imageSmoothingEnabled=true
 g.drawImage(kitchen,0,0,kitchen.width,h,0,0,800,450)
 g.restore()
 box(447,302,334,130,'#36152cef')
 label('Stage Clear!',614,329,27,gold)
 label('Score '+s.score+'   Chain '+s.best,614,359,17)
 label((s.record?'New record!  ':'Best  ')+records[1],614,383,16)
 label('Next: Candy Waltz + Mochi',614,410,17,pink)
}

function homecoming(){
 const still=reduced()
 Scenes.draw(g,kitchen,stage,sceneTime,'ending',still)
 box(479,54,300,147,'#36152ce6')
 label('10 / 10  ALL CLEAR',629,80,22,gold)
 label('Sugar King  '+s.score,629,115,19)
 label('Best chain  '+s.best,629,144,18)
 label((s.record?'New record  ':'Best score  ')+records[stage],629,173,17,pink)
 if(s.gift){
  box(479,206,300,36,'#36152ce6')
  label('New: '+s.gift.name,629,224,16,gold)
 }
 if(!still&&s.lastFrame&&sceneTime<1.2){
  pixelDissolve(sceneTime/1.2,()=>g.drawImage(s.lastFrame,0,0))
 }
}

function objective(stage){
 return bosses[stage]?'Defeat '+bosses[stage]:'Survive 60 seconds'
}
function storyFrame(time,still){
 Scenes.draw(g,journey,stage,time,'intro',still)
 if(stage===2&&!still)rainOnGlass(g,time)
 const goal=objective(stage)
 const width=goal.length*10+28
 const left=[3,10].includes(stage)?18:782-width
 box(left,16,width,36,'#36152ce6')
 label(goal,left+width/2,35,16,gold)
}

// Stay inside the upper right window pane throughout the camera move.
function rainOnGlass(ctx,time){
 ctx.save()
 ctx.beginPath()
 ctx.rect(513,51,280,151)
 ctx.clip()
 ctx.lineCap='round'
 for(let i=0;i<42;i++){
  const phase=(time*(.28+(i%7)*.12)+(i*97%127)/127)%1
  const x=524+(i*73)%265-10*phase
  const y=44+phase*171
  ctx.globalAlpha=.36*Math.sin(phase*Math.PI)
  ctx.lineWidth=i%4===0?1.7:.9
  ctx.strokeStyle='#b8eaff'
  ctx.beginPath()
  ctx.moveTo(x,y)
  ctx.lineTo(x+1,y-4-(i%5)*2)
  ctx.stroke()
 }
 ctx.restore()
}

// Sample both scenes through the same coarse grid.
let mosaic
function pixelDissolve(progress,outgoing){
 const mix=progress*progress*(3-2*progress)
 const cols=Math.round(800/(1+28*Math.sin(Math.PI*mix)**2))
 const rows=Math.ceil(cols*9/16)
 mosaic??=surface(800,450)
 mosaic.drawImage(canvas,0,0,cols,rows)
 outgoing()
 mosaic.globalAlpha=1-mix
 mosaic.drawImage(canvas,0,0,cols,rows)
 mosaic.globalAlpha=1
 g.drawImage(mosaic.canvas,0,0,cols,rows,0,0,800,450)
}

if(typeof module!=='undefined')module.exports={outcome,objective,rainOnGlass}
