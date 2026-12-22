import { pulseSeconds, pulseAt } from './kochari.js'
const openings = [
  'To Ani and Narek',
  'To two families at one table',
  'To the couple who met in line for gata',
]
const wishes = [
  'may your home always ring with laughter',
  'may you save each other the last piece of gata',
  'may your only argument be whose mother cooks better',
]
const endings = [
  'and may your door always be open. Կենացը!',
  'and may we dance here again in fifty years. Կենացը!',
  'and may your table always be this long. Կենացը!',
]
const answers = [
  [
    'Ani   “Narek, sit up. It’s about us!”',
    'Uncle Vahan   “Three families if you count the band!”',
    'Narek   “She let me cut in front. Best day of my life.”',
  ],
  [
    'Ani   “You should hear him trying to sing.”',
    'Narek   “We’ll need two last pieces.”',
    'Aunt Anahit   “There’s no argument. It’s me.”',
  ],
  [
    'Ani   “Sunday lunch at ours, then!”',
    'Narek   “Can we start with tonight?”',
    'Uncle Vahan   “Bring another chair!”',
  ],
]
export const steps = ['Left', 'Right', 'Stamp']
export const pace = pulseSeconds
export function reception(delivered, random = Math.random) {
  const tiers = delivered ?? 3
  let beats = 0, firstStep = null
  let phase = 'enter',
    age = 0,
    round = 0,
    index = 0,
    misses = 0,
    reply = ''
  let cue = -1,
    move = -1,
    since = 10,
    reaction = -1,
    version = 0,
    sound = '',
    event = 0
  const words = []
  const side = random() < 0.5 ? 0 : 1
  const patterns = [
    [0, 1, 2],
    [side, side, 2, 1 - side],
    [1 - side, 2, side, 2, 2],
  ]
  const emit = (name) => {
    sound = name
    event++
  }
  function change(next, line = '') {
    age = 0
    reply = line
    phase = next
    version++
  }
  function dance(i) {
    move = i
    since = 0
    emit(steps[i])
    version++
  }
  function teach() {
    index = 0
    cue = -1
    firstStep = Math.floor(beats+.00001) + 1
    change('watch')
  }
  function miss(text) {
    misses++
    reply = text
    emit('miss')
    version++
    return false
  }
  const marker = () => (1 - Math.cos(age * (phase === 'clink' ? 3.04 : 2.47))) / 2
  return {
    get beats() { return beats },
    syncMusic(dt, head) {
      beats = head ? pulseAt(head.seconds, head.duration) : beats + dt / pace
    },
    get phase() {
      return phase
    },
    get age() {
      return age
    },
    get version() {
      return version
    },
    get event() {
      return event
    },
    get sound() {
      return sound
    },
    get since() {
      return since
    },
    get move() {
      return move
    },
    get reaction() {
      return reaction
    },
    get speaker() {
      return [
        [1, 3, 2],
        [1, 2, 0],
        [1, 2, 3],
      ][words.length - 1]?.[reaction]
    },
    get tiers() {
      return tiers
    },
    get text() {
      return words.join(', ')
    },
    get cue() {
      return cue
    },
    get index() {
      return index
    },
    get pattern() {
      return patterns[round]
    },
    get marker() {
      return marker()
    },
    get radius() {
      return phase === 'clink' ? 0.194 : 0.152
    },
    get complete() {
      return phase === 'finish'
    },
    get stars() {
      return !this.complete ? 0 : misses === 0 ? 3 : misses <= 2 ? 2 : 1
    },
    get view() {
      const view = (who, line, options = [], hint = reply) => ({ who, line, options, hint })
      switch (phase) {
        case 'enter':
          return view(
            'Mane  ·  Cousin of the bride',
            '“There you are! Come dance before they hand you the mic.”',
            ['Join the kochari'],
            delivered === undefined
              ? ''
              : tiers === 3
                ? 'All three tiers made it. Arsen can breathe again.'
                : tiers
                  ? 'Arsen hid the missing tiers with flowers.'
                  : 'The cake didn’t make it. Grandma brought gata.',
          )
        case 'watch':
          return view(
            'Mane  ·  ' + (round + 1) + ' / 3',
            [
              '“Shoulder to shoulder, jan! Follow my kochari steps.”',
              '“Two on the same side. Ready?”',
              '“One last time. Two stamps at the end!”',
            ][round],
          )
        case 'dance':
          return view(
            'Your turn  ·  ' + (round + 1) + ' / 3',
            'Repeat Mane’s steps',
            steps,
            reply || 'Take your time. Press R to see the steps again.',
          )
        case 'cheer':
          return view(
            'Ապրես  ·  ' + (round + 1) + ' / 3',
            ['“You’ve done this before!”', '“Even grandpa got up!”', '“Now you’re one of the family!”'][
              round
            ],
          )
        case 'toast':
          return view(
            ['The tamada hands you the mic', 'Make a wish', 'One last line'][words.length],
            ['Who are you raising a glass to?', 'What do you wish for them?', 'How will you finish?'][
              words.length
            ],
            [openings, wishes, endings][words.length],
          )
        case 'clink':
          return view('Raise your glass', this.text, ['Clink'], reply)
        case 'kenats':
          return view('Everyone', '“Կենա՜ցը!”')
        case 'cake':
          return view(
            'Arsen  ·  ' + (tiers ? 'First slice' : 'Plan B'),
            tiers
              ? '“Straight down the middle. My hands are still shaking.”'
              : '“One gata. Two newlyweds. Make it fair!”',
            ['Cut ' + (tiers ? 'the cake' : 'the gata')],
            reply,
          )
        case 'slice':
          return view(
            'Ani & Narek',
            tiers
              ? '“One fork? We’re married now. We’ll manage.”'
              : '“Who needs cake when you have Grandma?”',
          )
        case 'finish':
          return view(
            '★'.repeat(this.stars) + '☆'.repeat(3 - this.stars) + '   ·   Ani & Narek',
            this.text,
            ['Back to Yerevan', 'Play again', 'Save toast'],
            misses === 0
              ? 'Perfect night  ·  Ապրես'
              : misses === 1
                ? 'One second chance'
                : misses + ' second chances',
          )
      }
    },
    tick(dt, head) {
      this.syncMusic(dt,head)
      if (this.complete) return
      age += dt
      since += dt
      if (phase === 'watch') {
        // A late decode must never skip an input or strand a replay.
        if (beats < firstStep - 1.05) firstStep = Math.floor(beats) + 1
        const i = Math.floor(beats - firstStep + .00001)
        if (i >= this.pattern.length) change('dance')
        else if (i >= 0 && cue !== i) {
          cue = i
          dance(this.pattern[i])
        }
      } else if (phase === 'cheer' && age >= 1.46) {
        if (round === patterns.length - 1) change('toast')
        else {
          round++
          teach()
        }
      } else if (phase === 'kenats' && age > 1.87) change('cake')
      else if (phase === 'slice' && age > 2.1) {
        change('finish')
        emit('celebrate')
      }
    },
    repeat() {
      if (phase === 'dance') teach()
    },
    choose(i) {
      if (!Number.isInteger(i) || i < 0 || i >= this.view.options.length || this.complete) return false
      if (phase === 'enter') {
        teach()
        return true
      }
      if (phase === 'dance') {
        if (i !== this.pattern[index])
          return miss(
            ['Mane   “Left foot, jan!”', 'Mane   “Right foot, jan!”', 'Mane   “Stamp your foot, jan!”'][
              this.pattern[index]
            ],
          )
        dance(i)
        reply = ''
        if (++index === this.pattern.length) {
          change('cheer')
          emit('applause')
        }
        return true
      }
      if (phase === 'toast') {
        reaction = i
        const answer = answers[words.length][i]
        words.push(this.view.options[i])
        change(words.length === 3 ? 'clink' : 'toast', answer)
        emit('answer')
        return true
      }
      if (phase === 'clink' || phase === 'cake') {
        if (Math.abs(marker() - 0.5) > this.radius)
          return miss(
            phase === 'clink'
              ? 'Uncle Vahan   “Closer, jan! When the light turns gold.”'
              : 'Arsen   “That’s my thumb! Aim for the gold.”',
          )
        emit(phase)
        change(phase === 'clink' ? 'kenats' : 'slice')
        return true
      }
      return false
    },
  }
}
