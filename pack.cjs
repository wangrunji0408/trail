// Inline the local resources so the whole game can travel as one offline file.
const fs = require('node:fs')
const read = name => fs.readFileSync(__dirname + '/' + name, 'utf8')
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n'+read('style.css')+'</style>')
  .replace(/<script src="([a-z]+\.js)"><\/script>/g, (_,name) => '<script>\n'+read(name)+'</script>')
fs.mkdirSync(__dirname + '/target', {recursive:true})
fs.writeFileSync(__dirname + '/target/echo-snake.html',html)
