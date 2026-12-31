// Assemble a standalone edition that uses the same game code and assets as Vite.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { build } from 'vite'
import { languages } from './languages.mjs'
const read = (p) => readFileSync('dist/' + p, 'utf8')
let html = read('index.html')
// The site loads Mount Aragats when somebody goes there. One file has to hold it all.
const { output } = await build({
  build: { write: false, copyPublicDir: false, rollupOptions: { output: { inlineDynamicImports: true } } },
  logLevel: 'error',
})
const js = output.find((part) => part.isEntry).code
// The offline file has to carry every alphabet itself, and the styles that the site loads
// only for the lake and the workshop.
const first = html.match(/href="\.\/assets\/([^"]+\.css)"/)[1], later = readdirSync('dist/assets').filter((name) => name.endsWith('.css') && name !== first)
const css = [first, ...later].map((name) => read('assets/' + name)).join('\n').replace(/url\((?:\.\/)?([\w-]+\.woff2)\)/g, (_, name) =>
  'url(data:font/woff2;base64,' + readFileSync('dist/assets/' + name).toString('base64') + ')')
const types = {
  mp3: 'audio/mpeg',
  bin: 'application/octet-stream',
  glb: 'model/gltf-binary',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  json: 'application/json',
  wasm: 'application/wasm',
  js: 'text/javascript',
}
const bootstrap = [
  'window.bundleFiles={};',
  `function add(path,mime,string){
     if(path.startsWith('music/') || path.startsWith('map/')){
       Object.defineProperty(window.bundleFiles,path,{enumerable:true,configurable:true,get(){
         const url=blobURL(mime,string)
         Object.defineProperty(window.bundleFiles,path,{value:url})
         return url
       }})
     }else window.bundleFiles[path]=blobURL(mime,string)
   }
   function blobURL(mime,string){
     let data
     if(Uint8Array.fromBase64) data=Uint8Array.fromBase64(string)
     else {
       const bytes=atob(string)
       data=new Uint8Array(bytes.length)
       for(let i=0;i<bytes.length;i++) data[i]=bytes.charCodeAt(i)
     }
     return URL.createObjectURL(new Blob([data],{type:mime}))
  }`,
]
for (const dir of ['models', 'textures', 'basis', 'music', 'voice', 'sounds', 'map', 'map/search', 'map/city']) {
  for (const name of readdirSync('dist/' + dir)) {
    if (dir === 'models' && /^(man-|woman-|older-man-)/.test(name)) continue
    if (['red-fox.glb', 'mountain-hare.glb', 'bronze-ribbon-sculpture.glb', 'mission-family.jpg'].includes(name)) continue
    if (dir === 'map' && ['roofs.json','routes.json'].includes(name)) continue
    if (dir === 'map/city' && name === 'shared.json') continue
    const mime = types[name.split('.').pop()]
    if (!mime) continue
    const path = dir + '/' + name
    bootstrap.push(
      'add(' +
        JSON.stringify(path) +
        ',' +
        JSON.stringify(mime) +
        ',"' +
        readFileSync('dist/' + path).toString('base64') +
        '");',
    )
  }
}
for (const lang of languages())
  for (const [name, mime] of [[lang + '.json', types.json], [lang + '.woff2', 'font/woff2']])
    if (readdirSync('dist/words').includes(name)) bootstrap.push(`add("words/${name}","${mime}","${readFileSync('dist/words/' + name).toString('base64')}");`)
// Card words are short, so the offline file keeps them as plain text links.
for (const path of [...readdirSync('dist/cards').filter((f) => f.endsWith('.json')).map((f) => 'cards/' + f), 'notes/first.json'])
  bootstrap.push(
    'window.bundleFiles[' + JSON.stringify(path) + ']=' +
      JSON.stringify('data:application/json,' + encodeURIComponent(JSON.stringify(JSON.parse(readFileSync('dist/' + path, 'utf8'))))) + ';',
  )
// The offline file has the same optional module as the site. Create its
// object URL only when the player sits at the board.
bootstrap.push('Object.defineProperty(window.bundleFiles,"nardi/table.js",{configurable:true,get(){delete window.bundleFiles["nardi/table.js"];add("nardi/table.js","text/javascript","'+readFileSync('dist/nardi/table.js').toString('base64')+'");return window.bundleFiles["nardi/table.js"]}});')
html = html
  .replace(/<script [^>]*src="[^"]*\.js"[^>]*><\/script>/, '')
  .replace(/<link [^>]*href="[^"]*\.css"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () =>
      '<script type="module">' +
      bootstrap.join('\n') +
      '\n' +
      js.replaceAll('</script', '<\\/script') +
      '<\/script>\n</body>',
  )
const credits = readFileSync('LICENSE', 'utf8') + '\n' + readFileSync('CREDITS.md', 'utf8') + '\n' + readFileSync('CDLA-Permissive-2.0.txt', 'utf8')
const licenses = [
  'three',
  'chess.js',
  '@fontsource-variable/inter',
  '@fontsource/barlow-condensed',
  '@fontsource/noto-sans-armenian',
  '@fontsource/yellowtail',
]
  .map((name) => name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n') + '\nBasis Universal · Binomial LLC\n' + readFileSync('public/basis/LICENSE', 'utf8') + '\nMeshoptimizer\n' + readFileSync('LICENSE', 'utf8').replace(/Copyright .*contributors/,'Copyright (c) 2016–2024 Arseny Kapoulkine')
html = html.replace(
  '</body>',
  () => '<script type="text/plain" id="credits">' + credits + '\n' + licenses + '</script></body>',
)
// Retain the old filename for existing neighbourhood shortcuts.
writeFileSync('Play Yerevan.html', html)
writeFileSync('Barev, Yerevan!.html', html)
console.log('Built Barev, Yerevan!.html and Play Yerevan.html with all models, fonts, textures and audio.')
