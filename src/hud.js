import { upstairs } from './sites.js'
import { erazBlocks } from './eraz.js'
import { X, Z } from './interior.js'
import { V, PI, TAU, clamp, camera } from './engine.js'
import { blocks, parks, roads } from './city.js'
import { dist } from './actors.js'
import { levels } from './cascade.js'
import { touchWords } from './touchWords.js'
export const el = (id) => document.getElementById(id)
const glyph = {
  home: '<path d="M3 11l9-8 9 8M5 10v11h5v-7h4v7h5V10"/>',
  talk: '<path d="M20.5 10.5a8.5 8 0 0 1-8.5 8c-1 0-2-.15-3-.5l-5 2 1.3-4.6A7.7 7.7 0 0 1 3.5 10.5a8.5 8 0 1 1 17 0Z"/><path d="M8 10.5h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.7"/>',
  car: '<path d="m3 12 1.2-1.3L6.5 5h11l2.3 5.7L21 12v6H3zM4 18v2m16-2v2M5 10h14M6 14h2m8 0h2"/>',
  flag: '<path d="M5 21V4c4-4 9 4 15 0v10c-6 4-11-4-15 0"/>',
  camera:
    '<rect x="2" y="6" width="20" height="15" rx="3"/><path d="m7 6 2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>',
  snowflake: '<path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M3.6 10.7l4.07-1.2-1.05-4.08m10.76 13.16-1.05-4.08 4.07-1.2M3.6 13.3l4.07 1.2-1.05 4.08M17.38 5.42l-1.05 4.08 4.07 1.2" stroke-width="1.8"/>',
  sunset: '<path d="M2 16h20M6 20h12M6.5 16a5.5 5.5 0 0 1 11 0M12 3v3M4.2 6.2l2.2 2.2m11.2 0 2.2-2.2M2 12l1.8.5m16.4 0L22 12"/>',
  moon: '<path d="M21 14A9.4 9.4 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  audio: '<path d="M3 9v6h4l5 4V5L7 9zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9v6h4l5 4V5L7 9zm13 1 5 5m-5 0 5-5"/>',
  pause: '<path d="M8.5 6v12m7-12v12" stroke-width="4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16" stroke-width="2.6"/>',
  mountain: '<path d="m2 19 6-10 3 4 4-8 7 14zM12 11h6M8 19l3-6"/>',
}
export const icon = (k) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
  glyph[k] +
  '</svg>'
el('pause').innerHTML = icon('pause') + icon('menu')
// The same rule as in phone.css.
export const handheld = matchMedia('(pointer: coarse), (max-width: 670px)')
export const hint = (text) => (handheld.matches ? touchWords(text) : text)
el('weather').innerHTML = icon('sun')
el('sound').innerHTML = icon('audio')
export const key = (code, desc) => '<span><kbd>' + code + '</kbd>' + desc + '</span>'
export function hints(driving, stairs, indoors, scooter = false) {
  el('hints').innerHTML = indoors
    ? key('WASD', 'Walk') + key('Drag', 'Look') + key('E', 'Use') + key('M', 'Travel')
    : driving
      ? key('WASD', 'Drive') +
        key('Space', 'Drift') +
        key('Shift', 'Boost') +
        key('E', 'Exit') +
        key('M', 'Travel')
      : scooter
      ? key('WASD', 'Ride') + key('Shift', 'Faster') + key('Space', 'Hop') + key('E', 'Get off')
      : key('WASD', 'Move') +
        key('Shift', 'Sprint') +
        key('Space', 'Jump') +
        (stairs ? key('Q', 'Ararat view') : '')
  for (let [i, v] of (driving
    ? ['Boost', 'Drift', 'Exit', 'View']
    : scooter ? ['Faster', 'Hop', 'Use', 'View'] : ['Run', 'Jump', 'Use', 'View']
  ).entries())
    document.querySelectorAll('#touch button')[i].textContent = v
}
let toastTime = 0,
  dialogTime = 0
