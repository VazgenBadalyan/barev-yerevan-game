import { agreed } from './outingPlaces.js'

// Keep high scores across visits. This is independent from the per-session
// wallet and the invitation stamps, which control first-finish payouts.
export const challenges = [
  [
    'cake',
    'Wedding Express',
    'Paronyan → Dvin',
    'The cake won’t fit inside. Get three tiers across town on the roof. One catch. No spare cake.',
    'All tiers intact before the tip expires.',
    '5',
  ],
  [
    'vardavar',
    'Vardavar',
    'Singing Fountains',
    'Chain three spray hits to power up your bucket. Dodge the crowd, then face Tatik’s balcony ambush.',
    'Win all three rounds.',
    '1',
  ],
  [
    'nardi',
    'Courtyard nardi',
    'Behind the History Museum',
    'Pull up a chair for short or long nardi. Pick your opponent and race all fifteen checkers home.',
    'Beat the courtyard champion for three stars.',
    '2',
  ],
  [
    'parking',
    'The parking guy',
    'Near Republic Square',
    'Put on the orange vest and wave five drivers into one tight row. They keep rolling until you say stop, and every crooked car makes the next space smaller.',
    'Fill the row straight, without a scratch.',
    '3',
  ],
  [
    'narek',
    'Where is Narek?',
    'Cascade → Republic Square',
    'Narek gets married today, but he partied too hard and fell asleep on the roof of his wedding rental car. Now it is being towed away. Wake him up and stop the truck before he misses his wedding.',
    'Under three minutes, two dents at most.',
    '4',
  ],
]
const invited = [
  [
    'wedding',
    'A wedding at Dvin',
    'Dvin',
    'Follow the dhol into the hall. Join the kochari, try the khorovats and toast Ani and Narek before the first slice.',
    'Learn the kochari and nail the clink and the cut on your first try.',
  ],
  [
    'khinkali',
    'Khinkali with Armen',
    'Lavash',
    'Find Armen in the dining room. Lift by the knot, sip the broth and keep it off your shirt.',
    'Keep your shirt clean for all three dumplings.',
  ],
  [
    'water',
    'Pulpulak trail',
    'Seven Springs',
    'Find three different drinking fountains. Each sip gives you a sprint boost to chase the next one.',
    'Skip fast travel after the first stop.',
  ],
  [
    'paws',
    'Water for a friend',
    'A street dog near you',
    'The dogs of Yerevan know every fountain, but company is nicer. Find one of them, share some food and walk to the water together.',
    'Never leave your friend behind on the way.',
  ],
  [
    'aragats',
    'While the khash is hot',
    'Mount Aragats',
    'Order khash by Lake Kari. Drive or run up to the crater, let Mushegh take your photo, and be back before the bowl goes cold.',
    'Bring the photo, sit down while it steams, and don’t dent the car.',
  ],
  [
    'storm',
    'Thunderstorm accelerator',
    'Cosmic ray station',
    'Join the night shift on Aragats. Find where a shower of particles hit, repair a detector and keep the station alive in a storm.',
    'Read the map at once, bring the power back fast, and save the burst just before lightning ends it.',
  ],
  [
    'sevan',
    'Wild ice on Sevan',
    'Lake Sevan',
    'Drive out to the lake with Scream of Soul. Lace up your skates, learn a few moves on the frozen inlet and skate your own programme with the mountains all around.',
    'Skate five different moves and link them in long lines.',
  ],
  [
    'brutents',
    'A vase of your own',
    'Brutents Ceramics',
    'Visit Mane in the workshop. Shape a round vase, paint a song on it in blue, and open the kiln when it has cooled.',
    'Work with a calm hand, from the clay to the last letter.',
  ],
]
// A mission in a real company is only there when the company has said yes.
export const encounters = invited.filter(([id]) => agreed[id] !== false)
// The other chapters of Narek's wedding day (weddingDay/chapters.js). The chase, the cake and
// the party at Dvin are above.
export const story = [
  [
    'suit',
    'The suit',
    'Henry Verneuil Street',
    'Narek lost his wedding suit at nardi. Now it hangs on Auntie’s washing line, and she is pulling it in. Sneak over the garages, hide behind the sheets, and be gone before the pan comes.',
    'The black suit, without a single slipper.',
  ],
  [
    'ring',
    'Who has the ring?',
    'Vernissage',
    'Narek had it at midnight. He had nothing at breakfast. Ask three people who remember more than he does, name the one who has it, and get it back. Gently.',
    'One question each, the right name at once, and no running.',
  ],
  [
    'door',
    'The door',
    'Saryan Street',
    'No groom gets through without paying. Talk her brothers down, whisper Narek the right answers, and dance until the ribbon falls.',
    'All three hearts, and almost every step on the beat.',
  ],
  [
    'convoy',
    'The convoy',
    'Saryan Street → Dvin',
    'Lead the wedding cars across town. Honk so that everybody knows, but keep Uncle Vahan, Gagik and six salads behind you.',
    'All cars together, a loud street, and at Dvin within four and a half minutes.',
  ],
  [
    'shoe',
    'The stolen shoe',
    'In front of Dvin',
    'Somebody pulled the shoe off the bride’s foot and wants money for it. Five guests know something and one of them lies. Then run.',
    'The right name at once, and caught within a minute.',
  ],
  [
    'khash',
    'Khash at seven',
    'Dvin → Lavash',
    'The sun is up, the party is over, and four people need khash. They also need you to brake very, very gently.',
    'Nobody gets sick, and the khash is still hot.',
  ],
]
export const missions = [...challenges, ...encounters, ...story]
// These two are given on Mount Aragats, a scene of its own. The ones at the lake and in the
// workshop are in outingPlaces.js.
export const mountainMissions = ['aragats', 'storm']
const storageKey = 'yerevan.missionStars.v1'
export function scoreBook(store) {
  const scores = {}
  try {
    store ??= globalThis.localStorage
    const saved = JSON.parse(store?.getItem(storageKey) || '{}')
    for (const [id] of missions) if ([1, 2, 3].includes(saved?.[id])) scores[id] = saved[id]
  } catch {}
  return {
    scores,
    record(id, stars) {
      if (!missions.some((m) => m[0] === id) || ![1, 2, 3].includes(stars) || stars <= (scores[id] || 0))
        return false
      scores[id] = stars
      try {
        store?.setItem(storageKey, JSON.stringify(scores))
      } catch {}
      return true
    },
  }
}
