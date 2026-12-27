import { plotVisit, plotId } from './plotVisit.js'
// A stop and its information marker must refer to the same part of a
// building, even when the shelter has no numbered entrance.
const notes = new Map([
  [
    '1379363220,4593,10218',
    [
      'Vernissage gazebo',
      'Վերնիսաժի տաղավար',
      'Look for the low green roof beside the stone wall. Inside the eight-sided shelter, three benches follow the corners of the roof.',
      1,
    ],
  ],
  [
    '1381683115,10485,-6815',
    [
      'Abovyan bus stop',
      'Աբովյանի կանգառ',
      'The stop faces Abovyan Street. Behind the bench the glass screen frames the park. Look up for the square’s name in Armenian.',
      0,
    ],
  ],
  [
    '1429639085,-3470,-3928',
    [
      'Lemkin north shelter',
      'Լեմկինի հյուսիսային տաղավար',
      'This is the northernmost of three picnic tables along Lemkin. Look southwest for the longer roof.',
      3,
    ],
  ],
  [
    '1429639086,-3915,-3394',
    [
      'Lemkin south shelter',
      'Լեմկինի հարավային տաղավար',
      'Follow the line of roofs northeast along Lemkin to reach the two other shelters.',
      3,
    ],
  ],
  [
    '1429639087,-3689,-3614',
    [
      'Lemkin long shelter',
      'Լեմկինի երկար տաղավար',
      'This is the middle shelter on Lemkin. Its longer roof has an extra pair of posts.',
      3,
    ],
  ],
  [
    '1508192626,2428,6332',
    [
      'Vardanants courtyard',
      'Վարդանանցի բակ',
      'Step past the benches and into the shade. The path through this courtyard runs right under the roof.',
      0,
    ],
  ],
  [
    '1533118132,4465,7876',
    [
      'Tpagrichner shelter',
      'Տպագրիչների տաղավար',
      'Follow the courtyard path past the picnic table. The benches leave one side open.',
      2,
    ],
  ],
  [
    '1551492117,-5805,3389',
    [
      'Mashtots picnic table',
      'Մաշտոցի տաղավար',
      'Leave the traffic behind and cross the courtyard to the table under the roof.',
      3,
    ],
  ],
  [
    '1568643049,-1523,187',
    [
      'Lalayants picnic table',
      'Լալայանցի տաղավար',
      'Look for the gap between the low buildings. You can see the shelter through it from the opposite pavement.',
      3,
    ],
  ],
  [
    '1270467801,-2045,19288',
    [
      'Tigran Mets gazebo',
      'Տիգրան Մեծի տաղավար',
      'This little roof has benches along two sides. Walk between them to cross the shelter.',
      1,
    ],
  ],
  [
    '1337629412,-7746,6908',
    [
      'Khorenatsi picnic table',
      'Խորենացու տաղավար',
      'Walk behind the street frontage for a quiet table in the shade.',
      2,
    ],
  ],
  [
    '473400403,5530,9464',
    [
      'Khanjyan 29/1',
      'Խանջյան 29/1',
      'Look for deep openings stacked across two wings. The exposed slabs catch the light above each row.',
      5,
    ],
  ],
  [
    '82683527,-3308,-6435',
    [
      'Baghramyan 11',
      'Բաղրամյան 11',
      'From the avenue, look through the railings for the lower stone building set back among the trees.',
      2,
    ],
  ],
  [
    '424419109,7007,5044',
    [
      'Sayat-Nova 33A',
      'Սայաթ-Նովա 33Ա',
      'Walk around the pavilion. The narrow glass panels turn a little at each upright to make a curve.',
      2,
    ],
  ],
  [
    '472698228,4770,10464',
    [
      'Khanjyan 19',
      'Խանջյան 19',
      'Across the front, the stone arches repeat in three tiers. Look for the ochre entrance at street level.',
      0,
    ],
  ],
])
export function yardGuide(key, pts, sign) {
  const record = notes.get(key)
  if (!record) return
  const [name, hy, text, k] = record,
    a = pts[k],
    d = pts[(k + 1) % pts.length]
  const dx = d.x - a.x,
    dz = d.z - a.z,
    w = Math.hypot(dx, dz)
  return {
    name,
    hy,
    text,
    point: { x: a.x + dx / 2, z: a.z + dz / 2, nx: (-sign * dz) / w, nz: (sign * dx) / w },
  }
}
export function yardStops(streets) {
  if (streets.cues?.yards) return streets.cues.yards
  const stops = []
  for (const b of streets.blocks) {
    if (!b.yardUse?.pavilion && b.id !== 472698228 && b.yardUse?.use !== 'vacant') continue
    const record = notes.get(plotId(b, -6000, 3000))
    if (!record) continue
    const pose = plotVisit(streets, b)
    if (!pose) continue
    const [name, hy] = record
    stops.push({
      ...pose,
      name,
      hy,
      id: b.id,
      shopFront: true,
      walk: [pose],
      guide: b.yardUse?.pavilion ? 'Walk under the roof' : 'See the façade',
    })
  }
  return stops
}
