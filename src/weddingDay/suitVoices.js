// Who says what in "The suit": one sound file, and where each line sits in it.
// Made with ElevenLabs: Narek and Auntie are designed voices, Aram is "Hamurabi".
export const file = 'voice/suit.mp3'
// name: [start, length], in seconds.
export const parts = {
  'narek-roof': [0.2, 9.495], 'narek-crates': [9.945, 3.963], 'narek-tracksuit': [14.158, 3.093],
  'narek-blue': [17.5, 7.917], 'narek-velvet': [25.667, 4.495], 'narek-black': [30.412, 2.234],
  'auntie-washing': [32.897, 3.145], 'auntie-mother': [36.291, 2.112], 'auntie-down': [38.654, 1.407], 'auntie-slippers': [40.31, 2.411],
  'auntie-fall': [42.971, 2.584], 'auntie-vartan': [45.806, 3.208], 'auntie-manners': [49.263, 3.663], 'auntie-eat': [53.176, 3.126],
  'aram-black': [56.552, 4.815], 'aram-switch': [61.617, 2.845], 'aram-suit': [64.712, 2.151], 'aram-slipper': [67.113, 2.973],
  'aram-potato': [70.336, 1.73], 'aram-pan': [72.316, 1.891], 'aram-snow': [74.457, 2.387],
  'aram-black-2': [77.094, 4.681], 'aram-switch-2': [82.025, 2.606], 'aram-suit-2': [84.881, 2.112], 'aram-slipper-2': [87.243, 2.438],
  'aram-potato-2': [89.931, 1.679], 'aram-pan-2': [91.86, 1.766], 'aram-snow-2': [93.877, 2.304],
}
// In the order of `scolds` in suitPlan.js.
export const scoldNames = ['washing', 'mother', 'down', 'slippers', 'fall', 'vartan', 'manners'].map((q) => 'auntie-' + q)
export const voice = (name, take = 0) => (take % 2 && parts[name + '-2'] ? name + '-2' : name)
