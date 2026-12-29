// The skeletons of the animals. Forward is +z, the left side +x, the ground is 0, all in
// metres. At rest no joint is turned: a joint is a place, and the number of its parent.
// Where the joints lie in each body stands in animalFacts.js, made by tools/animals.
const chain = (list) => {
  const names = list.map(([name]) => name)
  return { names, parents: list.map(([, parent]) => names.indexOf(parent)), at: Object.fromEntries(names.map((n, i) => [n, i])) }
}
const sides = (list) => ['L', 'R'].flatMap((s) => list.map(([name, parent]) => [name + s, parent.endsWith('*') ? parent.slice(0, -1) + s : parent]))

// Dogs and cats.
export const fourLegs = chain([
  ['hips', ''],
  ['spine', 'hips'],
  ['chest', 'spine'],
  ['neck', 'chest'],
  ['head', 'neck'],
  ['jaw', 'head'],
  ['tail1', 'hips'],
  ['tail2', 'tail1'],
  ['tail3', 'tail2'],
  ['tail4', 'tail3'],
  ...sides([
    ['ear', 'head'],
    ['tip', 'ear*'],
    // The shoulder blade turns at its upper end; then shoulder, elbow, wrist.
    ['blade', 'chest'],
    ['arm', 'blade*'],
    ['fore', 'arm*'],
    ['paw', 'fore*'],
    // Hip, knee, heel, toes.
    ['thigh', 'hips'],
    ['shin', 'thigh*'],
    ['heel', 'shin*'],
    ['toe', 'heel*'],
  ]),
])

// Birds. A wing is there twice: folded along the body, and open. One of the two is
// always drawn together to a point.
export const twoWings = chain([
  ['body', ''],
  ['neck', 'body'],
  ['head', 'neck'],
  ['beak', 'head'],
  ['tail', 'body'],
  ...sides([
    ['fold', 'body'],
    ['wing', 'body'],
    ['wrist', 'wing*'],
    ['hand', 'wrist*'],
    ['thigh', 'body'],
    ['shin', 'thigh*'],
    ['foot', 'shin*'],
  ]),
])

// The table for the shader has this many places for joints in each line.
export const joints = Math.max(fourLegs.names.length, twoWings.names.length)

// What a point of a body is made of. animalPaint.js draws each of them.
export const stuff = { fur: 0, nose: 1, eye: 2, claw: 3, mouth: 4, inner: 5, tag: 6, feather: 7, beak: 8, leg: 9, tooth: 10 }
