// node tools/fleet/rim.mjs <car>: where the upper edge of the sides runs, for drawing lamps.
import { load } from './car.mjs'
import { Body } from './body.mjs'
const { m } = await load(process.argv[2]), b = new Body(structuredClone(m), 0), f = (v) => v.toFixed(2)
const at = b.rim.map((q) => { const p = b.skin(...q.low); return [p[0], p[2], q.low[1], b.top(...q.high)[1]] })
console.log('front  x:y  ' + at.filter((p, i) => i % 4 === 0 && p[1] > b.zn - 0.7).map((p) => `${f(p[0])}(${f(p[1])}):${f(p[2])}`).join('  '))
console.log('side   z:y  ' + at.filter((p, i) => i % 9 === 0 && p[1] <= b.zn - 0.6 && p[1] > -b.zn + 0.5).map((p) => `${f(p[1])}(${f(p[0])}):${f(p[2])}`).join('  '))
console.log('back   x:y  ' + at.filter((p, i) => i % 4 === 0 && p[1] < -b.zn + 0.6).map((p) => `${f(p[0])}(${f(p[1])}):${f(p[2])}`).join('  '))
