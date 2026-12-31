import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import sharp from 'sharp'
import { slides, each } from '../web/slides.js'
import { translator } from '../src/words.js'
import { alone } from './alone.js'

// Just enough of a page: every part is made when somebody looks for it, if the page has it.
function part(html = '') {
  const names = new Set(), parts = {}
  return {
    names, html, style: {}, textContent: '',
    classList: { add: (q) => names.add(q), toggle: (q, on) => (on ? names.add(q) : names.delete(q)) },
    setAttribute() {},
    set innerHTML(to) { this.html = to },
    get innerHTML() { return this.html },
    querySelector(what) {
      const tag = what.split(' ')[0]
      const there = tag[0] === '.' ? new RegExp(`class="${tag.slice(1)}"`).test(this.html) : this.html.includes('<' + tag)
      return there ? (parts[what] ??= part()) : null
    },
    remove() { this.removed = true },
    added: [],
    append(...parts) { this.added.push(...parts) },
  }
}
const { aragatsLoading, lines } = await alone('aragatsLoading.js', { season: { winter: { value: 1 } } })
function open(size = [1280, 800]) {
  const pages = []
  globalThis.window = {}
  ;[globalThis.innerWidth, globalThis.innerHeight] = size
  globalThis.document = { createElement: () => part(), body: { append: (page) => pages.push(page) } }
  const left = [], loading = aragatsLoading({ leave: () => left.push('left'), dice: () => 0.5 })
  globalThis.Image = class {}
  return { pages, left, loading, get page() { return pages.at(-1) } }
}

