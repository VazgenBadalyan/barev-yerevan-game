// The postures of the birds: how each kind stands, looks for food, preens, sleeps, flies and
// lands. They are written once for all bodies and then fitted to each of them, so that the
// beak really touches the ground and nobody stands in the air.
import { at, bones, numbers, posture } from './birdPose.js'
import { twoWings } from './animalRig.js'

const { sin, cos, max, min } = Math
const J = twoWings.at

// What differs from kind to kind. level = how much the nose goes down until the back is
// level; ahead = how far the neck stretches forward in flight; low = the back while feeding;
// tail = how much higher than it was made it holds the tail; fan = how open that is in flight.
const own = {
  pigeon: { level: 0.24, ahead: 0.52, low: 0.36 },
  crow: { level: 0.5, ahead: 0.52, low: 0.72 },
  rook: { level: 0.5, ahead: 0.52, low: 0.76 },
  blackbird: { level: 0.4, ahead: 0.45, low: 0.55, tail: 0.12 },
  sparrow: { level: 0.3, ahead: 0.3, low: 0.42 },
  dove: { level: 0.3, ahead: 1.05, low: 0.34 },
  magpie: { level: 0.3, ahead: 0.45, low: 0.5, tail: 0.2, fan: 0.5 },
  swift: { level: 0, ahead: 0, low: 0 },
}
export const traits = (kind) => own[kind] ?? own.pigeon

function plans(q) {
  const up = -q.level * 0.25
  return {
    stand: {},
    // Something moved: tall and thin.
    alert: { pitch: up - 0.06, neck: -0.2, reach: 0.22, head: 0.2, y: 0.05 },
    walk: { pitch: 0.04, neck: 0.03, reach: 0.04, head: -0.07 },
    run: { pitch: q.level * 0.5, neck: 0.12, reach: -0.05, head: -0.2, y: -0.06 },
    // Between two pecks, and the peck itself (fitted below).
    feed: { pitch: q.low * 0.8, neck: 0.75, head: 0.1, tail: 0.1 },
    peck: { pitch: q.low, neck: 1.1, head: 0.1, tail: 0.14 },
    drink: { pitch: q.low * 1.05, neck: 1.1, head: 0.05, tail: 0.14 },
    swallow: { pitch: up - 0.04, neck: -0.12, reach: 0.12, head: -0.55, y: 0.03 },
    // The beak goes through the feathers of the wing, or of the breast.
    preenWing: { pitch: -0.1, neck: -0.1, neckYaw: 1.35, head: 0.55, headYaw: 1.15, headRoll: 0.35, reach: -0.12, puff: 0.05 },
    preenBreast: { pitch: -0.16, neck: 0.35, head: 1.45, headYaw: 0.35, reach: -0.18, puff: 0.06 },
    // Asleep: fluffed up, the neck drawn in, on bent legs; or with the beak on the back.
    doze: { y: -0.14, pitch: -0.06, neck: 0.04, reach: -0.24, head: 0.02, puff: 0.12 },
    tuck: { y: -0.16, pitch: -0.06, neck: -0.12, neckYaw: 1.5, reach: -0.3, head: 0.25, headYaw: 1.4, puff: 0.15 },
    cold: { y: -0.05, neck: 0.02, reach: -0.18, head: 0, puff: 0.11 },
    // Legs bent before it jumps.
    crouch: { y: -0.22, pitch: q.level * 0.9, neck: 0.2, reach: -0.05, head: -0.35 },
    // In the air: the legs lie under the tail, the neck reaches forward.
    fly: { pitch: q.level, neck: q.ahead, reach: 0.02, head: -q.level - q.ahead + 0.1, limp: 1, hide: 1, open: 1, fan: q.fan ?? 0.1 },
    climb: { pitch: q.level - 0.24, neck: q.ahead * 0.8, head: -q.level - q.ahead * 0.8 + 0.3, limp: 1, hide: 0.75, open: 1, fan: 1.1, tail: -0.12 },
    brake: { pitch: q.level - 0.75, neck: q.ahead * 0.9, reach: 0.04, head: -q.level - q.ahead * 0.9 + 0.75, limp: 0.85, footZ: 0.32, footY: 0.02, tip: -0.35, open: 1, fan: 1.7, tail: -0.45 },
  }
}

