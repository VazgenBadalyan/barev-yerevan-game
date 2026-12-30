// The equipment that all stations of the metro share. A hall makes one set of parts and
// puts them into its own heaps:
//
//   const parts = metroParts({ paint, plan, group, stop })
//   const k = heap()
//   const stairs = parts.escalator(k, { x: 0, z: 40, y: 0, yaw: PI, rise: 15 })
//   parts.gates(k, { x: 0, z: 90, y: 15, yaw: 0, count: 6 })
//   k.done(group, { ambient: … })
//   …in the hall's update(dt, t, you, tables):  parts.update(dt, t, you, tables)
//
// RULES
// - Metres. x, z, y are places in the frame of the HALL. Call parts outside of k.into().
// - yaw is the city's compass, as for people: 0 looks towards −z, PI / 2 towards +x, PI
//   towards +z, −PI / 2 towards −x. It says where the FRONT of a thing looks (a sign on the
//   wall at +x that is read from the platform: yaw −PI / 2). For escalators and stairs it is
//   the way UP, for gates the way IN.
// - Solid things add their walls and floors to the plan by themselves.
// - Lamps that belong to a part (tubes of the escalator, vending machine) are added to the heap.
// - Colours are hex numbers and multiply the material. All parts of one heap share these
//   materials (parts.materials), so a heap full of parts costs at most 7 draw calls:
//   metal, gloss (painted or plastic), wood (light grain, tint it), stone (polished, fine
//   speckle), rough (concrete, rubber), matt (plaster), glass; and one or two sheets with
//   all signs and posters. Escalator: 2 more (steps, handrails). Moving bars of all gates
//   and all clock digits: 1 each. Use the same materials for your own small things.
//
// THE PARTS (defaults in brackets)
// escalator(k, { x, z, y, yaw, rise [18], lanes [['down','up','up']], speed [1.6],
//     look ['old' | 'new'], wood [false], panel, deck, trim, floorColour: colours, lamps ['domes' |
//     'tubes' | 'candles' | 'lines' | a list of them | null], lampEvery [4.6], lampPower,
//     lampColour, vault [{ r, axis, colour, material, size, from, to, band: red strip or
//     null, ribs: metres between two, ribColour }] or false, posters [0: metres between two],
//     flags [null | { colour }], screen [false] })
//     old: red-brown panels (Barekamutyun, Yeritasardakan), wood: true for orange wood
//     (Marshal Baghramyan). new: black glossy sides, steel between the lanes, black steps
//     (Republic Square, Zoravar Andranik, Sasuntsi Davit, Gortsaranayin).
//     x, z, y: the foot, in the middle of all lanes. lanes from left to right for somebody
//     who looks up: 'up', 'down' or 'still'. → { run, width, radius, bottom, top: { x, z, y,
//     yaw }, at(across, forward), height(forward) }. escalatorSize({ rise, lanes }) tells
//     run and width before you build. Floors at both ends are included for run metres, your
//     own floors begin there. Moves by parts.update. Give it a heap of its own.
// stairs(k, { x, z, y, yaw, w, rise, step, deep, material, colour, nose, rails ['sides' |
//     'middle' | 'all' | null], landing })  → { run, top }
// gates(k, { x, z, y, yaw, count [5], kind ['new' | 'tripod' | 'white' | 'plain'], pitch,
//     ways [['in', 'in', 'out'…]], fill: [left, right] metres of barrier beside them })
//     → { width, passes }. x, z: the middle of the row; count: passages. They open when you
//     come. new = what stands there since 2024: glass wings, blue and red rings, readers.
//     parts.heard = (what, place) => … tells you when one opens.
// booth(k, { x, z, y, yaw, kind ['slats' | 'red' | 'grey'] }) → { seat } for crowd.add
// barrier(k, { from: [x, z], to: [x, z], y, panel [null | 'red' | 'blue' | colour], colour, h })
// bench(k, { x, z, y, yaw, kind ['wood' | 'stone' | 'iron' | 'red' | 'double'], w }) → { seats }
// ticketWindow(k, { x, z, y, yaw, w, h, note }): closed and dark, as they are since January 2026
// vending(k, { x, z, y, yaw, kind ['red' | 'orange' | 'dark'] }): orange sells tickets and
//     stands in pairs, the others have snacks
// bin(k, { x, z, y, kind ['steel' | 'wood' | 'dark'] }), camera(k, { x, y, z, yaw })
// cabinet(k, { x, y, z, yaw, w, h, kind ['white' | 'fire'] }): a small door in a wall
// board(k, { x, y, z, yaw, w, h, draw(g, W, H), key, glow }): your own flat picture; W and H
//     are w and h × 100. Same key = same picture. x, z: the surface of the wall.
// hanging(k, { x, y, z, yaw, w, h, lines | draw, back, glow, hang }): glowing box on rods.
//     lines: [[text, share of the height, colour, weight]…] or 'exit' | 'last'
// directions(k, { x, y, z, yaw, w [2.2], h [1.1], hang }): the white sheet ԴԵՊԻ ԿԱՅԱՐԱՆՆԵՐ
//     with the stations of both ways and arrows, for the middle of the hall (yaw 0 or PI)
// strip(k, { x, y, z, yaw, w, dir }): the stations in a row with an arrow, on the track wall
// plate(k, { x, y, z, yaw, kind ['noEntry' | 'exit' | 'noSmoking' | 'noPhotos' | 'rules' |
//     'logo'], glow, both })
// poster(k, { x, y, z, yaw, w, h, kind: name or number, frame: colour or null, glow })
// clock(k, { x, y, z, yaw, dir: 1 or −1 the track it counts for, h, colour, second, hang })
// letters(k, { text, x, y, z, yaw, h, deep, look, colour, w, align }): raised metal letters,
//     x, z: the wall, y: their foot. look: a name from looks in metroLetters.js. → { w }
// track(k, { x, z0, z1, third, sleepers ['concrete' | 'wood'], bed ['concrete' | 'ballast'] })
// platformEdge(k, { x, side, z0, z1, wide [1.1], line ['yellow' | colour | null], lineAt,
//     stone, material, below }): your own floor starts `wide` metres behind the edge
//     Today every station has one solid yellow line: leave line, lineAt and lineWide out.
//     'red' is how it was until about 2023.
// tunnelMouth(k, { x, z, yaw, w | span: [x0, x1], top, bottom, material, wall, ring }): a
//     piece of end wall with a round hole. x, z: the middle of the track, the face of the wall
// post(k, { x, z, y, yaw }): the sign of the metro on its frame. For the streets:
//     metroPost() → a group of its own with ordinary materials. metroLogo(g, x, y, w) paints it.
//
// TRIANGLES on a computer: escalator 18 m high with 3 lanes 16,500 (new 14,900), stairs 3 m
// 2,100, five gates 3,800 (tripod 1,600, white 4,400), booth 1,200, barrier 4 m 400, bench
// 300 to 900 (iron 1,600, double 3,200), vending 600, bin 280, ticket window 220, camera 190,
// signs 14 to 84, poster 52, clock 12 and its digits, track 100 m 13,600 (ballast and wood
// 9,900), platform edge 100 m 2,700, tunnel mouth 340, post 490. Letters: about 300 each.
import * as T from 'three'
import { painted } from './outingKit.js'
import { phone } from './engine.js'
import { escalator, escalatorSize, stairs } from './metroEscalator.js'
import { letters } from './metroLetters.js'
import { signs, leaf, write, wordings } from './metroSigns.js'
import { track, platformEdge, tunnelMouth } from './metroTrack.js'
import { turnstiles } from './metroTurnstiles.js'
import { metroLogo } from './metroPosters.js'

