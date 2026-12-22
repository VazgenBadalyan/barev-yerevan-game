// Duration includes a short tail for the translated subtitles.
export const dialogue = {
  secret: ['You didn’t see that, right?', 1.53],
  invite: ['Արա՜մ ջան, արի նստի՛։ I saved you three!', 3.36],
  tip: ['Hold it by the knot, ախպե՛ր։ Sip the broth first.', 3.06],
  spill: ['Well, now we both need napkins.', 3.35],
  win: ['Ապրե՛ս։ Next time you’re teaching me.', 3.26],
  hot: ['Easy, it’s still hot!', 1.93],
}

// Local files use the same mix and mute switch as the rest of the game.
// Decode asynchronously when entering the room. A missing file leaves the
// timing and captions intact, including if audio is unavailable.
export function dialoguePlayer(context, master, duck) {
  const buffers = new Map()
  let current = null,
    paused = false
  function prepare() {
    for (const name of Object.keys(dialogue)) {
      if (buffers.has(name)) continue
      const path = 'voice/' + name + '.mp3'
      buffers.set(
        name,
        fetch(window.bundleFiles?.[path] || './' + path)
          .then((r) => r.arrayBuffer())
          .then((b) => context.decodeAudioData(b))
          .catch(() => null),
      )
    }
  }
  function release() {
    const t = context.currentTime
    if (current?.node) {
      const { node, gain } = current
      gain.gain.cancelScheduledValues(t)
      gain.gain.setTargetAtTime(0, t, 0.011)
      node.onended = null
      node.stop(t + 0.056)
      current.node = null
    }
    duck(false)
  }
  function stop() {
    release()
    current = null
  }
  async function start(line) {
    const buffer = await buffers.get(line.name)
    if (current !== line || !buffer || paused || line.node) return
    const t = context.currentTime,
      delay = t - line.since
    if (delay >= buffer.duration) return stop()
    const node = context.createBufferSource(),
      gain = context.createGain()
    node.buffer = buffer
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(1.16, t + 0.012)
    node.connect(gain).connect(master)
    Object.assign(line, { node, gain })
    node.onended = () => {
      if (current === line) {
        current = null
        duck(false)
      }
    }
    duck(true)
    node.start(t, Math.max(0, delay))
  }
  function play(name) {
    stop()
    prepare()
    current = { name, since: context.currentTime }
    if (!paused) start(current)
  }
  function pause(value) {
    if (paused === value) return
    paused = value
    if (!current) return
    if (paused) {
      current.time = context.currentTime - current.since
      release()
    } else {
      current.since = context.currentTime - current.time
      start(current)
    }
  }
  function mouth() {
    if (!current?.node || paused) return 0
    const buffer = current.node.buffer,
      samples = buffer.getChannelData(0)
    const rate = buffer.sampleRate
    const from = Math.max(0, Math.floor((context.currentTime - current.since - 0.012) * rate))
    const to = Math.min(samples.length, from + Math.floor(0.057 * rate))
    let power = 0
    for (let i = from; i < to; i += 3) power += samples[i] * samples[i]
    return Math.min(1, Math.sqrt((3 * power) / Math.max(1, to - from)) * 5.7)
  }
  return { prepare, play, pause, stop, mouth }
}