const sets = new Map()
// All postures of one body as numbers. facts: { tip } where the beak ends, from the baker.
export function posturesOf(kind, s, facts) {
  if (sets.has(s)) return sets.get(s)
  const list = Object.fromEntries(Object.entries(plans(traits(kind))).map(([name, q]) => [name, posture(q)]))
  if (facts?.tip) {
    fit(s, list.peck, facts.tip, 0.002, 1.12)
    fit(s, list.drink, facts.tip, -0.006, 1.0)
    fit(s, list.feed, facts.tip, s.high * 0.24, 0.85)
  }
  const tail = traits(kind).tail
  if (tail) for (const name of ['stand', 'walk', 'run', 'feed', 'peck', 'alert']) list[name][at.tail] += tail
  sets.set(s, list)
  return list
}
// Where the tip of the beak is in this posture.
export function beakTip(s, p, tip) {
  bones(s, p)
  const q = s.turn[J.head], o = s.place[J.head], r = s.rest[J.head], x = tip[0] - r[0], y = tip[1] - r[1], z = tip[2] - r[2]
  return [o[0] + q[0] * x + q[1] * y + q[2] * z, o[1] + q[3] * x + q[4] * y + q[5] * z, o[2] + q[6] * x + q[7] * y + q[8] * z]
}
// Bends the neck until the tip of the beak is at this height. "down" = how steep the beak points.
function fit(s, p, tip, aim, down) {
  for (let round = 0; round < 4; round++) {
    let a = -0.3, b = 2.4
    for (let i = 0; i < 18; i++) {
      const n = (a + b) / 2
      p[at.neck] = n
      p[at.head] = min(1.1, max(-1.2, down - p[at.pitch] - n))
      if (beakTip(s, p, tip)[1] > aim) a = n
      else b = n
    }
    if (beakTip(s, p, tip)[1] < aim + 0.002) return
    // Too short a neck: lower the breast and bend the legs a little more.
    p[at.pitch] += 0.12
    p[at.y] -= 0.05
    p[at.reach] += 0.08
  }
}

// One wing beat; phase 0 = wings highest, up to PI they go down, then up again, a little
// bent. strong 1 = taking off, 0.5 = on its way.
export function beat(p, phase, strong, flex = 0.6, swing = 1) {
  const c = cos(phase), s = sin(phase), down = max(0, s), up = max(0, -s)
  const flap = 0.12 + strong * swing * (0.98 * c + 0.06), bend = 0.26 * down * strong - 0.5 * up * strong
  for (const i of sides) {
    p[i + 1] += flap
    p[i + 2] += 0.1 * c * strong
    p[i + 3] += 0.32 * down * strong - 0.25 * up * strong
    p[i + 4] += flex * up * (0.6 + 0.4 * strong)
    p[i + 5] += bend
  }
  p[at.y] -= 0.1 * c * strong
}
const sides = [at.openL, at.openR]
// Wings held out still. v = how much they point upwards.
export function glide(p, v = 0.12, flex = 0.14) {
  for (const i of sides) {
    p[i + 1] += v
    p[i + 4] += flex
    p[i + 5] += 0.06
  }
}
// For the stage: the name of a posture, numbers, or both: { of: 'fly', beat: 1.2, strong: 0.6 }.
export function pose(s, q, kind = 'pigeon', facts = null) {
  if (typeof q === 'string') q = { of: q }
  const { of = 'stand', beat: phase, strong = 0.6, flex, glide: v, ...rest } = q, p = new Float32Array(numbers)
  p.set(posturesOf(kind, s, facts)[of])
  const more = posture(rest)
  for (let i = 0; i < numbers; i++) p[i] += more[i]
  if (phase != null) beat(p, phase, strong, flex)
  if (v != null) glide(p, v)
  return p
}

