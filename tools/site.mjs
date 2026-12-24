// Package the production Vite output for a static server, including subdirectories.
// The desktop package keeps original normal maps, masks and interface assets.
import { mkdtempSync, readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, existsSync, statSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { buildSync } from 'esbuild'
import { publicLink } from './host-url.mjs'
import { cardPages } from './card-pages.mjs'
import { languages } from './languages.mjs'
import { lighterModel, modelPictures } from './lighter-model.mjs'
import { countingSettings } from './counting.mjs'
const dir = 'release/site/'
const read = file => readFileSync(file, 'utf8')
const put = (name, str) => writeFileSync(dir + name, str)
const copy = (path, target = path) => copyFileSync(path, dir + target)
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const address = process.env.YEREVAN_URL || ''
if (address && (!address.endsWith('/') || publicLink(address) !== address || /[<>"']/.test(address)))
  throw new Error('YEREVAN_URL must be a public HTTPS directory URL with a trailing slash and no parameters')
const cover = address ? '<meta property="og:image" content="' + escape(new URL('cover.jpg', address).href) +
  '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
  '<meta property="og:image:alt" content="A player in a red jacket looking across Yerevan to Mount Ararat."><meta name="twitter:card" content="summary_large_image">' : ''
const social = address ? '<link rel="canonical" href="' + escape(address) + '"><meta property="og:url" content="' + escape(address) + '">' + cover : ''
// The independent release defaults to fictional faces, even when development
// textures are present. Opt in only for a deployment with portrait permissions.
const portraits = process.env.YEREVAN_APPROVED_PORTRAITS === '1'
const supplied = ['street-artist.jpg', 'armen.png']
let client = 'dist/'
if (!portraits && supplied.some(name => existsSync('dist/textures/' + name))) {
  const { build } = await import('vite')
  const temp = mkdtempSync(join(tmpdir(), 'barev-player-'))
  process.once('exit', () => rmSync(temp, { recursive: true, force: true }))
  await build({
    define: { 'import.meta.env.ARTIST_PORTRAIT': 'false', 'import.meta.env.HOST_PORTRAIT': 'false' },
    build: { outDir: temp, copyPublicDir: false, emptyOutDir: false },
    logLevel: 'error',
  })
  client = temp + '/'
}
const app = read(client + 'index.html')
if (!app.includes('id="loading"') || !app.includes('id="progress"')) throw new Error('Missing game loader')
rmSync(dir, {recursive:true, force:true})
mkdirSync(dir, {recursive:true})
const textures = {}
// A phone screen cannot show pictures this large, and holding all of them at
// once takes most of its memory. It gets the same models with smaller ones.
const phone = {}
// A computer opens with them too, and then gets the full pictures one by one.
// Signs, faces and the sky are cut up or measured at the start, so those come
// in full right away.
const sharper = {}
function followUp(name, full, small) {
  const extension = { 'image/ktx2': '.ktx2', 'image/webp': '.webp', 'image/jpeg': '.jpg' }
  const before = modelPictures(small), urls = {}
  mkdirSync(dir + 'models/pictures', { recursive: true })
  for (const [i, { mimeType, bytes }] of modelPictures(full).entries()) {
    if (bytes.equals(before[i].bytes)) continue
    const path = 'models/pictures/' + name.replace('.glb', '-' + i) + extension[mimeType]
    put(path, bytes)
    urls[i] = './' + path
  }
  sharper['models/' + name] = urls
}
let saved = 0
for (const [folder, accepts] of Object.entries({
  nardi:/\.js$/, assets:/\.(css|js|woff2?)$/, music:/\.mp3$/, voice:/\.mp3$/, map:/^(kentron|roofs)\.json$/,
  cards:/\.json$/, notes:/\.json$/, photos:/\.jpg$/, basis:/^basis_transcoder\.(wasm|js)$/, models:/^(?!woman-|man-|older-man-).*\.glb$/,
  textures:/\.(png|jpg)$/
})) {
  mkdirSync(dir + folder)
  const base = folder === 'assets' ? client : 'dist/'
  for (const name of readdirSync(base + folder)) {
    if (!portraits && folder === 'textures' && supplied.includes(name)) continue
    if (!accepts.test(name) || name.startsWith('.')) continue
    if (['red-fox.glb', 'mountain-hare.glb', 'bronze-ribbon-sculpture.glb', 'mission-family.jpg'].includes(name)) continue
    const file = folder + '/' + name
    const path = base + file
    // Keep the atlas coordinates and portrait dimensions unchanged. Only
    // downsample the large sky, panorama and repeated ground textures.
    if (folder === 'textures' && /^(armen|republic|shops|tuff|dining|ararat|sky|concrete_pavement_02(_n)?|pavement_04(_n)?|leafy_grass|grass_ground|asphalt_02)\./.test(name)) {
      const small = 'textures/phone/' + name.replace(/\.\w+$/, '.webp')
      const atlas = /^(republic|shops|tuff|dining)\./.test(name)
      const picture = sharp(path)
      if (!atlas && name !== 'armen.png') picture.resize(name.startsWith('sky.') ? 1536 : name.startsWith('ararat.') ? 2048 : 512)
      const quality = name === 'armen.png' ? 96 : atlas ? 84 : name.startsWith('ararat.') ? 86 : 91
      mkdirSync(dir + 'textures/phone', { recursive: true })
      put(small, await picture.webp({ quality, effort: 5, smartSubsample: true }).toBuffer())
      phone[file] = './' + small
    }
    if (folder === 'textures' && /^(republic|shops|tuff|dining|ararat|sky|yerevantsis|concrete_pavement_02|pavement_04|leafy_grass|grass_ground|asphalt_02)\./.test(name)) {
      const output = file.replace(/\.\w+$/, '.webp')
      const webp = await sharp(path).webp({ quality: name.startsWith('yerevantsis') ? 96 : /pavement|grass|asphalt/.test(name) ? 95 : 91, effort: 5, smartSubsample:true }).toBuffer()
      if (webp.length < statSync(path).size) {
        saved += statSync(path).size - webp.length
        textures[file] = './' + output
        put(output,webp)
        continue
      }
    }
    if (/^(aram|local-\d+|reindeer|roe-deer)\.glb$/.test(name)) {
      // The two deer are cast in bronze in the game, so nobody sees their fur.
      const plain = /deer/.test(name), model = readFileSync(path)
      const light = await lighterModel(model, { plain })
      saved += model.length - light.length
      if (plain) put(file, light)
      else {
        const small = await lighterModel(model, { side: 1024 })
        mkdirSync(dir + 'models/phone', { recursive: true })
        put('models/phone/' + name, small)
        phone[file] = './models/phone/' + name
        followUp(name, light, small)
      }
      continue
    }
    if (folder === 'models' && /^(electric-gt1?|suv|family-sedan1|plane-tree[12]|sugar-maple2|norway-spruce2|lombardy-poplar2|wildflower-patch)\.glb$/.test(name)) {
      const small = 'models/phone/' + name
      const model = readFileSync(path)
      const mobile = await lighterModel(model, { phoneMips: true })
      if (mobile.length < model.length) {
        mkdirSync(dir + 'models/phone', { recursive: true })
        put(small, mobile)
        phone[file] = './' + small
        followUp(name, model, mobile)
        continue
      }
    }
    copy(path,file)
  }
}
for (const name of ['armen.png', 'ararat.jpg', 'concrete_pavement_02.jpg', 'concrete_pavement_02_n.jpg', 'pavement_04.jpg', 'pavement_04_n.jpg', 'leafy_grass.jpg', 'grass_ground.jpg', 'asphalt_02.jpg']) {
  const file = 'textures/' + name
  if (phone[file]) sharper[file] = textures[file] || './' + file
}
for (const [pkg,file,out] of [
  ['@fontsource-variable/inter','inter-latin-wght-normal','inter'],
  ['@fontsource/barlow-condensed','barlow-condensed-latin-800-italic','barlow'],
  ['@fontsource/yellowtail','yellowtail-latin-400-normal','script'],
  ['@fontsource/noto-sans-armenian','noto-sans-armenian-armenian-700-normal','armenian']
]) copy('node_modules/'+pkg+'/files/'+file+'.woff2',out+'.woff2')
const repo = process.env.YEREVAN_REPO_URL || ''
if (repo && (publicLink(repo) !== repo || /[<>"']/.test(repo))) throw new Error('Use a public HTTPS repository URL')
const community = read('web/contribute.html')
  .replace('/* buildings */[]', () => JSON.stringify(JSON.parse(read('community/streets.json'))).replaceAll('<','\\u003c'))
  .replace('<!-- repository -->', () => repo ? '<a href="' + escape(repo) + '">Contribute on the project page ↗</a>' : '')
copy('web/sun.svg','sun.svg')
copy('web/welcome.css','welcome.css')
copy('web/phone.js','phone.js')
copy('web/early.js','early.js')
mkdirSync(dir + 'films')
for (const name of ['fountains.jpg', 'cascade.jpg', 'splash.jpg', 'drive.mp4', 'yerevan.mp4']) {
  copy('web/films/' + name, 'films/' + name)
}
let front = read('web/index.html').replace('<!-- social -->',social)
// Without a message server the front page does not offer to leave one.
if (!process.env.YEREVAN_WISHES) front = front.replace(/  <a class="way celebrate"[^]*?<\/a>\n/,'').replace(', leave a message for 2027','')
// The front page follows the browser's language too.
const offered = languages()
if (offered.length) {
  mkdirSync(dir + 'words')
  for (const name of readdirSync('public/words')) if (offered.includes(name.split('.')[0])) copy('public/words/' + name, 'words/' + name)
  copy('src/words.js', 'words.js')
}
front = front.replace('/* languages */[]', JSON.stringify(offered))
// The front page and the highlight pages count visits only when the game does.
const counts = countingSettings()
if (counts) {
  const code = read('src/counting.js'), blank = 'import.meta.env?.COUNTING || null'
  if (!code.includes(blank)) throw new Error('Missing counting settings')
  put('counting.js', code.replace(blank, JSON.stringify(counts)))
  copy('web/visits.js', 'visits.js')
}
const visits = counts ? '<script type="module" src="./visits.js"></script>' : ''
front = front.replace('<!-- visits -->', visits)
put('contribute.html', community.replace('<!-- visits -->', visits))
put('index.html', front)
copy('web/ararat.jpg','ararat.jpg')
// Places in the city, for the pages of messages left there.
mkdirSync(dir + 'views')
for (const name of readdirSync('web/views')) copy('web/views/' + name, 'views/' + name)
await sharp('web/ararat.jpg').resize(1200,630,{position:'center'}).jpeg({quality:92}).toFile(dir+'cover.jpg')
const shared = await cardPages(dir, address, escape, !!counts)
// The small inline loader can offer desktop play even when the phone
// cannot allocate a WebGL context or the larger city bundle fails to load.
const entry = app.match(/[ \t]*<script type="module" crossorigin src="(\.\/assets\/[^"]+\.js)"><\/script>/)
if (!entry) throw new Error('Missing game entry point')
const support = `<div id="loadHelp">
  <button id="desktopLink" type="button" hidden>Copy game link</button>
  <button id="again" type="button" hidden>Try again</button>
  <a href="./">Back to home</a>
</div>`
// What people see while they wait. web/load.js picks the picture and the words.
const waiting = '<blockquote id="said"></blockquote>'
// What to begin with. Nobody has to answer: then the city simply opens.
const choice = (id, picture, name) => `<button type="button" data-first="${id}" aria-pressed="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${picture}"/></svg><span>${name}</span></button>`
const choices = '<div id="choices" role="group" aria-labelledby="whereTo" hidden><p id="whereTo">Where to first?</p>' +
  choice('drive', 'M4.6 10.4 6.3 5.900A2.300 2.300 0 0 1 8.500 4.400h7a2.300 2.300 0 0 1 2.200 1.500l1.700 4.500a2.600 2.600 0 0 1 1.900 2.500v5.300a1.300 1.300 0 0 1-1.300 1.300h-1.400a1.300 1.300 0 0 1-1.300-1.300v-.9H6.700v.9a1.300 1.300 0 0 1-1.300 1.300H4a1.300 1.300 0 0 1-1.300-1.300v-5.300a2.600 2.600 0 0 1 1.900-2.500zm2.500-.2h9.800l-1.200-3.200a.6.600 0 0 0-.6-.4H8.900a.6.600 0 0 0-.6.400zM6.300 15a1.250 1.250 0 1 0 0-2.500 1.250 1.250 0 0 0 0 2.500zm11.400 0a1.250 1.250 0 1 0 0-2.500 1.250 1.250 0 0 0 0 2.500z', 'Drive around Yerevan') +
  choice('vardavar', 'M12 2.2c3.7 4.5 6.9 8.2 6.9 12a6.9 6.9 0 0 1-13.8 0c0-3.800 3.2-7.500 6.900-12z', 'Play Vardavar') +
  choice('walk', 'M13.4 1.800a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400zM10.500 7.300c1-.5 2.300-.3 3 .7l1.500 2.200 2.500 1.200a1 1 0 0 1-.9 1.800l-2.800-1.300a1 1 0 0 1-.4-.3l-.5-.7-.6 3 2.300 2.400c.2.2.3.400.4.700l.900 4.200a1.200 1.200 0 0 1-2.300.5l-.9-3.900-2.900-2.900-.9 3.100a1 1 0 0 1-.2.400l-2.500 3.500a1.200 1.200 0 0 1-2-1.400l2.400-3.300 1.700-7-1.300.8-.7 2.300a1 1 0 0 1-1.900-.6l.8-2.700a1 1 0 0 1 .5-.6z', 'Just walk around') + '</div>'
const firstView = '<img id="firstView" alt="">'
const css = '<style>' + read('web/load.css') + '</style>'
const loader = buildSync({
  entryPoints: ['web/load.js'], bundle: true, write: false, target: 'safari13',
  // The page counts from its first second, long before the game is here.
  define: { 'import.meta.env': JSON.stringify({ COUNTING: counts, WISHES: process.env.YEREVAN_WISHES || '' }) },
}).outputFiles[0].text
const bootstrap = `<script data-game="${entry[1]}">
window.webTextures=${JSON.stringify(textures)};
window.phoneTextures=${JSON.stringify(phone)};
window.sharperPictures=${JSON.stringify(sharper)};
${loader}
</script>`
put('play.html', app.replace(entry[0], '').replace('<link rel="icon" href="data:,">','<link rel="icon" href="./sun.svg">')
  // People copy this address while they play, so it has a picture in chats too.
  .replace('</head>',cover+css+'</head>').replace('<div id="loading">', '<div id="loading">'+firstView).replace('Loading Yerevan…</p>', 'Loading Yerevan…</p>'+waiting+choices+support).replace('</body>',()=>bootstrap+'</body>'))
const credits = read('CREDITS.md')
const notices = [
  read('LICENSE'), read('CDLA-Permissive-2.0.txt'),
  ...['three','chess.js','@fontsource-variable/inter','@fontsource/barlow-condensed','@fontsource/noto-sans-armenian','@fontsource/yellowtail']
    .map(pkg => pkg+'\n'+read('node_modules/'+pkg+'/LICENSE')),
  'Meshoptimizer\n'+read('LICENSE').replace(/Copyright .*contributors/,'Copyright (c) 2016–2024 Arseny Kapoulkine'),
  'Basis Universal · Binomial LLC\n'+read('public/basis/LICENSE')
]
put('licenses.txt',notices.join('\n\n'))
// Local research notebooks and their large image galleries stay outside the site.
const links = text => escape(text).replace(/\[([^\]]+)\]\((https?:\/\/[^\s]+?)\)(?=[\s.,]|$)/g,'<a href="$2" rel="noopener noreferrer">$1</a>')
const sources = credits.split('\n').filter(line=>line.trim()).map(line => {
  const tag = line.startsWith('#') ? 'h2' : 'p'
  return '<'+tag+'>'+links(line.replace(/^#+ /,'').replace(/\[([^\]]+)\]\((?!https?:)[^)]+\)/g,'$1').replaceAll('**',''))+'</'+tag+'>'
}).join('\n')
put('credits.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Credits · Barev, Yerevan!</title><link rel="icon" href="./sun.svg"><style>body{background:#101c2a;color:#e5eff6;max-width:48rem;padding:2rem 1.3rem;margin:auto;font:16px/1.6 system-ui;overflow-wrap:anywhere}a{color:#ffcf50}h2{line-height:1.25;margin-top:2em}nav{display:flex;flex-wrap:wrap;gap:1em}</style></head><body><nav><a href="./">← Barev, Yerevan!</a><a href="./licenses.txt">Software licenses</a><a href="./map/kentron.json" download>Map data · ODbL</a></nav><h1>Credits &amp; licenses</h1>'+sources+(counts?'<h2>Visit counts</h2><p>This site counts visits, missions, shares and loading problems with PostHog, to see what people enjoy and what needs fixing. It uses no cookies and never sends what you write. Your browser keeps a random number so a second visit is not counted as a new person. Turn on “Do not track” or Global Privacy Control in your browser and your visit is not counted. The site still counts how many messages and comments it receives, without anything about who wrote them.</p>':'')+'</body></html>')
for(const path of [ ...Object.values(textures), ...Object.values(phone), ...Object.values(sharper).flatMap((q) => typeof q === 'string' ? q : Object.values(q)), 'play.html','basis/basis_transcoder.wasm','map/kentron.json','map/roofs.json','ararat.jpg' ])
  if(!existsSync(dir+path))throw new Error(path)
console.log(shared + ' card pages')
console.log('Site built in release/site · '+(saved/1048576).toFixed(1)+' MiB saved in initial textures · '+(address||'relative URLs'))
