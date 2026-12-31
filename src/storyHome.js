// The apartment and its original story courtyard use their own coordinates.
// A mapped street or the lobby entrance alone doesn't need that second set
// of walls, fittings, trees or the player's photo. Build them once at entry.
export function storyHome(build, inCity) {
  let room
  const ready = () => room ??= build()
  return {
    get busy() { return !!room?.busy },
    resetVisit() { room?.resetVisit() },
    hush() { room?.hush() },
    capture(canvas) { room?.capture(canvas) },
    update(dt,p) {
      if (!room && !inCity(p.x, p.z)) ready()
      room?.update(dt,p)
    },
    use(p,actions,fromLift = false) {
      // The mapped lift supplies the equivalent position in the story lobby.
      if (!fromLift && inCity(p.x, p.z)) return false
      return ready().use(p,actions)
    },
    arrive() { ready().arrive() },
    guide(...args) { return ready().guide(...args) },
    room(p) { return ready().room(p) },
    interaction(p) { return ready().interaction(p) },
  }
}