// ------------------------------------------------------------------ the kinds as they live

// Metres, seconds, metres a second. Sizes, steps, distances and wing beats come from
// ideas/animals/birds.json (with their sources), the rest is fitted by eye.
const plain = {
  shade: [0.6, 0.26],
  usual: [4, 12],
  range: 14,
  // How often it does what (weights), pecks in a row, seconds for one, how often food
  // follows a few steps and steps follow food.
  feeds: 5, preens: 0.9, walks: 1.4, pecks: 5, peckTime: 0.3, finds: 0.75, on: 0.7,
  // On its feet: length of a step, speeds, how high a foot is lifted, nodding, rocking.
  step: 0.09, walk: 0.42, run: 1.05, lift: 0.016, nods: 1, rocks: 0.05,
  hops: false, hopTime: 0.16, leap: 0.02, steps: 1.2, flicks: 0,
  // Room for one bird, room it needs to a wall, how far it strolls.
  room: 0.42, fits: 0.13, strolls: [0.25, 1.1],
  // Flees from a walker at the first distance and steps aside at the second; how far it
  // keeps from people who pass; seconds it stays at least.
  leave: [1.1, 2.8], passers: 0.95, stays: 70, late: 0.45,
  // Sleeps in the open, or is gone from this darkness on.
  sleeps: false, until: 0.5,
  // Seconds with the beak in the water, 0 = nobody has seen it drink here.
  drinks: 0,
  // Flight: speed, how fast it gains and loses it, beats a second, bursts and pauses.
  speed: 10, speeds: 7, brakes: 5, brakeAt: 3.2, rise: 9, beats: 6.5, strong: 0.55, folds: 0.6, swing: 1, vee: 0.2, steers: 1.2,
  burst: [1.2, 4], pause: [0.4, 1.2], shuts: false,
  // The way: rounds over the place or straight to the next one, heights, room between them.
  rounds: 0.8, near: 6, laps: [0.8, 1.8], circle: [8, 14], high: [6, 12], low: [1.6, 3.5], climbs: 0.95, apart: 0.55,
  together: 7, train: 6,
}
export const kinds = {
  pigeon: { ...plain, body: 'pigeon', sleeps: true, drinks: 2 },
  // Walks slowly, stops, looks, turns something over. Keeps away from people.
  crow: {
    ...plain, body: 'crow', shade: [0.62, 0.22], usual: [1, 4], range: 18,
    feeds: 3.4, preens: 0.7, walks: 2.6, pecks: 3, peckTime: 0.42, finds: 0.6, on: 0.65,
    step: 0.13, walk: 0.45, run: 1.3, lift: 0.03, nods: 0.5, rocks: 0.06, steps: 2.2,
    room: 0.95, fits: 0.22, strolls: [0.5, 2.6], leave: [3.4, 6], passers: 1.7, stays: 90, late: 0.9,
    speed: 9.5, speeds: 4.5, brakes: 3.4, brakeAt: 4.5, rise: 8, beats: 3.6, strong: 0.55, folds: 0.55, vee: 0.12, burst: [2.5, 7], pause: [0.5, 1.8],
    rounds: 0.3, near: 5, laps: [0.5, 1.1], circle: [9, 15], high: [6, 11], low: [2.4, 5], climbs: 0.6, apart: 1.1, until: 0.7,
  },
  // The dusk of winter: crows and rooks turn over the roofs before they leave together.
  gather: { endless: true, usual: [20, 30], range: 70, high: [22, 42], apart: 2.4, together: 30, train: 120, speed: 9, strong: 0.45, burst: [1.5, 5], pause: [0.8, 3] },
}