test('The way to Aragats shows its first view, what there is to do and a bar, like the opening of the city', () => {
  const q = open()
  q.loading.show()
  assert.ok(q.loading.up)
  assert.match(q.page.html, /<strong>Barev,<\/strong><em>Aragats!<\/em>/)
  for (const line of lines.flat()) assert.ok(q.page.html.includes(line), line)
  const picture = q.page.querySelector('img')
  assert.equal(picture.src, './textures/aragats-wide.webp')
  assert.equal(picture.names.has('here'), false, 'not before it is loaded')
  picture.onload()
  assert.equal(picture.names.has('here'), true)
  assert.equal(q.page.names.has('hint'), false)
  q.page.querySelector('.back').onclick()
  assert.deepEqual(q.left, ['left'])
  const phone = open([390, 844])
  phone.loading.show({ elsewhere: true })
  assert.equal(phone.page.querySelector('img').src, './textures/aragats-tall.webp')
  assert.equal(phone.page.names.has('hint'), true, 'another place does not promise the lake')
  // A message up there has a picture of its own, clear like on its page.
  phone.loading.show({ elsewhere: true, view: '/views/aragats-lake-kari.jpg' })
  const own = phone.page.querySelector('img')
  assert.equal(own.src, './views/aragats-lake-kari.jpg')
  assert.equal(phone.page.names.has('hint'), false)
  own.onerror()
  assert.equal(own.src, './textures/aragats-tall.webp')
})
test('The bar only goes forward, and the page makes room when the mountain is there', () => {
  const q = open(), said = () => q.page.querySelector('.progress').textContent
  q.loading.at(0.5)
  q.loading.show()
  for (const [share, text] of [[0.314, 31], [0.2, 31], [0.999, 99], [1.2, 100]]) {
    q.loading.at(share)
    assert.equal(said(), `Clearing the snow · ${text}%`)
  }
  assert.equal(q.page.querySelector('.bar i').style.transform, 'scaleX(1)')
  q.loading.hide()
  assert.ok(q.page.names.has('gone') && !q.loading.up)
  q.loading.at(1)
  q.loading.failed('The connection dropped.', () => {})
  assert.equal(said(), 'Clearing the snow · 100%', 'nothing is written on a page that is going')
})
test('By taxi the road takes the place of the lines, up there the page says little, and Yerevan has its own', () => {
  const q = open()
  q.loading.show({ ride: true })
  assert.doesNotMatch(q.page.html, /class="lines"/)
  q.loading.road('<b></b>')
  assert.match(q.page.querySelector('.middle').html, /class="road"/)
  q.loading.show({ brief: true })
  assert.ok(q.pages[0].removed, 'one page at a time')
  assert.doesNotMatch(q.page.html, /Barev|class="lines"|class="back"/)
  q.loading.show({ to: 'Yerevan' })
  assert.match(q.page.html, /<em>Yerevan!<\/em>/)
  assert.match(q.page.html, /class="bar" hidden/)
  assert.doesNotMatch(q.page.html, /class="lines"|class="back"/)
  assert.equal(q.page.querySelector('img').src, './views/opening-wide-winter.webp')
})
test('A mountain that did not open says why and offers to try again or go back', () => {
  const q = open(), tried = []
  q.loading.show()
  q.loading.failed('The connection dropped.', () => tried.push('again'))
  assert.ok(q.page.names.has('closed'))
  assert.equal(q.page.querySelector('.progress').textContent, 'The connection dropped.')
  const [button] = q.page.added
  assert.equal(button.textContent, 'Try again')
  button.onclick()
  q.page.querySelector('.back').onclick()
  assert.deepEqual([tried, q.left], [['again'], ['left']])
})
test('In winter the road is closed until you make it summer', () => {
  const q = open(), gone = []
  q.loading.snowed(() => gone.push('summer'))
  assert.ok(q.page.names.has('snowed'))
  assert.match(q.page.querySelector('.middle').innerHTML, /The road is closed\..*In winter it lies under snow\./)
  assert.equal(q.page.querySelector('.back').textContent, 'Stay in Yerevan')
  assert.equal(q.page.querySelector('img').src, './textures/aragats-wide-winter.webp')
  const [snow] = q.page.added
  assert.equal(snow.className, 'snow')
  // Small ones only: a layer larger than the screen costs a phone about 50 MB.
  const sizes = [...snow.innerHTML.matchAll(/width:([\d.]+)px/g)].map(([, px]) => +px)
  assert.ok(sizes.length > 30 && Math.max(...sizes) < 8)
  const button = q.page.added.at(-1)
  assert.equal(button.textContent, 'Switch to summer and travel to Aragats')
  button.onclick()
  q.page.querySelector('.back').onclick()
  assert.deepEqual([gone, q.left], [['summer'], ['left']])
})
test('The lines stay as long as those of the city, move without the page and are there in every language', () => {
  const css = readFileSync('src/aragats.css', 'utf8')
  assert.equal(lines.length, slides.length)
  assert.ok(css.includes(`animation: aragatsLine ${+(lines.length * each).toFixed(1)}s linear calc(var(--at) * ${each}s) infinite`))
  const moves = [...css.matchAll(/@keyframes aragatsLine\w* \{((?:[^{}]*\{[^{}]*\})+)/g)].flatMap(([, rows]) => [...rows.matchAll(/\{([^}]*)\}/g)].flatMap(([, row]) => row.split(';').map((one) => one.split(':')[0].trim()).filter(Boolean)))
  assert.deepEqual([...new Set(moves)].sort(), ['animation-timing-function', 'opacity', 'transform'])
  for (const lang of ['hy', 'ru']) {
    const words = Object.assign({}, ...JSON.parse(readFileSync(`public/words/${lang}.json`, 'utf8')).parts.map((q) => q.lines)), say = translator(words)
    for (const line of [...lines.flat(), 'Aragats!', 'Clearing the snow · 45%', 'The road is closed.', 'In winter it lies under snow.', 'Switch to summer and travel to Aragats', 'Stay in Yerevan', 'The connection dropped.', 'Mount Aragats didn’t open.', 'Try again', 'Back to Yerevan']) assert.ok(say(line) && say(line) !== line, lang + ' ' + line)
    assert.match(say(lines[0][1]), /^3879 /, 'an English comma reads as a decimal point')
  }
})
test('The pictures are light, and a released site and the offline copy bring them', async () => {
  for (const [name, ...size] of [['wide', 1920, 1080], ['tall', 900, 1200], ['wide-winter', 1920, 1080], ['tall-winter', 900, 1200]]) {
    const path = `public/textures/aragats-${name}.webp`
    assert.ok(existsSync(path) && statSync(path).size < 160000, path)
    const { width, height } = await sharp(path).metadata()
    assert.deepEqual([width, height], size, path)
  }
  assert.match(readFileSync('tools/site.mjs', 'utf8'), /textures:\/\\\.\([^)]*webp/)
  assert.match(readFileSync('tools/pack.mjs', 'utf8'), /webp: 'image\/webp'/)
})
