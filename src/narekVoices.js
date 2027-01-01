// Who says what in "Where is Narek?": one sound file, and where each line sits in it.
// Made with ElevenLabs, with voices designed for Aram, Narek, Ani and the driver of the truck.
export const file = 'voice/narek-voices.mp3'
// name: [start, length], in seconds. A line that is rewritten has to be recorded again.
export const parts = {
  'aram-home': [0.2, 3.309], 'aram-okay': [3.859, 7.001], 'aram-later': [11.21, 2.078], 'aram-there': [13.637, 2.005],
  'aram-wake': [15.993, 2.231], 'aram-how': [18.573, 2.347], 'aram-away': [21.27, 0.948], 'aram-careful': [22.569, 1.97],
  'aram-sorry': [24.889, 1.123], 'aram-rented': [26.362, 2.022], 'aram-smoke': [28.733, 1.393], 'aram-tell': [30.477, 2.941],
  'aram-go': [33.767, 1.707], 'narek-mam': [35.824, 2.643], 'narek-who': [38.817, 1.939], 'narek-sick': [41.106, 4.706],
  'narek-where': [46.162, 2.593], 'narek-time': [49.105, 2.334], 'narek-why': [51.789, 2.649], 'narek-late': [54.788, 5.13],
  'narek-sunday': [60.269, 4.427], 'ani-where': [65.046, 3.739], 'ani-gone': [69.134, 3.811], 'driver-honk': [73.295, 3.665],
  'driver-top': [77.31, 3.527],
}
// Which recording belongs to which line.
export const recorded = {
  'No, he’s not. He’s probably asleep at home, Ani jan': 'aram-home',
  'Okay, Ani jan, don’t worry. I’ll go find him and bring him… Hold on a second. What’s that pink car they’re towing?': 'aram-okay',
  'Ani jan, I’ll call you a bit later': 'aram-later',
  'There he is, on the roof of the pink one!': 'aram-there',
  'Nar! Nar, wake up!': 'aram-wake',
  'Man, how did you fall asleep on that?': 'aram-how',
  'They’re getting away!': 'aram-away',
  'Careful, there’s a man on that car!': 'aram-careful',
  'Sorry, Narek!': 'aram-sorry',
  'Careful, that car is only rented!': 'aram-rented',
  'The engine is smoking!': 'aram-smoke',
  'You tell me. You’re getting married today, remember?': 'aram-tell',
  'Go, quick, don’t be late.': 'aram-go',
  'Mmm… five more minutes, mam…': 'narek-mam',
  'Who keeps honking…': 'narek-who',
  'Ugh, I feel sick… I’m about to throw up…': 'narek-sick',
  'Where am I?! Stop! STOP!': 'narek-where',
  'Aram?! …What time is it?': 'narek-time',
  'Aram, jan… why am I on a car?': 'narek-why',
  'Oh man, it’s eleven, I’m late for the barber’s. Gotta go, I’ll call you.': 'narek-late',
  'Ow! …Aram? Is it Sunday already?': 'narek-sunday',
  'Aram, is Narek with you? He’s not picking up.': 'ani-where',
  'He’s not at home. The wedding is today, and there’s no Narek.': 'ani-gone',
  'What are you honking for, brother? I’m just doing my job.': 'driver-honk',
  'I only tow the car. What’s on top is none of my business.': 'driver-top',
}
