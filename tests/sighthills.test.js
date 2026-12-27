import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { net, egg, shade } from '../src/sighthillsNet.js'
import { lay, Slabs } from '../src/sighthillsSlabs.js'
import { blade, height, motherArmenia, shield } from '../src/sighthillsStatue.js'
import { flank, landing, motherStone, plinth, stairs, tower } from '../src/sighthillsMotherPlan.js'
import { mother, square } from '../src/sighthillsMotherSquare.js'
import { floorY, graves, memorialStone, towns, wall } from '../src/sighthillsMemorialPlan.js'
import { monumentStone, pedestal, stele } from '../src/sighthillsMonumentPlan.js'
import { deckHeight, shaft } from '../src/monumentWalk.js'
import { hamalir, memoryWalls, westOpen } from '../src/westHill.js'
import { elevation } from '../src/elevation.js'
import { motherView } from '../src/sites.js'

const triangles = (g) => g.attributes.position.count / 3
const extent = (list, axis) => {
  let lo = Infinity,
    hi = -Infinity
  for (let i = axis; i < list.length; i += 3) {
    lo = Math.min(lo, list[i])
    hi = Math.max(hi, list[i])
  }
  return [lo, hi]
}
// How far the figure reaches between two heights, only what lies in front of z.
const between = (list, y0, y1, axis, z = -Infinity) => {
  const out = []
  for (let i = 0; i < list.length; i += 3) if (list[i + 1] >= y0 && list[i + 1] <= y1 && list[i + 2] > z) out.push(list[i + axis])
  return [Math.min(...out), Math.max(...out)]
}

test('a rounded shape becomes a closed skin that looks outwards', () => {
  const f = (x, y, z) => egg(x, y, z, 0, 0, 0, 1, 1.4, 0.8)
  const { pos, index } = net(f, [-1.5, -1.9, -1.3], [1.5, 1.9, 1.3], 0.15)
  // Every edge belongs to two triangles that pass it in opposite ways.
  const edges = new Map()
  for (let i = 0; i < index.length; i += 3)
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      const key = index[i + a] + '>' + index[i + b]
      assert(!edges.has(key))
      edges.set(key, true)
    }
  for (const key of edges.keys()) assert(edges.has(key.split('>').reverse().join('>')), 'hole at ' + key)
  const { normal } = shade(f, pos)
  for (let i = 0; i < pos.length; i += 3) assert(pos[i] * normal[i] + pos[i + 1] * normal[i + 1] + pos[i + 2] * normal[i + 2] > 0)
})

for (const [fine, from, most] of [[1, 'at her feet', 21000], [0.5, 'from the slope', 10000], [0, 'from the city', 6000]])
  test(`Mother Armenia holds her sword as in the photographs, ${from}`, () => {
    const { pos, normal, open, index } = motherArmenia(fine)
    assert(![pos, normal, open].some((list) => list.some((n) => !Number.isFinite(n))))
    const [low, top] = extent(pos, 1)
    assert(Math.abs(top - height) < 0.25, 'top at ' + top)
    assert(low < 0 && low > -1.6, 'the shield stands on the step below her feet')
    // The blade is level and reaches further to her left than the hilt to her right.
    const [hilt, tip] = between(pos, blade.y - 0.6, blade.y + 0.6, 0, 1.9)
    assert(tip > 7 && hilt < -6 && tip > -hilt)
    // The right elbow stands out, the left arm hangs close to the body.
    const [right, left] = between(pos, 16.6, 17.6, 0)
    assert(right < -5.2 && left < 3.8)
    // A small head on a long body, in front view a little right of the middle.
    const [a, b] = between(pos, 20.3, 21.9, 0)
    assert(b - a > 1.9 && b - a < 2.7 && (a + b) / 2 > 0)
    assert.equal(index.length % 3, 0)
    const faces = index.length / 3
    assert(faces < most, faces + ' triangles')
  })

test('the shield leans against her step and does not cut into it', () => {
  assert(shield.y - shield.r > -1.5)
  const top = shield.z - Math.sin(shield.lean) * shield.r
  assert(top > 3.8, 'the step reaches 3.8 metres to the front')
})