export function say(who, text, t = 5) {
  el('dialog').innerHTML = '<b>' + who + '</b>' + text
  dialogTime = t
}
export function toast(text, t = 2.7) {
  el('toast').textContent = hint(text)
  toastTime = t
}
export function messageTick(dt) {
  if ((toastTime -= dt) <= 0 && el('toast').textContent) el('toast').textContent = ''
  if ((dialogTime -= dt) <= 0 && el('dialog').textContent) el('dialog').textContent = ''
}
export function objective(chapter, title, goal, type) {
  el('title').textContent = title
  el('chapter').textContent = chapter
  el('goal').textContent = hint(goal)
  el('missionIcon').innerHTML = el('markerIcon').innerHTML = icon(type)
}
export function marker(pos, target, heading, view = camera) {
  let node = el('marker')
  if (!target || dist(pos, target) < 2.65) {
    node.hidden = true
    return
  }
  node.hidden = false
  let v = target.clone()
  v.y += 2.34
  let behind = v.clone().sub(view.position).dot(view.getWorldDirection(V())) < 0
  v.project(view)
  let x = (v.x * 0.5 + 0.5) * innerWidth,
    y = (0.5 - 0.5 * v.y) * innerHeight
  let a = Math.atan2(target.x - pos.x, pos.z - target.z) - heading
  if (behind) {
    x = Math.sin(a) > 0 ? innerWidth : 0
    y = innerHeight * 0.55
  }
  const left = x < 40,
    right = x > innerWidth - 40
  node.style.left = clamp(x, 40, innerWidth - 40) + 'px'
  node.style.top = clamp(y, left || right ? 228 : 114, innerHeight * 0.73) + 'px'
  node.style.setProperty('--arrow', left ? '90deg' : right ? '-90deg' : '0deg')
  el('distance').textContent = Math.round(pos.distanceTo(target)) + ' m'
}
export function drawMap(canvas, p, yaw, car, target, fruit, large = false, route = []) {
  const c = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  if (!large && upstairs(p)) return floorPlan(c, w, h, p, yaw)
  const scale = large ? h / 496 : w / 107,
    unit = 1 / scale
  c.save()
  c.fillStyle = '#262f38'
  c.fillRect(0, 0, w, h)
  c.translate(w / 2, h / 2)
  c.rotate(large ? 0 : -yaw)
  if (large) c.rotate(PI / 2)
  c.scale(scale, scale)
  c.translate(large ? -90 : -p.x, large ? 78 : -p.z)
  function rect(col, x, z, a, b) {
    c.fillStyle = col
    c.fillRect(x - a / 2, z - b / 2, a, b)
  }
  function dot(col, x, z, r, stroke = '#172330') {
    c.beginPath()
    c.arc(x, z, r * unit, 0, TAU)
    c.fillStyle = col
    c.fill()
    c.lineWidth = 3 * unit
    c.strokeStyle = stroke
    c.stroke()
  }
  rect('#39454c', 0, 87, 260, 190)
  for (let x of [-98, -44, 44, 98]) rect('#aab3b3', x, 91, 11, 207)
  for (let z of roads) {
    if (z === 54) for (let k of [-1, 1]) rect('#aab3b3', k * 88, z, 88, 9)
    else rect('#adb7ba', 0, z, 280, 9)
  }
  rect('#485356', 214, 89, 172, 160)
  rect('#aab3b3', 211, 102, 174, 12)
  rect('#aab3b3', 291, 90, 10, 174)
  rect('#818883', X, 60, 66, 55)
  for (const s of [-1, 1]) for (const z of [47, 70]) rect('#497454', X + 16.6 * s, z, 22.6, 16.8)
  rect('#c7c8ba', X, 61, 7.9, 57)
  for (let [x, z, b, d] of blocks.concat(erazBlocks)) {
    rect('#242b34', x, z, b + 2, d + 2)
    rect('#54616b', x, z, b - 1, d - 1)
  }
  rect('#657978', 0, 82, 42, 173)
  for (let [z, d] of parks) {
    rect('#497458', 0, z, 36, d + 2)
    for (let k of [1, -1]) rect('#c7c8ba', k * 10, z, 6.8, d + 1)
    rect('#4ca5ba', 0, z, 5.6, 10)
  }
  rect('#455f51', 0, -162, 256, 325)
  rect('#777f80', 0, -151, 50, 302)
  for (let l of levels) {
    rect('#36424b', 0, -(l.s + l.end) / 2, 30, l.end - l.s)
    for (let z = -l.s; z > -l.end; z -= 3) for (let k of [-1, 1]) rect('#d5cfc3', k * 20, z, 8, 1.1)
    rect('#3c8ca4', 0, -l.end - 8, 10, 6)
  }
  c.save()
  c.translate(X, 31)
  c.rotate(large ? -PI / 2 : yaw)
  c.scale(unit, unit)
  c.fillStyle = '#71dfbd'
  c.beginPath()
  c.arc(0, 0, large ? 16 : 18, 0, TAU)
  c.fill()
  c.strokeStyle = '#183238'
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(-10, 0)
  c.lineTo(0, -9)
  c.lineTo(10, 0)
  c.moveTo(-7, -1)
  c.lineTo(-7, 8)
  c.lineTo(7, 8)
  c.lineTo(7, -1)
  c.stroke()
  c.restore()
  if (large) {
    for (const [name, x, z] of [
      ['ADONTS  /  YERAZ', 220, -81],
      ['CASCADE', -58, -153],
      ['TAMANYAN ST.', -67, 85],
    ]) {
      c.save()
      c.translate(x, z)
      c.rotate(-PI / 2)
      c.fillStyle = '#e3ecef'
      c.font = 'bold 15px sans-serif'
      c.textAlign = 'center'
      c.fillText(name, 0, 0)
      c.restore()
    }
  }
  if (large && route.length) {
    c.strokeStyle = '#ffcb55'
    c.lineWidth = 2.2
    c.setLineDash([5, 3])
    c.beginPath()
    route.forEach((v) => c.lineTo(v.x, v.z))
    c.stroke()
    c.setLineDash([])
  }
  for (let v of fruit) if (!v.got) dot('#ff797b', v.x, v.z, large ? 5 : 7)
  if (dist(p, car) > 3) dot('#6cddfc', car.x, car.z, large ? 7 : 12)
  if (target) {
    let l = dist(p, target),
      s = large ? 1 : Math.min(1, 46 / l)
    let x = p.x + (target.x - p.x) * s,
      z = p.z + (target.z - p.z) * s
    c.save()
    c.translate(x, z)
    c.rotate(PI / 4)
    let r = (large ? 15 : 26) * unit
    rect('#16202a', 0, 0, r * 1.22, r * 1.22)
    rect('#ffce43', 0, 0, r, r)
    c.restore()
  }
  c.translate(p.x, p.z)
  c.rotate(yaw)
  c.scale(unit * (large ? 0.7 : 1), unit * (large ? 0.7 : 1))
  c.lineWidth = 4
  c.strokeStyle = '#0c1420'
  c.fillStyle = 'white'
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(0, -24)
  c.lineTo(16, 17)
  c.lineTo(0, 10)
  c.lineTo(-16, 17)
  c.closePath()
  c.stroke()
  c.fill()
  c.restore()
  if (!large) {
    c.fillStyle = '#111b24'
    let X = w / 2 - 177 * Math.sin(yaw),
      Y = h / 2 - 177 * Math.cos(yaw)
    c.beginPath()
    c.arc(X, Y, 25, 0, TAU)
    c.fill()
    c.textAlign = 'center'
    c.font = '800 31px sans-serif'
    c.fillStyle = 'white'
    c.fillText('N', X, Y + 10)
  }
}