export { escalatorSize, metroLogo, wordings, write }
const { PI, sin, cos, hypot, max, atan2, floor } = Math

function stuffs(paint) {
  const made = {}
  const speck = (light, spots, seed = 1) => (g, W, H) => {
    g.fillStyle = `rgb(${light},${light},${light})`
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < spots; i++) {
      const a = Math.sin(i * 12.9898 * seed) * 43758.5453, b = Math.sin(i * 78.233 * seed) * 12543.123, c = light + ((i * 53) % 90) - 52
      g.fillStyle = `rgba(${c},${c},${c},.5)`
      g.fillRect((a - floor(a)) * W, (b - floor(b)) * H, 1 + (i % 3), 1 + ((i >> 2) % 3))
    }
  }
  const make = {
    metal: () => paint.lit({ roughness: 0.34, metalness: 0.62, mirror: 1.1 }),
    gloss: () => paint.lit({ roughness: 0.36 }),
    wood: () => paint.lit({ roughness: 0.4, map: painted(256, 512, (g, W, H) => {
      g.fillStyle = '#f0ece6'
      g.fillRect(0, 0, W, H)
      for (let i = 0; i < 150; i++) {
        const x = (i * 61.7) % W, d = 150 + ((i * 37) % 80)
        g.strokeStyle = `rgba(${d},${d * 0.93},${d * 0.84},.26)`
        g.lineWidth = 0.6 + (i % 4) * 0.7
        g.beginPath()
        for (let y = -10; y <= H + 10; y += 30) g.lineTo(x + Math.sin((y / H) * 2 * PI + i) * 2.4, y)
        g.stroke()
      }
    }) }),
    stone: () => paint.lit({ roughness: 0.4, map: painted(512, 512, speck(226, 16000)) }),
    rough: () => paint.lit({ roughness: 0.92, map: painted(256, 256, speck(222, 2600, 3)) }),
    matt: () => paint.lit({ roughness: 0.94 }),
    glass: () => paint.lit({ transparent: true, opacity: 0.22, roughness: 0.06, color: 0xdfeceb, depthWrite: false }),
  }
  for (const name of Object.keys(make)) Object.defineProperty(made, name, { enumerable: true, get: () => (made['_' + name] ??= make[name]()) })
  return made
}