// Colours by eye from photos taken in Yerevan, see birds.json. What the numbers mean stands
// at the top of animalFeathers.js. share = how often it is seen.
const pigeonBlue = { base: 0x8d97a6, dark: 0x2a3038, white: 0xd3d6da, patch: 0x2f2e30, patches: 1, saddle: 1, mask: 1, eye: 0xc8622c }
export const coats = {
  pigeon: {
    barred: { ...pigeonBlue, share: 30 },
    chequered: { ...pigeonBlue, base: 0x858f9e, stripes: 0.75, share: 22 },
    dark: { ...pigeonBlue, base: 0x474c56, dark: 0x202329, white: 0x6d727b, stripes: 0.5, share: 18 },
    pied: { ...pigeonBlue, whites: 0.46, share: 7 },
    red: { base: 0xa9a09b, dark: 0x74544a, white: 0xddd6cf, patch: 0x8a7a72, patches: 0.45, saddle: 0.8, mask: 0.9, eye: 0xc8622c, share: 5 },
    white: { base: 0xe6e3df, dark: 0xc9c4be, white: 0xefedea, patch: 0xc9a79c, patches: 0.12, saddle: 0.3, mask: 0.25, eye: 0x3a2018, share: 6 },
  },
}
coats.crow = { hooded: { base: 0x95979b, dark: 0x111217, white: 0xc6c8ca, patch: 0x17171a, patches: 1, eye: 0x20150f } }
coats.rook = { black: { base: 0x141419, dark: 0x111116, white: 0x2c2f4a, patch: 0x8b867f, patches: 1.5, eye: 0x1a120e } }
coats.blackbird = {
  male: { base: 0x17161a, dark: 0x1b191b, white: 0x1d1b1e, patch: 0xf0a020, patches: 1, eye: 0x140e0a },
  female: { base: 0x4d3d33, dark: 0x3a2e28, white: 0x7d6a57, patch: 0x6f5230, patches: 0, eye: 0x140e0a },
}
coats.sparrow = {
  male: { base: 0x9c978e, dark: 0x1c1a19, white: 0xc9c5bc, patch: 0x664739, saddle: 1, eye: 0xa57e63 },
  female: { base: 0xa1978a, dark: 0x352b24, white: 0xc3b396, patch: 0x75604a, saddle: 0, eye: 0xa57e63 },
}
coats.dove = { brown: { base: 0x8f7565, dark: 0x4a423f, white: 0xd8cdc0, patch: 0x8b95a6, eye: 0x2a1a14 } }
coats.magpie = { pied: { base: 0x111216, dark: 0x111216, white: 0xe7e8ea, patch: 0x141416, patches: 1, eye: 0x1d1410 } }
coats.swift = { sooty: { base: 0x2a2320, dark: 0x1f1a18, white: 0xa89c8e, patch: 0x1a1614, patches: 1, eye: 0x120d0a } }

