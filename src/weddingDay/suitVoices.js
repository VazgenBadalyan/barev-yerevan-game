// Who says what in "The suit": one sound file, and where each line sits in it.
// Made with ElevenLabs, with voices designed for Narek, Aram and Auntie.
export const file = 'voice/suit-voices.mp3'
// name: [start, length], in seconds. A line that is rewritten has to be recorded again.
export const parts = {
  'aram-ani': [0.2, 1.353], 'aram-bet': [1.903, 1.915], 'aram-black': [4.168, 4.353], 'aram-drive': [8.871, 2.279],
  'aram-everybody': [11.5, 1.152], 'aram-fine': [13.002, 2.991], 'aram-groom': [16.343, 1.413], 'aram-keys': [18.106, 1.628],
  'aram-me': [20.084, 1.175], 'aram-now': [21.609, 2.834], 'aram-slipper': [24.793, 1.57], 'aram-steal': [26.713, 1.608],
  'aram-suit': [28.671, 1.693], 'aram-switch': [30.715, 1.267], 'aram-thanks': [32.331, 2.378], 'aram-way': [35.06, 0.779],
  'aram-what': [36.189, 1.458], 'aram-why': [37.997, 1.249], 'auntie-down': [39.596, 1.407], 'auntie-fall': [41.353, 3.98],
  'auntie-mother': [45.683, 3.554], 'auntie-slippers': [49.587, 2.956], 'auntie-vartan': [52.893, 3.208], 'auntie-washing': [56.45, 3.145],
  'narek-black': [59.945, 2.234], 'narek-blue': [62.529, 7.917], 'narek-call': [70.796, 2.75], 'narek-come': [73.896, 6.857],
  'narek-hello': [81.103, 2.697], 'narek-mine': [84.151, 3.145], 'narek-nardi': [87.646, 4.056], 'narek-pocket': [92.051, 3.166],
  'narek-ring': [95.568, 3.628], 'narek-tell': [99.546, 1.197], 'narek-vartan': [101.093, 4.645], 'narek-velvet': [106.088, 4.495],
  'narek-who': [110.933, 6.269], 'narek-wife': [117.552, 5.154],
}
// Which recording belongs to what Narek and Aram say.
export const recorded = {
  'Aram! Where are you? Are you awake?': 'narek-call',
  'Yeah, what happened?': 'aram-what',
  'Something’s up. Come to Mashtots, I’m at the barber’s, we’ll talk… Come quick. And not a word to Ani.': 'narek-come',
  'What am I not telling Ani?': 'aram-ani',
  'Come, and I’ll tell you.': 'narek-tell',
  'Be right there': 'aram-way',
  'Aram, jan, how are you, what’s new?': 'narek-hello',
  'I’m fine, Nar jan. You tell me: where’s your suit?': 'aram-fine',
  'Something happened, you have to help me. Vartan has my suit.': 'narek-vartan',
  'Why does Vartan have it?': 'aram-why',
  'We were playing nardi, I was good and drunk, and it’s gone.': 'narek-nardi',
  'You bet your WEDDING suit?': 'aram-bet',
  'He took it home, his wife washed it and hung it out. Go, take it, come back. She doesn’t know you.': 'narek-wife',
  'You mean steal it?': 'aram-steal',
  'It’s not stealing. It’s mine. Yesterday it was mine.': 'narek-mine',
  'Give me the keys': 'aram-keys',
  'Now you look like a groom': 'aram-groom',
  'Wait… wait. Aram. Where’s the ring?': 'narek-ring',
  'You’re asking ME?': 'aram-me',
  'It was in my pocket last night. I showed it to everybody.': 'narek-pocket',
  'Who is everybody?': 'aram-everybody',
  'The one who made the khorovats, the nardi player, the taxi driver… Come, we’re going to Vernissage.': 'narek-who',
  'Drive. I’ll shout on the way': 'aram-drive',
  'It’s a suit. Say thank you.': 'aram-thanks',
  'Both her hands are on the rope. Now!': 'aram-now',
  'Auntie, jan, don’t hit me!': 'aram-slipper',
  'Black. Red flower. Now down, quick, before she gets another slipper.': 'aram-black',
  'Well, a suit’s a suit.': 'aram-suit',
  'Alright, this one then.': 'aram-switch',
  'That’s my uncle’s suit, from 1978. He got famous in it. Not the good kind of famous.': 'narek-blue',
  'Velvet. With gold buttons. Like I’m a sofa.': 'narek-velvet',
  'That’s the one, Aram! Give it here!': 'narek-black',
}
// In the order of `scolds` in suitPlan.js.
export const scoldNames = ['washing', 'mother', 'down', 'slippers', 'fall', 'vartan'].map((q) => 'auntie-' + q)
