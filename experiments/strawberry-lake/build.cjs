const fs = require('node:fs')
const path = require('node:path')
const folder = path.join(__dirname, '../../docs/art/strawberry-lake')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
const scripts = ['taro.js', 'boss.js', 'story.js', 'gear.js', 'draft.js', 'mochi.js', 'tower.js', 'game.js']
const html = read('stage.html').replace('/* GAME */', () => scripts.map(read).join('\n'))
  .replace(/ASSET:([\w-]+\.png)/g, (_, name) =>
    'data:image/png;base64,' + fs.readFileSync(path.join(folder, name)).toString('base64'))
fs.writeFileSync(process.argv[2] || 'Strawberry-Lake.html', html)