kinds.rook = {
  ...kinds.crow, body: 'rook', usual: [4, 12], range: 22, season: 'winter', feeds: 5, pecks: 5, step: 0.12, rocks: 0.09, room: 0.8, leave: [5, 9],
  beats: 3.4, speed: 10, rounds: 0.75, laps: [0.8, 1.6], high: [8, 15], circle: [10, 17],
}
// Runs some quick steps, stops dead, listens, lifts its tail. Flees low under the next bush.
kinds.blackbird = {
  ...plain, body: 'blackbird', shade: [0.58, 0.2], usual: [1, 2], range: 9,
  feeds: 3, preens: 0.6, walks: 3.4, pecks: 3, peckTime: 0.34, finds: 0.45, on: 0.7,
  step: 0.07, walk: 0.85, run: 1.5, lift: 0.012, nods: 0, rocks: 0, flicks: 0.42, steps: 1.8,
  room: 1.4, fits: 0.12, strolls: [0.35, 1.4], leave: [3, 5], passers: 1.5, stays: 80,
  speed: 8.5, speeds: 11, brakes: 6, brakeAt: 2.2, rise: 3, beats: 9, strong: 0.6, vee: 0.05, burst: [0.5, 1.2], pause: [0.1, 0.25], shuts: true,
  rounds: 0, near: 2, low: [0.9, 1.8], climbs: 0.4, apart: 0.7, until: 0.55,
}
// Hops with both feet, a few together, up and gone all at once.
kinds.sparrow = {
  ...plain, body: 'sparrow', shade: [0.55, 0.24], usual: [4, 10], range: 9,
  feeds: 5, preens: 0.8, walks: 3, pecks: 4, peckTime: 0.2, finds: 0.7, on: 0.85,
  drinks: 0.5, hops: true, step: 0.08, walk: 0.6, run: 1.1, lift: 0.007, leap: 0.018, hopTime: 0.13, nods: 0, rocks: 0, flicks: 0.16, steps: 1.3,
  room: 0.24, fits: 0.08, strolls: [0.15, 0.8], leave: [1.7, 3], passers: 1.1, stays: 45, late: 0.22,
  speed: 7.5, speeds: 14, brakes: 9, brakeAt: 1.6, rise: 2.4, beats: 13, strong: 0.7, vee: 0.05, burst: [0.35, 0.9], pause: [0.12, 0.28], shuts: true,
  rounds: 0.12, near: 2.5, laps: [0.4, 0.7], circle: [4, 7], high: [2.4, 4.5], low: [1.2, 2.6], climbs: 0.7, apart: 0.34,
}
kinds.dove = {
  ...plain, body: 'dove', shade: [0.62, 0.24], usual: [1, 2], range: 10,
  drinks: 2, step: 0.05, walk: 0.32, run: 0.9, lift: 0.011, nods: 1, rocks: 0.02, peckTime: 0.26,
  room: 0.4, fits: 0.12, leave: [1.8, 3.6], passers: 1.1, stays: 80,
  speed: 9, speeds: 9, brakes: 6, brakeAt: 2.4, rise: 5, beats: 8, vee: 0.06, burst: [0.8, 2], pause: [0.3, 0.9],
  rounds: 0.15, near: 3, laps: [0.4, 0.8], circle: [6, 9], high: [5, 8], low: [2, 4.5], climbs: 0.9, apart: 0.8,
}
// Struts and hops, tail up; the shyest of all.
kinds.magpie = {
  ...plain, body: 'magpie', shade: [0.75, 0.2], usual: [1, 3], range: 16,
  feeds: 3.4, preens: 0.6, walks: 3, pecks: 3, peckTime: 0.34, finds: 0.55, on: 0.7,
  step: 0.11, walk: 0.55, run: 1.4, lift: 0.024, nods: 0.35, rocks: 0.03, flicks: 0.3, steps: 2.6,
  room: 1.1, fits: 0.2, strolls: [0.5, 2.2], leave: [6, 10], passers: 2.2, stays: 60, late: 0.8,
  speed: 8, speeds: 6, brakes: 4, brakeAt: 3.6, rise: 5, beats: 6, strong: 0.6, vee: 0.05, burst: [0.9, 2.2], pause: [0.25, 0.8],
  rounds: 0, near: 4, low: [2.2, 5], climbs: 0.55, apart: 1.2, until: 0.6,
}
// Tight groups that race over the roofs and between the houses, only in summer.
kinds.swift = {
  ...plain, body: 'swift', shade: [0, 0], usual: [8, 20], range: 55, endless: true, season: 'summer', until: 0.45,
  speed: 15, beats: 8.5, strong: 0.42, folds: 0.25, vee: -0.02, steers: 0.8, burst: [1, 2], pause: [1, 3],
  // Real ones often fly higher, but then nobody sees them; for the same reason a little bigger.
  high: [14, 24], scale: 1.25, apart: 0.9, together: 14, train: 7,
}
// The coat of one bird of a group. Kinds with a pair take turns, others draw a lot.
export function coatOf(kind, index = 0, random = Math.random) {
  const list = Object.values(coats[kind] ?? coats.pigeon), seed = Math.round(random() * 200) / 200
  let pick = list[index % list.length]
  if (list[0].share) {
    let left = random() * list.reduce((s, q) => s + q.share, 0)
    pick = list.find((q) => (left -= q.share) <= 0) ?? list[0]
  }
  const { share, ...look } = pick
  void share
  return { ...look, seed }
}