test('the tower of Mother Armenia has four equal sides and stands on her square', () => {
  for (const [x, z] of tower) assert(tower.some(([a, b]) => Math.abs(a - z) < 1e-9 && Math.abs(b + x) < 1e-9))
  const g = motherStone().geometry(),
    [low, high] = extent(g.attributes.position.array, 1)
  assert(low >= 0 && Math.abs(high - plinth - 1.58) < 0.01)
  assert(triangles(g) < 3200)
  // The square is level, so that slabs and grass meet without a step.
  const h = elevation(mother.origin.x, mother.origin.z)
  for (const [x, z] of square.outline) {
    const p = mother.world(x, z)
    assert(Math.abs(elevation(p.x, p.z) - h) < 0.06, `${x}, ${z}`)
  }
  assert(landing / stairs.steps < 0.22 && flank.from >= stairs.half)
  // The place where visitors look up is free of the tomb with the flame.
  const view = mother.local(motherView.x, motherView.z)
  assert(Math.hypot(view.x, view.z - square.flame.z) > square.flame.r + 2)
})

test('walls and floors of cut stone show their front', () => {
  const b = new Slabs()
  b.prism([[-1, 2], [1, 2], [1, -2], [-1, -2]], 0, 3, lay.slabs, 0x808080, { cap: 0x808080, under: 0x808080 })
  const g = b.geometry(),
    p = g.attributes.position,
    n = g.attributes.normal
  for (let i = 0; i < p.count; i += 3) {
    const mid = [0, 1, 2].map((k) => (p.getComponent(i, k) + p.getComponent(i + 1, k) + p.getComponent(i + 2, k)) / 3)
    const out = mid[0] * n.getX(i) + (mid[1] - 1.5) * n.getY(i) + mid[2] * n.getZ(i)
    assert(out > 0.5, 'a face looks inwards')
  }
})

test('the memorial keeps its twelve pylons, its spire and its wall of a hundred metres', () => {
  const g = memorialStone().geometry(),
    [low, high] = extent(g.attributes.position.array, 1)
  assert(high > 43 && high < 46, 'the spire is 44 metres high')
  assert(low <= floorY)
  assert.equal(wall.long, 100)
  assert(wall.high > 3 && wall.high < 3.4)
  assert(triangles(g) < 2700)
  // Grey stone, not beige: red and blue differ little on every face.
  const c = g.attributes.color
  for (let i = 0; i < c.count; i++) assert(Math.abs(c.getX(i) - c.getZ(i)) < 0.035)
})

test('no pylon of the memorial can be looked through: every face shows its outer side', () => {
  const p = memorialStone().geometry().attributes.position
  const corner = (i) => [p.getX(i), p.getY(i), p.getZ(i)]
  let sides = 0
  for (let i = 0; i < p.count; i += 3) {
    const [a, b, c] = [corner(i), corner(i + 1), corner(i + 2)],
      mid = a.map((v, k) => (v + b[k] + c[k]) / 3),
      r = Math.hypot(mid[0], mid[2])
    if (r > 15.4 || r < 6) continue
    const [u, w] = [b.map((v, k) => v - a[k]), c.map((v, k) => v - a[k])],
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
      l = Math.hypot(...n)
    // The angle from the middle of the nearest pylon, and how far the face looks that way.
    const turn = (Math.atan2(mid[2], mid[0]) * 6) / Math.PI,
      middle = ((Math.floor(turn) + 0.5) * Math.PI) / 6,
      off = turn - Math.floor(turn) - 0.5,
      along = (n[2] * Math.cos(middle) - n[0] * Math.sin(middle)) / l
    if (Math.abs(along) < 0.7) continue
    sides++
    assert(along * off > 0, `a side wall at radius ${r.toFixed(1)} looks into the stone`)
  }
  assert(sides >= 48)
})

test('the names on the wall are Armenian capitals, each town once', () => {
  assert.equal(new Set(towns).size, towns.length)
  assert(towns.length >= 20)
  for (const name of towns) assert.match(name, /^[\u0531-\u0556]+( [\u0531-\u0556]+)*$/)
})