function floorPlan(c, w, h, p, yaw) {
  c.save()
  c.fillStyle = '#18212b'
  c.fillRect(0, 0, w, h)
  c.translate(w / 2, h / 2)
  c.scale(w / 19, w / 19)
  c.translate(0, -4.05)
  c.fillStyle = '#666663'
  c.fillRect(-2.54, -3.8, 5.08, 3.8)
  c.fillStyle = '#728382'
  c.fillRect(-6.6, 0, 13.2, 10)
  c.fillStyle = '#8c766a'
  c.fillRect(2, 0, 4.6, 10)
  c.fillStyle = '#456a74'
  c.fillRect(-3.87, 0, 2.55, 3.46)
  c.fillStyle = '#486957'
  c.fillRect(-6, 10, 8, 2)
  c.strokeStyle = '#232c34'
  c.lineWidth = 0.17
  c.beginPath()
  for (const [x, z, x1, z1] of [
    [-6.6, 0, -0.7, 0],
    [0.7, 0, 6.6, 0],
    [2, 0, 2, 0.9],
    [2, 2.1, 2, 5.7],
    [2, 6.8, 2, 10],
    [2, 4.8, 6.6, 4.8],
    [-6, 10, -0.65, 10],
    [1, 10, 2, 10],
  ]) {
    c.moveTo(x, z)
    c.lineTo(x1, z1)
  }
  c.stroke()
  c.fillStyle = '#fff7da'
  c.font = 'bold .71px sans-serif'
  c.textAlign = 'center'
  for (const [name, x, z] of [
    ['LIFT', 0, -2.8],
    ['1', 4.33, 2.7],
    ['2', 4.33, 7.61],
    ['BALCONY', -2, 11.28],
    ['KITCHEN', -5.18, 2.42],
    ['LIVING', -3.81, 8.2],
  ])
    c.fillText(name, x, z)
  c.translate(p.x - X, p.z - Z)
  c.rotate(yaw)
  c.beginPath()
  c.moveTo(0, -0.96)
  c.lineTo(0.62, 0.59)
  c.lineTo(0, 0.36)
  c.lineTo(-0.62, 0.59)
  c.closePath()
  c.fillStyle = '#ffda60'
  c.fill()
  c.stroke()
  c.restore()
}