export function metroParts({ paint, plan, group, stop }) {
  const kit = { paint, plan, phone, stop, materials: stuffs(paint) }, m = kit.materials, moves = []
  kit.signs = signs(kit)
  const { board, hanging, directions, strip, plate, poster, clock } = kit.signs
  // From a part's own frame (across, forward is −z) into the hall, for the plan.
  const spot = (x, z, yaw, i, j) => [x + i * cos(yaw) - j * sin(yaw), z + i * sin(yaw) + j * cos(yaw)]
  const block = (x, z, yaw, i, j, w, d, more) => plan.wall(...spot(x, z, yaw, i, j), w, d, { turn: -yaw, ...more })

  const { gates, update: moveGates } = turnstiles(kit, group, { spot, block, barrier, heard: (place) => parts.heard?.('gate', place) })
  // The moving bars are made when they are first asked for. Whoever opens the hall asks
  // early, so that the graphics card gets them together with everything else.
  group.userData.complete = () => moveGates(0, null)

  // -------------------------------------------------------------------- barriers
  // White tubes, sometimes with a coloured board between them.
  function barrier(k, { from, to, y = 0, h = 0.98, panel = null, colour = 0xe9e7df, solid = true, r = 0.027, mid = true } = {}) {
    const dx = to[0] - from[0], dz = to[1] - from[1], long = hypot(dx, dz), n = max(1, Math.round(long / 1.7)), tint = { red: 0xb52a22, blue: 0x1f3f94 }[panel] ?? panel
    // Its own frame: along x from 0 to long.
    k.into(from[0], y, from[1], atan2(-dz, dx))
    const bend = 0.12
    k.rod(m.gloss, bend, h, 0, long - bend, h, 0, r, { colour, caps: false })
    for (const [a, s] of [[0, 1], [long, -1]]) {
      k.rod(m.gloss, a, 0, 0, a, h - bend, 0, r, { colour })
      k.rod(m.gloss, a, h - bend, 0, a + s * bend * 0.3, h - bend * 0.3, 0, r, { colour, caps: false })
      k.rod(m.gloss, a + s * bend * 0.3, h - bend * 0.3, 0, a + s * bend, h, 0, r, { colour, caps: false })
    }
    for (let i = 1; i < n; i++) k.rod(m.gloss, (long * i) / n, 0, 0, (long * i) / n, h, 0, r, { colour })
    for (let i = 0; i <= n; i++) k.rod(m.gloss, (long * i) / n, 0, 0, (long * i) / n, 0.012, 0, 0.06, { colour })
    if (tint) k.box(m.gloss, long / 2, h * 0.6, 0, long - 0.08, 0.3, 0.018, { colour: tint, cut: 1.5 })
    else if (mid) k.rod(m.gloss, 0, h * 0.52, 0, long, h * 0.52, 0, r * 0.8, { colour, caps: false })
    k.out()
    if (solid) plan.wall((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, long, 0.1, { turn: atan2(-dz, dx), y, h, clear: true })
  }

  // -------------------------------------------------------------------- the booth
  function booth(k, { x = 0, z = 0, y = 0, yaw = 0, kind = 'slats', w = 1.25, d = 1.25, h = 2.25, red = 0xb3261f, white = 0xe8e6dc } = {}) {
    k.into(x, y, z, -yaw)
    const low = 0.98, grey = kind === 'grey'
    if (grey) red = white = 0x6e6f75
    k.box(m.rough, 0, 0.05, 0, w, 0.1, d, { colour: 0x23211f })
    if (kind === 'slats') {
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.box(m.gloss, 0, 0.16 + i * 0.093, s * (d / 2 - 0.02), w - 0.1, 0.066, 0.02, { colour: white })
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.box(m.gloss, s * (w / 2 - 0.02), 0.16 + i * 0.093, 0, 0.02, 0.066, d - 0.1, { colour: white })
    } else for (const [i, j, a, b] of [[0, -d / 2 + 0.02, w, 0.03], [0, d / 2 - 0.02, w, 0.03], [-w / 2 + 0.02, 0, 0.03, d], [w / 2 - 0.02, 0, 0.03, d]]) k.box(grey ? m.metal : m.gloss, i, 0.1 + low / 2, j, a, low - 0.1, b, { colour: grey ? 0x7f8086 : red })
    // Posts: two of them red, as in every station.
    for (const [i, j, c] of [[-1, -1, red], [1, 1, red], [-1, 1, white], [1, -1, white]]) k.box(m.gloss, i * (w / 2 - 0.02), h / 2 + 0.05, j * (d / 2 - 0.02), 0.07, h + 0.1, 0.07, { colour: c, cut: 3 })
    for (const s of [-1, 1]) {
      k.box(m.glass, 0, (low + h) / 2, s * (d / 2 - 0.02), w - 0.1, h - low - 0.1, 0.008)
      k.box(m.glass, s * (w / 2 - 0.02), (low + h) / 2, 0, 0.008, h - low - 0.1, d - 0.1)
    }
    k.box(m.gloss, 0, low + 0.02, -0.22, w - 0.1, 0.04, 0.5, { colour: 0xcac6ba })
    k.box(m.gloss, 0, h + 0.05, 0, w, 0.1, d, { colour: 0x2a2927 })
    k.box(m.gloss, 0, h - 0.01, 0, 0.5, 0.02, 0.1, { colour: 0xffffff, glow: 1.6 })
    k.lamp(0, h - 0.1, 0, { power: 0.25, reach: 4 })
    // What lies on the desk: a telephone, a small screen that shows the escalator, a cup.
    k.box(m.gloss, -0.36, low + 0.07, -0.3, 0.16, 0.05, 0.19, { colour: 0x8d2f28, soft: 0.01 })
    k.rod(m.gloss, -0.43, low + 0.115, -0.3, -0.29, low + 0.115, -0.3, 0.018, { colour: 0x6d221d, sides: 6 })
    k.box(m.gloss, 0.24, low + 0.2, -0.32, 0.34, 0.24, 0.03, { colour: 0x17181a, rx: 0.12 })
    k.box(m.gloss, 0.24, low + 0.2, -0.302, 0.31, 0.21, 0.004, { colour: 0x7f9fb4, glow: 0.7, rx: 0.12 })
    k.rod(m.gloss, 0, low + 0.04, -0.12, 0, low + 0.13, -0.12, 0.036, { colour: 0xe9e2d2, sides: 8, r1: 0.04 })
    k.out()
    plan.wall(x, z, w, d, { turn: -yaw, y, h, clear: true })
    const [sx, sz] = spot(x, z, yaw, 0, 0.22)
    return { seat: { x: sx, z: sz, y, yaw, pose: 'sit', seat: 0.5, solid: false } }
  }

  // -------------------------------------------------------------------- furniture
  function bench(k, { x = 0, z = 0, y = 0, yaw = 0, kind = 'wood', w = 1.8, colour } = {}) {
    k.into(x, y, z, -yaw)
    let deep = 0.5, high = 0.45
    if (kind === 'wood') {
      for (const s of [-1, 1]) k.box(m.rough, s * w * 0.32, 0.19, 0, 0.16, 0.38, 0.42, { colour: 0x9b968c, soft: 0.02, size: 1 })
      for (let i = 0; i < 4; i++) k.box(m.wood, 0, 0.42, -0.19 + i * 0.127, w, 0.055, 0.115, { colour: colour ?? 0xc79a5a, soft: 0.012, size: 0.8 })
    } else if (kind === 'stone') {
      for (const s of [-1, 1]) k.box(m.stone, s * w * 0.3, 0.18, 0, 0.3, 0.36, 0.4, { colour: colour ?? 0xb7aa95, soft: 0.04 })
      k.box(m.stone, 0, 0.4, 0, w, 0.1, deep, { colour: colour ?? 0xc9bda6, soft: 0.04 })
    } else if (kind === 'red') {
      for (const s of [-1, 1]) k.box(m.rough, s * w * 0.36, 0.2, 0, 0.14, 0.4, 0.38, { colour: 0x2b2a28, soft: 0.02 })
      for (let i = 0; i < 6; i++) k.box(m.gloss, 0, 0.43, -0.2 + i * 0.08, w, 0.03, 0.05, { colour: colour ?? 0xa3221d, soft: 0.008 })
    } else {
      // Cast iron with wooden slats, single or two of them back to back.
      const twin = kind === 'double' ? [0, PI] : [0]
      deep = kind === 'double' ? 1.2 : 0.6
      for (const ry of twin) {
        k.into(0, 0, kind === 'double' ? (ry ? 0.3 : -0.3) : 0, ry)
        for (let i = 0; i < 5; i++) k.box(m.wood, 0, 0.44, -0.24 + i * 0.1, w, 0.03, 0.075, { colour: colour ?? 0x5a2f1c, soft: 0.01, size: 0.8 })
        for (let i = 0; i < 4; i++) k.box(m.wood, 0, 0.56 + i * 0.11, 0.24 + i * 0.025, w, 0.085, 0.03, { colour: colour ?? 0x5a2f1c, soft: 0.01, size: 0.8 })
        for (const s of [-1, 1]) {
          const e = s * (w / 2 - 0.05), iron = { colour: 0x1b1a19 }
          k.rod(m.gloss, e, 0.02, -0.32, e, 0.42, -0.22, 0.02, iron).rod(m.gloss, e, 0.02, 0.3, e, 0.95, 0.33, 0.02, iron).rod(m.gloss, e, 0.42, -0.24, e, 0.42, 0.26, 0.018, iron)
          k.rod(m.gloss, e, 0.42, -0.22, e, 0.66, -0.28, 0.016, iron).rod(m.gloss, e, 0.66, -0.3, e, 0.7, 0.28, 0.02, iron)
          k.add(m.gloss, new T.TorusGeometry(0.07, 0.014, 5, 12), e, 0.56, -0.12, { ry: PI / 2, ...iron })
        }
        k.out()
      }
    }
    k.out()
    plan.wall(x, z, w, deep, { turn: -yaw, y, h: high, clear: true })
    const n = max(1, floor(w / 0.6)), back = kind === 'double' ? -0.3 : 0
    return { seats: Array.from({ length: n }, (_, i) => {
      const [sx, sz] = spot(x, z, yaw, (i - (n - 1) / 2) * (w / n), back - 0.05)
      return { x: sx, z: sz, y, yaw, pose: 'sit', seat: high, solid: false }
    }) }
  }
  function bin(k, { x = 0, z = 0, y = 0, kind = 'steel' } = {}) {
    if (kind === 'wood') for (let i = 0; i < 14; i++) k.box(m.wood, x + 0.2 * cos((i * PI) / 7), y + 0.34, z + 0.2 * sin((i * PI) / 7), 0.02, 0.62, 0.07, { ry: (-i * PI) / 7, colour: 0x8a4f2c, size: 0.7 })
    k.rod(kind === 'steel' ? m.metal : m.gloss, x, y + 0.02, z, x, y + 0.62, z, kind === 'wood' ? 0.17 : 0.17, { colour: kind === 'steel' ? 0x8b8a86 : 0x2a2927, sides: 14, caps: false })
    k.rod(m.gloss, x, y + 0.6, z, x, y + 0.61, z, 0.165, { colour: 0x0e0e0e, sides: 14 })
    k.add(m.metal, new T.TorusGeometry(0.17, 0.014, 6, 16).rotateX(PI / 2), x, y + 0.63, z, { colour: 0x77756f })
    plan.round(x, z, 0.2, { y, h: 0.64, clear: true })
  }
  function cabinet(k, { x = 0, y = 1.2, z = 0, yaw = 0, w = 0.6, h = 0.8, kind = 'white' } = {}) {
    const colour = kind === 'fire' ? 0xb5241c : 0xdedcd4
    k.into(x, y, z, -yaw)
    k.box(m.gloss, 0, 0, -0.03, w, h, 0.06, { colour, cut: 3 })
    k.box(m.gloss, 0, 0, -0.068, w - 0.07, h - 0.07, 0.016, { colour, cut: 3 })
    k.box(m.metal, w * 0.36, 0, -0.085, 0.025, 0.09, 0.02, { colour: 0x8b8a86 })
    k.out()
    if (kind === 'fire') board(k, { x, y: y + h * 0.18, z, yaw, w: w * 0.62, h: h * 0.2, off: 0.1, key: 'fire', dots: 200, draw: (g, W, H) => {
      g.fillStyle = '#f5f2ea'
      g.fillRect(-9, -9, W + 18, H + 18)
      write(g, W, H, [['ՀՐԱՏԱՊ', 0.6, '#b5241c', 800]])
    } })
  }
  function vending(k, { x = 0, z = 0, y = 0, yaw = 0, kind = 'red', w = 0.86, d = 0.78, h = 1.86 } = {}) {
    k.into(x, y, z, -yaw)
    if (kind === 'orange') {
      // Where tickets and cards are sold today: a leaning screen, a keypad on the side, a
      // slot for notes and a dark violet board on top.
      w = 0.48
      d = 0.46
      h = 1.9
      const c = 0xd05b15, dark = 0x1b1a22
      k.box(m.gloss, 0, 0.56, 0, w, 1.12, d, { colour: c, soft: 0.015 })
      k.box(m.gloss, 0, 1.32, 0.07, w, 0.44, d - 0.16, { colour: c, soft: 0.015, rx: 0.2 })
      k.box(m.gloss, 0, 1.34, -0.098, w * 0.76, 0.3, 0.02, { colour: 0xb84d10, rx: 0.2 })
      k.box(m.rough, 0, 0.02, 0, w - 0.05, 0.05, d - 0.05, { colour: 0x1a1918 })
      k.box(m.gloss, w / 2 + 0.03, 1.24, -0.08, 0.055, 0.17, 0.06, { colour: dark, soft: 0.01, rx: 0.2 })
      k.box(m.gloss, 0, 1.04, -d / 2 - 0.004, w * 0.66, 0.07, 0.012, { colour: 0x50427c })
      k.box(m.gloss, 0.12, 0.84, -d / 2 - 0.012, 0.075, 0.12, 0.03, { colour: dark })
      k.box(m.gloss, -0.1, 0.86, -d / 2 - 0.006, 0.09, 0.05, 0.014, { colour: 0x7a1f1a })
      k.box(m.gloss, 0, 0.62, -d / 2 - 0.02, 0.2, 0.03, 0.05, { colour: 0xb84d10 })
      k.box(m.gloss, 0, 0.6, -d / 2 - 0.003, w * 0.86, 0.72, 0.008, { colour: 0xc95612 })
      const screenOf = kit.signs.cellOf('machine', 0.33, 0.25, 420, (g, W, H) => {
        g.fillStyle = '#dfe6ef'
        g.fillRect(-9, -9, W + 18, H + 18)
        g.fillStyle = '#50427c'
        g.fillRect(0, 0, W, H * 0.17)
        write(g, W, H * 0.18, [['ՏՈՄՍ  ·  ՔԱՐՏ  ·  QR', 0.5, '#fff', 700]])
        ;['#e2583a', '#4f86c6', '#6da06a', '#d9a53c', '#8c6bb0', '#5f7d8c'].forEach((q, i) => {
          g.fillStyle = q
          g.beginPath()
          g.roundRect(W * (0.06 + (i % 3) * 0.31), H * (0.25 + floor(i / 3) * 0.36), W * 0.27, H * 0.3, 2)
          g.fill()
        })
      }), head = kit.signs.cellOf('machinehead', 0.48, 0.38, 330, (g, W, H) => {
        g.fillStyle = '#3f3468'
        g.fillRect(-9, -9, W + 18, H + 18)
        write(g, W, H, [['Ուղետոմսդ', 0.2, '#f08a4a', 800], ['գնիր այստեղ', 0.2, '#f08a4a', 800], ['Buy your ticket here', 0.09, '#fff']])
      })
      k.add(screenOf.m, leaf(screenOf), 0, 1.342, -0.111, { rx: 0.2, glow: 0.95 })
      k.box(m.gloss, 0, 1.72, 0.07, w, 0.38, 0.03, { colour: 0x3f3468, rx: 0.16 })
      k.add(head.m, leaf(head), 0, 1.722, 0.053, { rx: 0.16 })
      k.lamp(0, 1.3, -0.4, { power: 0.05, reach: 2 })
    } else {
      const c = kind === 'dark' ? 0x201f1f : 0xb3201b
      k.box(m.gloss, 0, h / 2 + 0.04, 0, w, h - 0.08, d, { colour: c, soft: 0.02 })
      k.box(m.rough, 0, 0.04, 0, w - 0.08, 0.08, d - 0.08, { colour: 0x1a1918 })
      k.box(m.gloss, -0.1, 1.14, -d / 2 - 0.004, w * 0.62, 1.2, 0.02, { colour: 0xf6e9d2, glow: 0.35 })
      // Shelves with snacks and bottles, only small coloured things.
      const tints = [0xc8432f, 0xe2b13c, 0x3f7f4c, 0x2d5b9c, 0xe9e4d8, 0x7a3f8c]
      for (let r = 0; r < 5; r++) {
        k.box(m.metal, -0.1, 0.62 + r * 0.23, -d / 2 - 0.02, w * 0.6, 0.012, 0.03, { colour: 0x8f8e8a })
        for (let i = 0; i < 6; i++) k.box(m.gloss, -0.1 + (i - 2.5) * 0.082, 0.71 + r * 0.23, -d / 2 - 0.022, 0.05, 0.12 + 0.03 * ((i + r) % 2), 0.02, { colour: tints[(i * 5 + r * 3) % 6], glow: 0.6 })
      }
      k.box(m.gloss, 0.3, 1.25, -d / 2 - 0.006, 0.17, 0.42, 0.02, { colour: 0x1b1b1d })
      k.box(m.gloss, 0.3, 1.38, -d / 2 - 0.02, 0.11, 0.06, 0.01, { colour: 0x7fe0a0, glow: 1.2 })
      k.box(m.gloss, -0.1, 0.32, -d / 2 - 0.004, w * 0.56, 0.2, 0.02, { colour: 0x151413 })
      k.lamp(-0.1, 1.2, -d / 2 - 0.35, { power: 0.14, reach: 3 })
    }
    k.out()
    plan.wall(x, z, w, d, { turn: -yaw, y, h })
  }
  // Nobody sells tickets here any more: a dark window with a note.
  function ticketWindow(k, { x = 0, z = 0, y = 0, yaw = 0, w = 1.5, h = 1.1, sill = 1.02, frame = 0xb9bab6, note = true } = {}) {
    k.into(x, y, z, -yaw)
    k.box(m.gloss, 0, sill + h / 2, 0.02, w, h, 0.02, { colour: 0x0f1113 })
    // A blind that is let down half way.
    for (let i = 0; i < 9; i++) k.box(m.gloss, 0, sill + h - 0.05 - i * 0.055, -0.008, w - 0.08, 0.045, 0.012, { colour: 0x4c4b47, rx: 0.5, cut: 9 })
    for (const s of [-1, 1]) k.box(m.metal, s * w / 2, sill + h / 2, -0.03, 0.05, h + 0.05, 0.1, { colour: frame, cut: 3 })
    for (const s of [0, 1]) k.box(m.metal, 0, sill + s * h, -0.03, w, 0.05, 0.1, { colour: frame, cut: 3 })
    k.box(m.metal, 0, sill + h / 2, -0.03, 0.04, h, 0.06, { colour: frame, cut: 3 })
    k.box(m.stone, 0, sill - 0.03, -0.14, w + 0.2, 0.05, 0.3, { colour: 0x8d8478 })
    k.out()
    if (note) board(k, { x: x + sin(yaw) * 0.05 + 0.28 * w * cos(yaw), y: y + sill + h * 0.36, z: z - cos(yaw) * 0.05 + 0.28 * w * sin(yaw), yaw, w: 0.42, h: 0.3, key: 'closed', dots: 360, draw: (g, W, H) => {
      g.fillStyle = '#f3f1ea'
      g.fillRect(-9, -9, W + 18, H + 18)
      write(g, W, H, [['ԴՐԱՄԱՐԿՂԸ ՓԱԿ Է', 0.15, '#b3261f', 800], ['Ticket office closed', 0.11, '#333'], ['Касса закрыта', 0.11, '#333'], ['Card · phone · QR', 0.1, '#777']])
    } })
  }
  function camera(k, { x, y, z, yaw = 0 }) {
    k.into(x, y, z, -yaw)
    k.rod(m.gloss, 0, 0, 0, 0, -0.06, -0.12, 0.016, { colour: 0xd8d8d4 })
    k.box(m.gloss, 0, -0.08, -0.2, 0.075, 0.07, 0.2, { colour: 0xe4e4e0, rx: -0.3, soft: 0.01 })
    k.rod(m.gloss, 0, -0.11, -0.296, 0, -0.114, -0.31, 0.024, { colour: 0x111111 })
    k.out()
  }
  // The arch of two posts with the sign between them.
  function post(k, { x = 0, z = 0, y = 0, yaw = 0, name = '', colour = 0x1b7a9e, h = 2.8 } = {}) {
    k.into(x, y, z, -yaw)
    for (const { geometry, at, metal } of postShapes(h)) k.add(metal ? m.metal : m.gloss, geometry, ...at, { colour: metal ? colour : 0xffffff })
    k.out()
    for (const back of [0, PI]) board(k, { x, y: y + h - 0.43, z, yaw: yaw + back, w: 0.7, h: 0.8, off: 0.03, key: 'post' + name, draw: (g, W, H) => postPicture(g, W, H, name) })
    for (const s of [-1, 1]) block(x, z, yaw, s * 0.37, 0, 0.1, 0.12, { y, h })
  }

  const parts = {
    kit, materials: m, gates, barrier, booth, bench, bin, cabinet, vending, ticketWindow, camera, post,
    board, hanging, directions, strip, plate, poster, clock,
    escalator(k, options) {
      const e = escalator(kit, k, options)
      moves.push(e)
      return e
    },
    stairs: (k, options) => stairs(kit, k, options),
    letters: (k, options) => letters(kit, k, options),
    track: (k, options) => track(kit, k, options),
    platformEdge: (k, options) => platformEdge(kit, k, options),
    tunnelMouth: (k, options) => tunnelMouth(kit, k, options),
    update(dt, t, you, tables) {
      for (const e of moves) e.update(dt, you)
      moveGates(dt, you)
      kit.signs.update(dt, group, tables)
    },
    // Set this to a function to hear about it: heard('gate', { x, z, y, way }).
    heard: null,
  }
  return parts
}

// ------------------------------------------------------------------ the sign in the street
// Two tubes that meet in an arch, 0.8 wide; the board fills the arch.
function postShapes(h) {
  const r = 0.37, list = []
  for (const s of [-1, 1]) list.push({ geometry: new T.CylinderGeometry(0.032, 0.032, h - r, 10), at: [s * r, (h - r) / 2, 0], metal: true })
  list.push({ geometry: new T.TorusGeometry(r, 0.032, 8, 24, PI), at: [0, h - r, 0], metal: true })
  list.push({ geometry: new T.BoxGeometry(2 * r, 0.03, 0.05), at: [0, h - 0.84, 0], metal: true })
  list.push({ geometry: new T.BoxGeometry(2 * r + 0.1, 0.03, 0.14), at: [0, 0.015, 0], metal: true })
  return list
}
export function postPicture(g, W, H, name = '') {
  g.clearRect(-9, -9, W + 18, H + 18)
  g.fillStyle = '#e9ebea'
  g.beginPath()
  g.moveTo(0, H)
  g.lineTo(0, W / 2)
  g.arc(W / 2, W / 2, W / 2, PI, 0)
  g.lineTo(W, H)
  g.fill()
  metroLogo(g, W / 2, H * 0.39, W * 0.82)
  g.fillStyle = '#1c1464'
  g.fillRect(-9, H * 0.74, W + 18, H * 0.3)
  g.fillStyle = '#fff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `800 ${H * 0.18}px "Inter",sans-serif`
  g.fillText('METRO', W / 2, H * (name ? 0.835 : 0.875), W * 0.86)
  if (name) {
    g.font = `600 ${H * 0.07}px "Inter",sans-serif`
    g.fillText(name.toUpperCase(), W / 2, H * 0.95, W * 0.9)
  }
}
// For the city: a group with ordinary materials, two draw calls. Looks towards −z and +z.
export function metroPost({ h = 2.8, name = '', colour = 0x1b7a9e } = {}) {
  const group = new T.Group(), steel = new T.MeshStandardMaterial({ color: colour, roughness: 0.5, metalness: 0.4 })
  const map = painted(448, 512, (g, W, H) => (g.scale(W / 70, H / 80), postPicture(g, 70, 80, name)), { repeat: false })
  for (const { geometry, at } of postShapes(h)) {
    const o = new T.Mesh(geometry, steel)
    o.position.set(...at)
    o.castShadow = true
    group.add(o)
  }
  const face = new T.MeshStandardMaterial({ map, roughness: 0.5, alphaTest: 0.5 })
  for (const s of [-1, 1]) {
    const o = new T.Mesh(new T.PlaneGeometry(0.7, 0.8), face)
    o.position.set(0, h - 0.43, s * 0.02)
    o.rotation.y = s > 0 ? 0 : PI
    group.add(o)
  }
  return group
}
