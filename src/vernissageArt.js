import { parkPrint } from './parkPrints.js'
import { paintNow, std } from './engine.js'
const palettes = [
  ['#731723', '#f8d68b', '#152d44', '#be4a2f', '#638880'],
  ['#143b4c', '#efd39b', '#91282c', '#337e81', '#c38244'],
  ['#c66b25', '#fff0c5', '#352542', '#ad2f30', '#34584b'],
]
const catalog = {
  saryan: [
    ['Cascade in bloom', 900],
    ['The music hall', 850],
    ['Two summits', 1050],
  ],
  rugs: [
    ['Madder & wool', 950],
    ['Indigo stars', 1200],
    ['Apricot medallions', 1000],
  ],
  art: [
    ['Ararat at dawn', 650],
    ['Sevan in August', 800],
    ['Red roofs', 700],
  ],
}
function weave(c, w, h, variant) {
  const [ground, flax, dark, red, blue] = palettes[variant]
  const rect = (x, y, l, d, t) => {
    c.fillStyle = t
    c.fillRect(x, y, l, d)
  }
  function diamond(x, y, r, t, steps = 6) {
    for (let i = -steps; i <= steps; i++) {
      const a = r * (1 - Math.abs(i) / (steps + 1))
      rect(x - a, y + (r * (i - 0.5)) / steps, a * 2, 1 + r / steps, t)
    }
  }
  function knot(x, y, r) {
    diamond(x, y, r, dark)
    diamond(x, y, r * 0.893, flax)
    diamond(x, y, r * 0.83, red)
    diamond(x, y, r * 0.65, ground)
    for (let a = 0; a < 8; a++) {
      const s = Math.sin((a * Math.PI) / 4),
        d = Math.cos((a * Math.PI) / 4)
      diamond(x + 0.42 * r * s, y + 0.42 * r * d, r * 0.156, flax, 3)
      diamond(x + 0.42 * r * s, y + 0.42 * r * d, r * 0.084, blue, 2)
    }
    diamond(x, y, r * 0.32, dark, 4)
    diamond(x, y, r * 0.23, flax, 3)
    diamond(x, y, r * 0.11, red, 2)
  }
  for (const [i, t] of [
    [0, dark],
    [9, flax],
    [13, red],
    [21, flax],
    [25, dark],
    [63, flax],
    [68, red],
    [74, ground],
  ])
    rect(i, i, w - 2 * i, h - 2 * i, t)
  for (const y of [44, h - 44])
    for (let i = 0; i < 19; i++) {
      const x = 44 + (i * (w - 88)) / 18
      diamond(x, y, 17, flax, 4)
      diamond(x, y, 10, i % 2 ? red : blue, 3)
    }
  for (const x of [44, w - 44])
    for (let i = 1; i < 12; i++) {
      const y = 44 + (i * (h - 88)) / 12
      diamond(x, y, 16, flax, 4)
      diamond(x, y, 9, i % 2 ? red : blue, 3)
    }
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 9; j++) {
      diamond(109 + i * 47, 95 + j * 46, 12, blue, 3)
      diamond(109 + i * 47, 95 + j * 46, 6, flax, 2)
    }
  for (const y of [134, 428]) for (const x of [137, 323, 501, 688]) knot(x, y, 49)
  for (const x of [208, 412, 616]) knot(x, 281, x === 412 ? 146 : 109)
  for (let i = 0; i < w; i += 3) rect(i, 0, 1, h, '#23171c42')
  for (let j = 0; j < h; j += 3) rect(0, j, w, 1, '#eac28235')
}
function canvas(c, w, h, variant) {
  const sea = variant === 1,
    sunset = variant === 2
  const shape = (color, points) => {
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  c.fillStyle = sea ? '#b1dace' : sunset ? '#e88d62' : '#eac69a'
  c.fillRect(0, 0, w, h)
  c.fillStyle = sea ? '#fff2d6' : sunset ? '#ffd988' : '#c34e38'
  c.beginPath()
  c.arc(sunset ? 280 : 585, 154, 81, 0, 2 * Math.PI)
  c.fill()
  shape('#79778a', [
    [0, 380],
    [180, 184],
    [293, 301],
    [398, 224],
    [470, 128],
    [552, 107],
    [585, 120],
    [824, 345],
    [824, h],
    [0, h],
  ])
  shape('#f8eddd', [
    [325, 288],
    [402, 218],
    [470, 128],
    [552, 107],
    [585, 120],
    [694, 223],
    [577, 162],
    [551, 183],
    [518, 173],
    [491, 211],
    [466, 190],
  ])
  shape('#fff1db', [
    [99, 272],
    [180, 184],
    [239, 245],
    [190, 226],
    [177, 239],
    [159, 226],
  ])
  shape('#414d70', [
    [0, 336],
    [238, 378],
    [380, 314],
    [478, 304],
    [727, 352],
    [824, 262],
    [w, h],
    [0, h],
  ])
  if (sea) {
    c.fillStyle = '#2e828b'
    c.fillRect(0, 321, w, h)
    for (let i = 0; i < 154; i++) {
      c.fillStyle = i % 2 ? '#94bbab' : '#4a9ca2'
      c.fillRect((i * 79) % 824, 322 + ((i * 37) % 240), 11 + (i % 20), 3)
    }
    for (const [x, y, k] of [
      [189, 468, 1],
      [357, 396, 0.46],
      [640, 453, 0.75],
    ]) {
      shape('#efe8cb', [
        [x - 56 * k, y - 11],
        [x, y - 119 * k],
        [x, y - 11],
      ])
      shape('#d98858', [
        [x + 4, y - 102 * k],
        [x + 4, y - 11],
        [x + 39 * k, y - 11],
      ])
      shape('#1d3445', [
        [x - k * 58, y - 6],
        [x + k * 46, y - 6],
        [x + 27 * k, y + 8],
        [x - 46 * k, y + 8],
      ])
    }
  } else {
    for (let i = 0; i < 45; i++) {
      const x = (i % 16) * 58 - 24,
        y = 319 + Math.floor(i / 16) * 86 + Math.sin(i * 32) * 31
      c.fillStyle = ['#ac5443', '#deaa73', '#764043', '#dc7953'][i % 4]
      c.fillRect(x, y, 68, 162)
      c.fillStyle = '#ffe0a5'
      for (let j = 0; j < 3; j++) c.fillRect(x + 10 + j * 18, y + 13, 9, 23)
    }
    if (sunset) {
      c.fillStyle = '#6d3437'
      c.fillRect(438, 266, 112, 215)
      c.fillRect(379, 375, 232, 125)
      shape('#31283c', [
        [415, 271],
        [492, 130],
        [573, 271],
      ])
      shape('#472a37', [
        [343, 387],
        [490, 305],
        [643, 387],
      ])
      for (let j = 0; j < 3; j++) {
        c.fillStyle = '#eed79e'
        c.fillRect(454 + 32 * j, 282, 11, 41)
      }
    }
  }
  for (let i = 0; i < 22000; i++) {
    c.fillStyle = i % 2 ? '#34162a1a' : '#ffecbf26'
    c.fillRect((i * 15.3157) % w, (i * 61.3357) % h, (i % 7) + 1, 2)
  }
}
const cache = {}
export function goods(kind) {
  return (cache[kind] ??= catalog[kind].map(([name, price], i) => {
    const map = paintNow(824, 562, (c, w, h) =>
      (kind === 'saryan' ? parkPrint : kind === 'rugs' ? weave : canvas)(c, w, h, i),
    )
    return { name, price, map, material: std(0xffffff, { map, roughness: 0.81 }) }
  }))
}
// The market displays and the apartment use the very same texture objects.
// Only the living room rug and the dining room frame accept replacements.
// The apartment is built on the first visit, so a stall can come first: what
// is bought and on show is kept here, and the apartment takes it from here.
const pieces = {}
function record(kind, material, original) {
  const items = kind === 'art' ? [...goods('art'), ...goods('saryan')] : goods(kind)
  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem('yerevan.vernissage.' + kind)) || {}
  } catch {}
  const owned = new Set(items.map((_, i) => i).filter((i) => saved.owned?.includes?.(i)))
  const state = {
    items,
    owned,
    active: owned.has(saved.active) ? saved.active : -1,
    select(i) {
      state.active = i
      if (i >= 0) owned.add(i)
      if (material) material.map = items[i]?.map || original.map
      try {
        localStorage.setItem('yerevan.vernissage.' + kind, JSON.stringify({ owned: [...owned], active: i }))
      } catch {}
    },
  }
  return state
}
export function furnishing(kind, original) {
  const material = original.clone()
  const state = record(kind, material, original)
  material.map = state.items[state.active]?.map || original.map
  pieces[kind] = state
  return material
}
export function craftMenu(menu, kind, cash, charge, close, visit, underground = false) {
  const park = kind === 'saryan',
    offset = park ? goods('art').length : 0
  const key = park ? 'art' : kind
  const state = (pieces[key] ??= record(key, null)),
    items = goods(kind),
    rug = kind === 'rugs'
  function browse() {
    menu.innerHTML = `<article class="bookinist craft">
    <small>${park ? 'ՍԱՐՅԱՆԻ ԱՅԳԻ' : 'ՎԵՐՆԻՍԱԺ'} &nbsp; / &nbsp; ֏ ${cash.toLocaleString('en-US')}</small>
    <h1>${park ? 'Saryan Park' : rug ? 'Woven in colour' : 'Painters’ row'}</h1>
    <p>${rug ? 'Pick a rug for your living room.' : 'Choose a print for the wall by your dining table.'} Delivery to Adonts is included.</p>
    <div class="rack"></div>
    <div class="actions"><button id="closeCafe">Back to the ${underground ? 'gallery' : 'market'}</button>
    ${state.owned.size ? '<button id="seeHome" class="primary">See it at home</button>' : ''}</div>
    </article>`
    for (const [j, q] of items.entries()) {
      const i = j + offset
      const b = document.createElement('button')
      b.className = 'postcard'
      b.dataset.craft = i
      const free = state.owned.has(i)
      b.disabled = i === state.active || (!free && q.price > cash)
      b.innerHTML = `<img alt=""><b>${q.name}</b><span>${i === state.active ? 'At home now' : free ? 'Display at home' : (b.disabled ? 'Need ' : 'Buy for ') + '֏ ' + q.price.toLocaleString('en-US')}</span>`
      b.querySelector('img').src = q.map.image.toDataURL('image/jpeg', 0.89)
      b.onclick = () => {
        if (!free) {
          charge(q.price)
          cash -= q.price
        }
        state.select(i)
        browse()
      }
      menu.querySelector('.rack').append(b)
    }
    if (state.active !== -1) {
      const b = document.createElement('button')
      b.textContent = 'Restore original ' + (rug ? 'rug' : 'print')
      b.onclick = () => {
        state.select(-1)
        browse()
      }
      menu.querySelector('.actions').prepend(b)
    }
    menu.querySelector('#closeCafe').onclick = close
    const home = menu.querySelector('#seeHome')
    if (home)
      home.onclick = () => {
        close()
        visit()
      }
  }
  browse()
}
