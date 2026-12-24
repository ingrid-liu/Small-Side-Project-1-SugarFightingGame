const fs = require('node:fs')
const path = require('node:path')
const folder = path.join(__dirname, '../../docs/art/strawberry-lake')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
const scripts = ['taro.js', 'boss.js', 'foes.js', 'route.js', 'scenes.js', 'worlds.js',
  'story.js', 'gear.js', 'wardrobe.js', 'backpack.js', 'draft.js', 'mochi.js', 'tower.js', 'waves.js', 'game.js']
const html = read('stage.html').replace('/* GAME */', () => scripts.map(read).join('\n'))
  .replace(/AUDIO:([\w-]+\.wav)/g, (_, name) =>
    'data:audio/wav;base64,' + fs.readFileSync(path.join(__dirname,'../../sound',name)).toString('base64'))
  .replace(/ASSET:([\w-]+\.png)/g, (_, name) =>
    'data:image/png;base64,' + fs.readFileSync(path.join(folder, name)).toString('base64'))
fs.writeFileSync(process.argv[2] || 'Strawberry-Lake.html', html)
