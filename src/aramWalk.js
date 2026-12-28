// Short, in-world cues for the photographed side. Leave hidden façades
// and unrecorded dates or tenants out of the guide.
import stops from './aramStops.json' with { type: 'json' }
const details = new Map([
  [217848044, ['Aram 92', 'Look just below the roof. The top row has smaller windows than the flats below.']],
  [
    473366211,
    [
      'Aram 90',
      'A gap between these two sections gives a view into the block. Look back to see how the balconies line up across it.',
    ],
  ],
  [473366212, ['Aram 88', 'Count the two rows of windows in the darker stone before the wall turns pale.']],
  [
    473366209,
    [
      'Diamond House',
      'Follow the dark stone band to the canopy. The corner beyond it changes from straight to rounded.',
    ],
  ],
  [
    173302995,
    [
      'Aram 82/84',
      'Compare the width of the entrance with the narrow coffee house next door. Glass fills both lower floors here.',
    ],
  ],
  [
    1013315283,
    [
      'Aram 80',
      'Just four windows fit across the dark stone front. Look up from the awning for the small iron balcony.',
    ],
  ],
  [
    543695164,
    [
      'Aram passage',
      'Walk past the orange chairs towards the projecting orange wall. The opening beside it leads into the courtyard.',
    ],
  ],
  [543695166, ['Aram 70', 'Step into the side street to see the long return of the orange stair bay.']],
  [
    464557498,
    [
      'Aram 48',
      'Look above the shaded shop windows for three groups of paired windows set between projecting wings.',
    ],
  ],
  [133144295, ['Aram 42', 'At the end of the row a triangular gable rises above a half-round window.']],
  [
    532825046,
    [
      'The car wash',
      'Look for the low red metal roof. The barred windows of Aram 23 are just down the street.',
    ],
  ],
  [
    1080618411,
    [
      'Aram 35',
      'On the climb from the steps look across to the row of balconies, then back down Aram towards the towers.',
    ],
  ],
  [
    133144310,
    [
      'Aram 42/1',
      'The wall screens the ground floor. Look above it to see where this three-storey house meets the lower café next door.',
    ],
  ],
  [
    532825045,
    [
      'Aram 23',
      'Walk along the low row to see the narrow bars, the small double door and the brackets underneath the cornice.',
    ],
  ],
  [
    2983284,
    [
      'Museum on Aram',
      'This is the street behind the museum. Follow the block around to the Singing Fountains for the main façade.',
    ],
  ],
  [
    472037956,
    [
      'Aram 4/2',
      'Follow the tall rows of glass upwards to the arcade. Step back to see the outline against the sky.',
    ],
  ],
  [472038311, ['Aram 2', 'Look across the blue parasols to the corner house. A row of arches runs under its roof.']],
  [
    476054435,
    ['Aram 64', 'A strip of glass runs up the taller part of the building above the columned frontage.'],
  ],
  [475880208, ['Aram corner', 'Look up at the ten arches under the roof and compare the two roof levels.']],
  [
    476054437,
    [
      'The silver columns',
      'The low wing has a long horizontal ledge carried on silver posts. The tower rises behind it.',
    ],
  ],
  [
    532825048,
    [
      'Koghbatsi shops',
      'The long pale metal roof runs over a row of small painted doors. Compare its height with the flats opposite.',
    ],
  ],
  [
    533016571,
    [
      'Koghbatsi 28',
      'The rows of light stone balconies stop at a dark central strip. The low shops are on the other side of the street.',
    ],
  ],
  [
    1556397988,
    [
      'Concert hall corner',
      'Walk around the corner from the barred windows on Aram to find the hall on Abovyan.',
    ],
  ],
])
export function aramGuide(id, key) {
  const note = details.get(id),
    view = stops[key]
  if (note && view) return { name: note[0], text: note[1], view }
}