test('nobody walks over the five graves, the lane along the wall stays open', () => {
  // A walker of 35 cm around a point: inside which volume does he stand?
  const hit = (x, z) =>
    memoryWalls.some((v) => {
      const [c, s, dx, dz] = [Math.cos(v.angle), Math.sin(v.angle), x - v.x, z - v.z]
      return Math.abs(dx * c + dz * s) < v.w + 0.35 && Math.abs(dz * c - dx * s) < v.d + 0.35
    })
  assert.equal(graves.length, 5)
  for (const [x, z] of graves) {
    assert(hit(x, z), 'a grave stops the walker')
    assert(!hit(x, z + 2.4), 'the walk in front of the graves is free')
  }
  for (let i = 1; i < 5; i++) assert(!hit((graves[i][0] + graves[i - 1][0]) / 2, (graves[i][1] + graves[i - 1][1]) / 2), 'people pass between two graves')
})

test('the monument above the Cascade is grey and keeps its place on the deck', () => {
  const b = monumentStone(),
    g = b.geometry(),
    [low, high] = extent(g.attributes.position.array, 1)
  assert(Math.abs(low - deckHeight) < 0.02)
  assert(high > deckHeight + stele.top && high < deckHeight + 50)
  // Inside the block that stops the walker.
  assert(pedestal.step <= 4.85 && shaft.x === 70)
  const c = g.attributes.color
  for (let i = 0; i < c.count; i++) assert(Math.abs(c.getX(i) - c.getZ(i)) < 0.04)
  assert(triangles(g) < 400)
})

test('no grass, bush or stall stands on the striped walk behind the sports hall', () => {
  const open = (u, v) => {
    const p = hamalir.world(u, v)
    return westOpen(p.x + 6000, p.z - 3000)
  }
  for (let v = -195; v <= -112; v += 4) for (const u of [-20, 0, 20]) assert(open(u, v), `${u}, ${v}`)
  assert(!open(-40, -160) && !open(40, -160), 'the lawns beside it keep their trees')
})

// Rays from the eyes of visitors. The game draws only the outer side of a face, so
// a ray that meets an inner side first is a hole in the stone.
test('nobody can look into the stone of the memorial, the pedestal or the monument', () => {
  let seed = 7
  const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const [name, g, near, far, wide, ground, high, half] of [
    ['memorial', memorialStone().geometry(), 18, 32, 2.3, 0, 8, 12],
    ['pedestal', motherStone().geometry(), 30, 60, Math.PI, 0, 32, 17],
    ['monument', monumentStone().geometry(), 9, 40, Math.PI, deckHeight, 46, 4],
  ]) {
    const p = g.attributes.position.array,
      ray = new T.Ray(),
      [a, b, c, h] = [0, 0, 0, 0].map(() => new T.Vector3())
    let hit = 0,
      holes = 0
    for (let k = 0; k < 500; k++) {
      const t = (luck() - 0.5) * 2 * wide,
        r = near + (far - near) * luck()
      ray.origin.set(r * Math.cos(t), ground + 1.7, r * Math.sin(t))
      ray.direction.set((luck() - 0.5) * 2 * half, ground + high * luck(), (luck() - 0.5) * 2 * half).sub(ray.origin).normalize()
      let best = Infinity,
        outer = true
      for (let i = 0; i < p.length; i += 9) {
        a.fromArray(p, i), b.fromArray(p, i + 3), c.fromArray(p, i + 6)
        if (!ray.intersectTriangle(a, b, c, false, h)) continue
        const d = h.distanceTo(ray.origin),
          front = !!ray.intersectTriangle(a, b, c, true, h)
        // On a shared edge either face counts.
        if (d < best - 1e-3) [best, outer] = [d, front]
        else if (d < best + 1e-3) outer ||= front
      }
      if (best < Infinity) hit++
      if (!outer) holes++
    }
    assert(hit > 250, name + ' was hit by only ' + hit + ' rays')
    assert(holes <= 1, `${name}: ${holes} of ${hit} rays look into the stone`)
  }
})
