// Correct discrepancies only for the specific mapped piece and only while
// the original count still agrees with the source we reviewed. See SARYAN.md, PUSHKIN.md and BUZAND.md.
const revisions = new Map([
  // Tumanyan 11/4. Low shop with a single glazed level below its gable.
  ['303598038,4547,5574', [2, 1, 3.76]],
  // Tumanyan 21/1. Two tall floors of black tuff under an attic with dormers,
  // Wikimedia Commons, Tumanyan Street 21-1 - 2021-12-03.jpg.
  ['168367661,715,2022', [4, 2, 10.2]],
  // Abovyan 31. Four floors of banded black tuff, measured against the shop doors,
  // Wikimedia Commons, Աբովյան փողոց 31.
  ['49770052,6492,-2768', [3, 4, 15]],
  // Teryan 23. Four floors, the top one in grooved plaster, measured against Teryan 25,
  // Wikimedia Commons, Eminent domain, Northern Avenue, Yerevan.jpg (2011).
  ['1011874376,-869,2518', [5, 4, 13.2]],
  // DomoPhoto 335695. Roof additions at 21 occupy only part of the frontage.
  ['218635810,-11620,7718', [9, 12, 39.73]],
  ['218635815,-11053,8689', [5, 4, 16.2]],
  // Verin Antarayin, street-facing tiers in the 2016–17 panoramas.
  // The raised bases and roof rooms are not necessarily complete levels.
  ['472305809,-359,-10655', [3, 5, 16.8]],
  ['472305808,-585,-10760', [3, 5, 16.34]],
  ['472305807,-1054,-10958', [3, 7, 22.65]],
  ['168053422,-1347,-11105', [3, 7, 22.38]],
  ['1063692912,-3505,4822', [2, 1, 4.24]],
  ['20424658,-2749,5508', [2, 1, 4.65]],
  ['82550768,-5314,-2460', [4, 9]],
  // The ArmProject catalogue specifies thirteen levels including two
  // non-residential floors at 8/1 Abovyan. See CENTRAL.md.
  ['475880210,488,5257', [12, 13, 42.97]],
  // The nine-arch wing at No. 40 has a high shop level and three
  // residential tiers. Preserve the roofline over its tall shop arches.
  ['168367694,-2889,-1941', [5, 4, 17.1]],
  // The round volume on Pushkin has one exposed row of triangular panes.
  ['119521895,862,5513', [3, 1]],
  ['168367653,1102,5333', [4, 2]],
  ['119521906,551,4814', [3, 2, 9.16]],
  ['850604684,842,5088', [3, 2]],
])
const reviewed = new Set(Array.from(revisions.keys(), (k) => parseInt(k, 10)))
export function fitReviewedStoreys(p, id, c) {
  if (!p || p.measured) return
  if (id === 1063692910 && c[0] === -3594 && c[1] === 4742 && !p.floors) {
    p.estimate = 1
    return 3.85
  }
  if (!reviewed.has(id)) return
  const pair = revisions.get([id, c[0], c[1]].join(','))
  if (!pair || p.floors !== pair[0]) return
  p.mappedStoreys = pair[0]
  p.floors = pair[1]
  if (p.cascade) p.cascade = { ...p.cascade, floors: p.floors }
  p.estimate = 0
  return pair[2] ?? +(3.24 * p.floors + 0.85).toFixed(2)
}
