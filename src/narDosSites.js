import { PI, mat, cyl, orb, label } from './engine.js'
import { showroomFront } from './showroomFronts.js'
import { narShops, chapel, stairs, path, tyreRacks } from './narDosPlan.js'
const iron = 0x37393b,
  pearl = 0xeedcbf,
  copper = 0xa47352,
  bronze = 0x704434,
  black = 0x191c21,
  zinc = 0x8b8a88,
  pair = [-1, 1]
function graphic(e, str, x, y, z, w, h, bg = '#153957', color = '#ffeed4') {
  e.sign(label(str, bg, color, w / h), x, y, z, w, h)
}
function at(f) {
  const { x, z } = chapel.local(f.origin.x, f.origin.z)
  return [x, z, f.angle - chapel.angle]
}
function stair(e, flight) {
  const { width, count, rise, run, depth } = flight
  for (let i = 0; i < count; i++) {
    const d = depth - i * run
    e.box(0x928f88, 0, (i + 0.473) * rise, d / 2, width, rise, d)
    e.box(0xb7b1a7, 0, (i + 1) * rise - 0.019, d / 2, width + 0.02, 0.038, d + 0.032)
  }
}
function doorway(e, arch, x, wide) {
  const r = wide ? 0.908 : 0.724,
    base = 0.927,
    top = 3.59
  arch(e, x, base, top, r, 0.118, 0xae7450, 0x704734)
  for (let i = -3; i <= 3; i++) {
    const a = (i * PI) / 8
    e.box(
      0x976043,
      x + r * 0.49 * Math.sin(a),
      top + r * 0.49 * Math.cos(a),
      0.188,
      0.044,
      r * 0.99,
      0.034,
      -a,
    )
  }
  for (const s of pair) {
    const u = x + r * 0.49 * s
    e.box(0x97644a, u, (top + base) / 2, 0.181, r * 0.951, top - base, 0.136)
    for (let k = 0; k < 4; k++) {
      const y = base + ((k + 0.5) * (top - base)) / 4
      e.box(0x563629, u, y, 0.245, r * 0.791, 0.515, 0.056)
      e.box(0x855340, u, y, 0.274, r * 0.694, 0.452, 0.022)
    }
    e.box(0xd8a86d, x + s * 0.084, 2.156, 0.313, 0.036, 0.352, 0.065)
  }
}
function church(f, outline, level, arch) {
  const palette = [0xc49571, 0xa97c5a, 0xc19271, 0x9e806b, 0xb08264, 0xb98460, 0x92725d, 0xc08f70, 0xa27858]
  // The stone blocks continue over the returns. Vary each course and
  // stagger the joints, leaving a smooth basalt plinth at both entrances.
  outline(7.88, 0x8f644a, (e, w) => {
    e.panel(0, -0.3, 0.982, 0.012, w, 0x918c86, 1)
    for (let j = 0; j < 16; j++) {
      let l = -w / 2
      for (let i = 0; l < w / 2 - 0.01; i++) {
        const t = Math.floor((0.5 + 0.5 * Math.sin(i * 37.07 + j * 21.106 + i * j * 4.71 + w * 31)) * 46),
          dx = Math.min(w / 2 - l, 0.52 + 0.0087 * t)
        e.panel(
          l + dx / 2,
          0.985 + j * 0.419,
          1.398 + j * 0.419,
          0.032,
          dx - 0.007,
          palette[t % palette.length],
          1,
          0.91,
        )
        l += dx
      }
    }
    e.box(0x65504a, 0, 7.61, 0.082, w + 0.089, 0.089, 0.161)
    e.box(0xb08261, 0, 7.739, 0.132, w + 0.229, 0.16, 0.239)
    e.box(iron, 0, 7.857, 0.167, w + 0.336, 0.056, 0.351)
  })
  const side = f.shift(...at(stairs[1].f))
  stair(f, stairs[0])
  stair(side, stairs[1])
  doorway(f, arch, 0, true)
  doorway(side, arch, 0, false)
  const pane = (e, x, b, t, r) => {
    arch(e, x, b, t, r, 0.106, 0xb07f5c, 0x364149)
    e.box(0xbe8f62, x, b - 0.071, 0.156, 2 * r + 0.291, 0.143, 0.363)
    e.box(bronze, x, t - 0.066, 0.167, 2 * r, 0.083, 0.106)
    for (let j = -2; j <= 2; j++) e.box(iron, x + j * r * 0.335, (b + t) / 2, 0.194, 0.03, t - b, 0.044)
    for (let i = 0; i < 4; i++) e.box(0x523e31, x, b + ((t - b) * i) / 4, 0.202, r * 2, 0.053, 0.071)
  }
  for (let s of pair) {
    pane(f, s * 2.56, 4.718, 5.873, 0.414)
    pane(side, s * 2.891, 2.268, 5.14, 0.775)
    pane(side, s * 5.663, 2.268, 5.14, 0.775)
    const flank = f.shift(s * 5.275, -7.49, (-s * PI) / 2)
    if (s === -1) for (let i = -2; i <= 2; i++) pane(flank, i * 2.81, 2.27, 5.14, 0.75)
    const end = s === 1 ? f : f.shift(0, -14.984, PI)
    end.quad(
      [
        [-5.28, 7.866, 0.021],
        [5.28, 7.866, 0.021],
        [0, 10.48, 0.021],
        [0, 10.48, 0.021],
      ],
      1,
      0xa87656,
    )
    pane(end, 0, 8.126, 9.087, 0.389)
  }
  for (let s of pair) {
    f.box(0x61504c, s * 2.742, 9.157, -7.493, 6.151, 0.176, 15.53, -s * 0.455)
    for (let z of [0.293, -15.268]) f.box(0x3e3534, s * 2.742, 9.11, z, 6.199, 0.226, 0.121, -s * 0.455)
    for (let j = 0; j <= 26; j++)
      f.box(0x77615a, s * 2.742, 9.257, -15.136 + j * 0.59, 6.079, 0.046, 0.063, -s * 0.455)
  }
  f.box(0x4d4644, 0, 10.539, -7.494, 0.283, 0.178, 15.645)
  f.box(0xcdc0a9, 1.797, 3.562, 0.114, 1.101, 0.642, 0.166)
  graphic(f, 'ԱԴՎԵՆՏԻՍՏՆԵՐԻ', 1.797, 3.647, 0.202, 1.028, 0.18, '#cfc7b7', '#453d35')
  graphic(f, 'ԵԿԵՂԵՑԻ', 1.797, 3.44, 0.202, 0.874, 0.172, '#cfc7b7', '#453d35')
  // Passthrough behind the shops with a direction blade at the street.
  const blade = f.shift(...at(narShops.find((q) => q.no === '98').f))
  graphic(blade, '←   ՆԱՐ-ԴՈՍ  108', -3.687, 2.478, 0.284, 2.339, 0.43)
  const knots = path.map((p) => chapel.local(p.x, p.z))
  for (let i = 1; i < knots.length; i++) {
    const a = knots[i - 1],
      b = knots[i],
      dx = b.x - a.x,
      dz = b.z - a.z
    const run = f.shift((b.x + a.x) / 2, (b.z + a.z) / 2, Math.atan2(dz, dx))
    run.box(0xa89e90, 0, 0.036, 0, Math.hypot(dx, dz) + 0.13, 0.035, i <= 2 ? 1.427 : 2.21)
  }
}
function shopWindows(e, w, h) {
  let n = Math.floor(w / 3.386)
  for (let j = 0; j < n; j++) {
    let x = w * ((j + 0.5) / n - 0.5)
    for (let y = 4.203; y < h - 1.63; y += 3.26) {
      e.window(x, y, y + 1.824, 1.71, 0.074, j + y)
      e.box(pearl, x, y - 0.102, 0.171, 2.156, 0.133, 0.297)
      e.box(0xcac1ac, x, y + 0.912, 0.166, 0.064, 1.826, 0.063)
    }
  }
}
function hotel(f, outline) {
  outline(10.6, 0xdeb694, (e, w) => {
    shopWindows(e, w, 10.6)
    e.box(0xc99773, 0, 10.338, 0.11, w, 0.249, 0.322)
  })
  f.panel(0, -0.38, 3.544, 0.063, 8.029, 0x483834, 1)
  for (let x of [-2.567, 0, 2.567]) {
    f.panel(x, x ? 0.581 : 0.096, 2.842, 0.124, 2.103, 0x928578, 8)
    f.box(bronze, x, 1.423, 0.196, 0.073, 2.86, 0.071)
    for (let s of pair) f.box(0xb88e5c, x + 1.035 * s, 1.428, 0.19, 0.086, 2.859, 0.056)
  }
  for (let x of [-2.02, 2.02])
    for (let y of [3.716, 6.996]) {
      f.box(0x847269, x, y, 0.456, 2.537, 0.164, 1.027)
      f.box(black, x, y + 1.028, 0.948, 2.536, 0.059, 0.078)
      for (let j = -7; j <= 7; j++) f.box(iron, x + j * 0.17, y + 0.545, 0.943, 0.031, 0.922, 0.033)
      for (let s of pair) f.box(iron, x + s * 1.246, y + 1.024, 0.454, 0.084, 0.087, 0.981)
    }
  f.box(black, 0, 2.965, 0.682, 3.574, 0.318, 1.512)
  graphic(f, 'SOFIA  HOTEL', 0, 2.991, 1.447, 3.299, 0.372, '#181312', '#f8b26a')
  for (let side of pair) {
    f.box(bronze, side * 3.686, 0.352, 0.47, 0.537, 0.752, 0.548)
    for (let i = 0; i <= 4; i++)
      orb(0x496534, side * 3.686, 0.859 + i * 0.293, 0.47, 0.671 - i * 0.078, 0.548, 0.651 - i * 0.075)
  }
  graphic(f, '34/16', 1.271, 1.978, 0.253, 0.434, 0.223)
}

