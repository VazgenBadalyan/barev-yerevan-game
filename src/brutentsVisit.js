// A visit to the workshop of Brutents Ceramics, and the mission in it: a vase of your own.
// The room is in brutentsRoom.js, the nine steps in vaseMission.js. Here is what connects
// them: walking about, the apron on its hook, Mane, and the board with your own vases.
import * as T from 'three'
import { brutentsRoom } from './brutentsRoom.js'
import { finishedVase, glass, seeGlass } from './brutentsVase.js'
import { opening } from './brutentsWindow.js'
import { floorPlan } from './outingPlan.js'
import { putOnShelf, readShelf, shelfKey } from './vaseCraft.js'
import { vaseBench } from './vaseBench.js'
import { vaseMission } from './vaseMission.js'

const { hypot } = Math
const hello = ['Բարև, ներս արի։ Այսօր քո ծաղկամանն ենք պատրաստելու։', 'Hello, come in. Today we make your own vase.']
const talks = [
  ['Գոգնոցը կախիչի վրա է, դռան մոտ։', 'The apron is on the hook by the door.'],
  ['Բրուտը կավագործն է։ Մեր անունը դրանից է։', 'A brut is a potter. Our name comes from that.'],
  ['Այստեղ ամեն ինչ ձեռքով է արվում։', 'Everything here is made by hand.'],
  ['Տառերը վրձնով ենք գրում։', 'We write the letters with a brush.'],
]

export default async function (stage, how, step) {
  const scene = (stage.building = new T.Scene()), plan = floorPlan()
  const room = await brutentsRoom({ stage, scene, plan, step: (share) => step(share * 0.86) })
  stage.undo.push(() => room.dispose(), () => seeGlass())
  seeGlass(opening)
  const kit = vaseBench(stage, room), { spots, mane, crowd } = room
  stage.undo.push(() => kit.free())
  await step(0.88)

  let worn = false, greeted = false, word = 0, made = false
  // ---- Your own vases, kept in this browser ----
  let list = []
  const shown = [], show = (data) => finishedVase(data, { env: room.env })
  try {
    list = readShelf(localStorage.getItem(shelfKey))
  } catch {}
  function forget(vase) {
    vase.removeFromParent()
    vase.traverse((o) => {
      o.geometry?.dispose()
      o.material?.free?.()
    })
  }
  for (const data of list) {
    shown.push(show(data))
    await step(0.88)
  }
  room.own(shown)
  function keep(data) {
    list = putOnShelf(list, data)
    try {
      localStorage.setItem(shelfKey, JSON.stringify(list))
    } catch {}
    made = true
    shown.push(show(data))
    while (shown.length > list.length) forget(shown.shift())
    room.own(shown)
  }

  const mission = vaseMission(kit, {
    scene, keep,
    // Back on your feet: before the shelf with the new vase, or still at the clay.
    done() {
      worn = true
      if (made) stage.put(1.9, 3.75, Math.PI / 2, 0)
      else stage.put(bench.x + 0.15, bench.z + 0.35, 0, 0)
      room.day(0.42)
    },
  })
  const begin = () => stage.fade(() => {
    made = false
    mission.begin()
  }, 0.4)
  const wear = () => stage.fade(() => {
    worn = true
    kit.clothes.on(true)
  }, 0.3)
  const far = (p, q) => hypot(p.x - q.x, p.z - q.z), bench = { x: spots.table.x, z: spots.table.z + 0.55 }
  return {
    scene, plan, start: { ...room.start, z: 3.1 }, corners: room.corners, job: mission, steps: 'stone',
    lens: { back: 2.5, up: 1.62, side: 0.42, fov: 60, near: 0.08 },
    pace: 2.2, run: 3.4, jumps: false,
    update(dt, t) {
      room.update(dt, t)
      // The glaze shines back what stands in the windows: nothing at night.
      const hour = room.hour % 1
      glass.sky.value = T.MathUtils.smoothstep(hour, 0.2, 0.36) * (1 - T.MathUtils.smoothstep(hour, 0.66, 0.82))
      if (mission.active) return mission.tick(dt)
      if (worn) kit.clothes.fit()
      if (!greeted && t > 1.2 && !stage.open) {
        greeted = true
        stage.speak(mane, hello, 5)
      }
    },
    offers(p) {
      const hook = far(p, spots.hook), table = far(p, bench), door = hypot(p.x - spots.door.x, p.z - spots.door.z - 0.25), who = crowd.near(p, 1.5), d = who ? far(p, who.body.pos) : 9
      return [
        !worn && hook < 1.25 && { text: 'Put on the apron', d: hook, press: wear },
        table < 1.15 && { text: 'Make a vase', d: table * 0.6, press: begin },
        who === mane && { text: 'Talk to Mane', d, press: () => stage.speak(mane, talks[worn ? 1 + (word++ % 3) : word++ % 4], 4.5) },
        who && who !== mane && who.lines && { text: 'Say hello', d: d + 0.5, press: () => crowd.talk(who, stage.speak) },
        door < 0.9 && { text: 'Go outside', d: door, press: () => stage.leave() },
      ]
    },
    goal: () => (made ? null : worn ? { ...bench, y: 0 } : { x: spots.hook.x - 0.2, y: 0, z: spots.hook.z }),
    task: () => ({ title: 'A vase of your own', goal: made ? 'It stands on the shelf by the door now' : worn ? 'Go to the long table, the clay is waiting' : 'Take an apron from the hook by the door' }),
    where: () => ['Բրուտենց', 'Brutents Ceramics', 'Araratyan 82'],
    solid: (...q) => room.solid(...q),
    greet: (...q) => room.greet(...q),
    again(id) {
      if (id !== 'brutents') return false
      stage.closeCard()
      begin()
      return true
    },
    dispose() {
      mission.free()
      kit.free()
      shown.forEach(forget)
      room.dispose()
      seeGlass()
    },
    // For trying one step in the browser.
    kit, room,
  }
}
