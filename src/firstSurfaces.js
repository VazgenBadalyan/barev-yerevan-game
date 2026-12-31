// The large surfaces of the first picture. Each needs a graphics program, and a slow
// computer or phone takes up to a second to make one. The things themselves come last,
// when the city is built, so the browser hears of their programs here, as soon as the
// files have arrived, and makes them while the city is being built.
//
// Only what really shows in the first picture belongs here: a program that nobody needs
// yet keeps the others waiting. What is missing here still comes, only later. While
// `npm run dev` is running, the console says what no longer fits, see foretold in opening.js.
import * as T from 'three'
import { mat, models, phone, std, flat } from './engine.js'
import { winter } from './season.js'
import { peopleMaterial } from './peopleMaterial.js'
import { complexionMaterial } from './complexion.js'
import { knit } from './varsity.js'
import { handSkin, sleeveCloth } from './playerArms.js'
import { strands } from './playerHair.js'
import { carSurface } from './carPaint.js'
import { groundMaterial, kerbMaterial, paintMaterial } from './groundMaterial.js'
import { groundMaterial as farGround, houseMaterial, treeMaterial } from './farCity.js'
import { roofMaterial } from './kentron.js'
import { masonry } from './facadeMaterial.js'
import { motley } from './sightcentreStone.js'
import { pavingMaterial } from './sightcentrePaving.js'
import { flowers, heartLeaves } from './sightcentreSquare.js'
import { solidMaterial } from './streetFurnitureDraw.js'
import { shopMaterial } from './shopMaterial.js'
import { pulpulakStone } from './pulpulakStone.js'
import { foliage } from './streetTrees.js'
import { winterMaterial } from './winterSheet.js'

// A program only asks whether there is a picture, not which one.
const map = new T.Texture(),
  shape = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(9, 3)),
  both = { side: T.DoubleSide }
const one = (m) => new T.Mesh(shape, m)
const many = (m) => new T.InstancedMesh(shape, m, 1)
const tinted = (m) => {
  const q = many(m)
  q.setColorAt(0, new T.Color())
  return q
}
const body = (m) => new T.SkinnedMesh(shape, m)
const batch = (m) => {
  const q = new T.BatchedMesh(1, 3, 3, m)
  q.addInstance(q.addGeometry(shape))
  q.setColorAt(0, new T.Color())
  return q
}
// The hands close and open.
const hand = (m) => {
  const g = new T.BufferGeometry(),
    at = new T.Float32BufferAttribute(3, 3)
  g.setAttribute('position', at)
  g.morphAttributes = { position: [at, at], normal: [at, at] }
  return new T.Mesh(g, m)
}
const nothing = () => null
// Most of these surfaces are made for this only. These here the city uses itself.
const lent = new Set()
const real = (m) => {
  lent.add(m)
  return m
}
// Once the real things have their programs, nobody needs the others any more.
export const putAway = (things) => {
  for (const { material } of things) if (!lent.has(material)) material.dispose()
}

// view: what the city opens with, see outlook in arrival.js.
// Each line makes one thing that is drawn like the real ones. The dearest come first.
export const firstSurfaces = ({ view = 'screen', small = phone, snow = winter.value > 0 } = {}) => {
  const screen = view === 'screen',
    museum = view === 'museum',
    square = screen || museum,
    // The big screen hides what is behind it: the kerbs, the roads and the land far away.
    elsewhere = !screen && !(small && museum)
  let ground
  const list = [
    () => one((ground = groundMaterial(map, { x: 0, z: 0, span: 1, designed: false, metro: false }))),
    elsewhere && (() => one(kerbMaterial(ground))),
    () => one(masonry()),
    square && (() => one(motley('rose'))),
    square && (() => one(real(pavingMaterial()))),
    // The seven springs stand at the edge of the square.
    square && (() => batch(pulpulakStone())),
    () => batch(carSurface(null, nothing, nothing)),
    (elsewhere || (screen && !small)) && (() => one(real(paintMaterial(false)))),
    screen && !small && (() => one(shopMaterial(null))),
    !screen && (() => one(farGround(map, map, [1, 1, 0, 0]))),
    () => body(complexionMaterial(models.aram.scene.getObjectByProperty('isMesh', true).material, 10, 8, 0xffffff, new T.Vector4(), [0, 0])),
    () => body(peopleMaterial({ map, normalMap: map }, { hairApart: true, eye: [0, 0, 0], jaw: [0, 0, 0] })),
    !small && (() => one(houseMaterial())),
    // The stone of the big screen, and the gilded heads at the fountains.
    square && (() => one(std(0xffffff))),
    museum && (() => many(std(0xffffff))),
    // The cloths on the museum, and the flowers in front of it.
    museum && (() => one(std(0xffffff, { map, emissiveMap: map, alphaTest: 0.48, ...both }))),
    museum && !small && (() => one(flowers(map))),
    () => body(knit(map, null)),
    () => body(sleeveCloth(map)),
    () => hand(handSkin(map)),
    () => one(strands()),
    () => tinted(real(mat.plain)),
    () => batch(solidMaterial(map)),
    screen && (() => one(roofMaterial(map))),
    square && (() => many(std(0xffffff, both))),
    museum && (() => one(std(0xffffff, both))),
    screen && !small && (() => one(std(0xffffff, { map, ...both }))),
    square && snow && (() => one(winterMaterial(map).solid)),
    () => batch(real(foliage().leaves)),
    () => many(real(foliage().far)),
    !small && (() => many(real(treeMaterial(foliage().far)))),
    square && !small && (() => many(heartLeaves(map))),
    !screen && !small && (() => tinted(std(0xffffff, { map, alphaTest: 0.42, ...both }))),
    screen && !small && (() => tinted(flat(0xffffff, { toneMapped: false }))),
    () => one(real(mat.shade)),
    square && (() => many(real(mat.bulb))),
    screen && !small && snow && (() => one(flat(0xffffff, { vertexColors: true, ...both }))),
    () => tinted(std(0xffffff, { map, transparent: true, alphaTest: 0.35 })),
    () => tinted(real(mat.shade)),
    screen && (() => tinted(real(mat.bulb))),
    // The letters at the foot of the big screen, and its glow.
    screen && (() => one(flat(0xffffff, { map, transparent: true, toneMapped: false }))),
    screen && (() => one(flat(0xffffff, { map, transparent: true, fog: false, ...both }))),
  ]
  return list.filter(Boolean)
}