function rubberRack(f, q) {
  const a = tyreRacks.find((t) => t.id === q.id)
  if (!a) return
  const { x, z } = a
  for (let s of pair) f.box(black, x + s * 1.163, 0.821, z, 0.063, 1.639, 0.712)
  for (let y of [0.113, 0.887, 1.677]) f.box(0xe46b25, x, y, z, 2.391, 0.071, 0.746)
  for (let j = -4; j <= 4; j++)
    for (let i = 0; i < 2; i++) {
      const u = x + j * 0.249,
        y = 0.501 + i * 0.792
      cyl(0x1e1f20, u, y, z, 0.348, 0.231, 0, 0, PI * 0.5)
      for (let k of pair) cyl(0x2d2d2f, u + k * 0.068, y, z, 0.36, 0.088, 0, 0, PI * 0.5)
      if ((j + i) % 3 === 0) f.box(0xe9e0c1, u, y + 0.014, z + 0.364, 0.13, 0.149, 0.011)
      if (Math.abs(j) === 4) cyl(0x080809, u + Math.sign(j) * 0.117, y, z, 0.2, 0.012, 0, 0, PI * 0.5)
    }
}
function lightShop(f, x) {
  f.box(0xeac494, x, 2.759, 0.166, 0.028, 0.844, 0.028)
  for (let s of pair) {
    f.box(0xc99959, x + s * 0.35, 2.178, 0.167, 0.767, 0.035, 0.039, -s * 0.381)
    for (let k = 1; k <= 3; k++) {
      const u = x + s * k * 0.211,
        y = 2.33 - 0.083 * k
      f.box(0xdcb572, u, y - 0.161, 0.166, 0.024, 0.341, 0.023)
      orb(mat.bulb, u, y - 0.368, 0.182, 0.134, 0.192, 0.093)
    }
  }
  orb(mat.bulb, x, 1.676, 0.177, 0.214, 0.282, 0.137)
}
function showroom(f, x, w, id, j) {
  const colours = [0x897665, 0xd9cbba, 0xa8998b, 0xd4af85, 0xe7ded0, 0x474440, 0x807874, 0xc7c2b7]
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 3; k++) {
      const u = x + (i - 1.5) * w * 0.217
      const tone = colours[(id + 3 * j + i + 2 * k) % colours.length]
      f.panel(u, 0.45 + k * 0.827, 1.257 + k * 0.827, 0.151, w * 0.21, tone, (id + i) % 2)
    }
}
const details = {
  39: ['URARTU', '#432719', '#ebd2a9', 0xc3a180],
  51: ['AutoMax', '#242428', '#f67e2c', 0xb79577],
  42: ['ԴՈՄՈՒՍ', '#193573', '#ffdd44', 0xc08969],
  69: ['TYRE PLUS', '#194832', '#fff0dd', 0xa8836a],
  60: ['IDEAL SYSTEM', '#246493', '#ffebbd', 0xc8ab83],
  '71Ա': ['KERAMARKET', '#a5372b', '#fcf2dc', 0xceac86],
  66: ['CERAMIC CITY', '#473127', '#fff1cf', 0xaf8867],
  68: ['LIA CERAMICS', '#664739', '#ffe5c3', 0xe4c69a],
  70: ['MARIA LUCE', '#201c17', '#ffd48b', 0xafa69a],
  90: ['ԱՎՏՈԱՊԱԿԻՆԵՐ', '#183958', '#e9f5fb', 0xc5a991],
  98: ['TOYO TIRES', '#f4eee5', '#114897', 0xb5836a],
  119: ['SKS   ԴՌՆԵՐ', '#373839', '#e8d2ad', 0xc1a984],
  118: ['ԱՎՏՈՇԵՄ', '#8e2124', '#fff7df', 0xb79c87],
  122: ['AutoMax', '#222124', '#f77b28', 0xb19979],
}
function tradeFront(f, outline, arch, q) {
  if (showroomFront(f, outline, q, graphic)) return
  const { id, no, w, h, type } = q,
    [title, bg, fg, tint] = details[no]
  const tyre = type === 'auto' || type === 'tyres',
    tile = type === 'tiles',
    isDomus = type === 'domus'
  outline(h, tint, (e, l) => {
    if (Math.abs(e.dir) < 0.011) return
    if (l > 2.3) {
      e.panel(0, -0.31, 0.582, 0.016, l, 0x81756a, 1)
      e.box(0x655852, 0, h - 0.222, 0.083, l, 0.16, 0.216)
      if (l > 5.3 && l < 32) shopWindows(e, l, h)
      if (l > 6.79 && type === 'entry')
        for (let u of [-l * 0.231, l * 0.231]) e.window(u, 0.894, 2.755, 2.12, 0.058, u)
    }
  })
  const count = Math.max(3, Math.round((w - 0.45) / (tyre ? 3.364 : 2.767))),
    span = w - 0.461,
    step = span / count
  const door = type === 'entry' ? 1 : Math.floor(count / 2),
    cap = h < 5 ? 2.982 : 3.172
  if (h > 6) shopWindows(f, w, h)
  f.box(iron, 0, h - 0.122, 0.108, w + 0.045, 0.207, 0.366)
  f.box(isDomus ? 0x714a37 : 0x423d3b, 0, cap + 0.473, 0.106, w - 0.083, 0.872, 0.281)
  f.panel(0, -0.19, cap + 0.077, 0.034, w - 0.282, tyre ? 0x252932 : 0x635045, 21)
  for (let j = 0; j < count; j++) {
    const x = span * ((j + 0.5) / count - 0.5),
      width = step - 0.164
    const entry = j === door
    if (isDomus) {
      arch(f, x, 0.16, 2.301, 1.037, 0.086, 0xb07657, 0x3f4b59)
      f.panel(x, 0.241, 2.24, 0.124, 2.031, 0x93abb8, 6 + (j % 6))
    } else {
      f.panel(x, 0.11, cap - 0.193, 0.082, width, entry ? 0x71818a : 0x536370, 6 + ((id + j) % 6))
      if (!entry) {
        if (tile) showroom(f, x, width, id, j)
        if (type === 'lights') lightShop(f, x)
        if (type === 'doors') {
          for (let k = -1; k < 2; k++) {
            const d = x + k * width * 0.301
            f.box([bronze, copper, 0x6c5041][k + 1], d, 1.399, 0.158, width * 0.273, 2.39, 0.079)
            for (let i of pair) f.box(0x594330, d, 1.389 + i * 0.597, 0.203, width * 0.208, 0.89, 0.036)
          }
        }
        if (tyre && j === 0) {
          f.panel(x, 0.191, cap - 0.182, 0.123, width - 0.032, 0x73797c, 21)
          for (let k = 0; k < 19; k++)
            f.box(iron, x, 0.225 + (k * (cap - 0.378)) / 19, 0.156, width - 0.08, 0.031, 0.035)
          f.box(black, x, 1.759, 0.197, width * 0.712, 0.499, 0.092)
          for (let i = -1; i < 2; i++)
            f.panel(x + i * width * 0.217, 1.611, 1.91, 0.248, width * 0.196, 0x9aa4a8, 9)
        }
        if (type === 'glass')
          for (let k = 0; k < 4; k++) {
            f.box(iron, x, 0.489 + 0.243 * k, 0.166, width * 0.824, 0.256, 0.07)
            f.panel(x, 0.409 + 0.243 * k, 0.576 + 0.243 * k, 0.221, width * 0.781, 0x8ba2ac, 8)
          }
      }
    }
    if (entry) {
      f.box(iron, x, 1.581, 0.18, 0.086, 3.079, 0.124)
      f.box(iron, x, 2.47, 0.21, step - 0.124, 0.103, 0.073)
      for (let s of pair) f.box(pearl, x + s * 0.106, 1.248, 0.264, 0.037, 0.462, 0.04)
    } else f.box(0x817365, x, 0.146, 0.107, step - 0.069, 0.289, 0.186)
    f.box(isDomus ? tint : iron, x - step / 2, cap / 2, 0.165, 0.14, cap, 0.165)
  }
  const orange = [51, 122].includes(+no)
  if (orange) {
    for (let s of pair) {
      f.box(0xd65a1f, s * w * 0.35, cap + 0.481, 0.255, w * 0.282, 0.821, 0.034)
      graphic(
        f,
        s === -1 ? 'ՄԱՐՏԿՈՑՆԵՐ' : 'ԱՆՎԱԴՈՂԵՐ',
        s * w * 0.35,
        cap + 0.501,
        0.28,
        w * 0.247,
        0.357,
        '#db631d',
        '#fff4cc',
      )
    }
  }
  const l = Math.min(8.122, w * (orange ? 0.37 : 0.647))
  graphic(f, title, 0, cap + 0.485, 0.283, l, 0.803, bg, fg)
  graphic(f, no, w / 2 - 0.502, cap + 0.479, 0.29, 0.634, 0.334)
  if (w > 10.45 && !orange) graphic(f, 'ՆԱՐ-ԴՈՍ', -w / 2 + 0.902, cap + 0.462, 0.291, 1.42, 0.32)
  if (tyre) rubberRack(f, q)
  if (type === 'lights' || tile) {
    for (let k = 0; k < count; k++)
      f.box(mat.bulb, step * (k + 0.5 - count / 2), cap - 0.063, 0.173, step - 0.391, 0.066, 0.116)
  }
  if (no === '39' || no === '42' || no === '51' || no === '68') {
    const side = no === '42' || no === '68' ? 1 : -1,
      road = { 39: 'ԽՈՐԵՆԱՑԻ', 42: 'ՌՈՍՏՈՄ', 51: 'ՏՈԼՍՏՈՅ', 68: 'ԱՂՅՈՒՍԱԳՈՐԾՆԵՐԻ' }[no]
    const blade = f.shift(side * (w / 2 - 0.375), 0.565)
    blade.box(iron, 0, 5.235, 0, 0.071, 2.759, 0.084)
    blade.box(0x284981, -side * 0.906, 5.524, 0, 2.022, 0.65, 0.078)
    for (let s of pair) {
      const e = blade.shift(-side * 0.906, 0, s === 1 ? 0 : PI)
      graphic(e, road, 0, 5.645, 0.044, 1.977, 0.32, '#204080')
      graphic(e, 'ՆԱՐ-ԴՈՍ  ·  NAR-DOS', 0, 5.345, 0.044, 1.977, 0.254, '#204080')
    }
  }
}
export const narModels = narShops.map((q) => [
  q.id,
  q.f,
  q.type === 'church' ? church : q.type === 'hotel' ? hotel : (f, o, l, arch) => tradeFront(f, o, arch, q),
])
