// Game time drives both the feedback and the repeat rate, including on slow frames.
export const capacity = 12
export const rechargeTime = 1.04
const interval = 0.157
// In winter: six snowballs, thrown one after the other by hand.
export const snowCapacity = 6
const snowInterval = 0.46
const blend = (x, y, s, dt) => y + (x - y) * Math.exp(-dt * s)
export function focusState(cold = () => false) {
  const state = {
    held: false,
    toggled: false,
    trigger: false,
    side: 1,
    amount: 0,
    shoulder: 1,
    ready: 0,
    kick: 0,
    bloom: 0,
    linger: 0,
    cooldown: 0,
    remaining: capacity,
    recharge: 0,
    pending: null,
    shots: 0,
    snow: false,
    since: 9,
    get size() {
      return this.snow ? snowCapacity : capacity
    },
    // How far the arm has swung: 0 drawn back, 1 stretched out after the throw.
    get swing() {
      const s = this.since
      return s < 0.075 ? s / 0.075 : s < 0.17 ? 1 : 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, (s - 0.17) / 0.25))
    },
    get aiming() {
      return this.held || this.toggled
    },
    get active() {
      return this.aiming || this.linger > 0 || this.recharge > 0
    },
    get lowering() {
      return Math.sin((Math.PI * this.recharge) / rechargeTime) ** 2
    },
    cancel() {
      this.held = this.toggled = this.trigger = false
      this.pending = null
      this.linger = this.kick = this.bloom = 0
      this.ready = this.amount = 0
    },
    queue(mouse = null) {
      if (this.recharge > 0 || this.pending) return
      this.pending = { mouse, precise: this.aiming }
    },
    reload() {
      if (this.remaining === this.size || this.recharge > 0) return false
      this.recharge = rechargeTime
      this.pending = null
      return true
    },
    update(dt, repeat = false, mouse = null) {
      if (this.snow !== !!cold()) {
        this.snow = !this.snow
        this.remaining = this.size
        this.recharge = 0
      }
      this.since += dt
      this.linger = Math.max(0, this.linger - dt)
      this.cooldown = this.cooldown > 0 ? this.cooldown - dt : 0
      this.kick *= Math.exp(-dt * 15)
      this.bloom *= Math.exp(-dt * 6.4)
      this.amount = blend(this.amount, this.aiming ? 1 : 0, 14, dt)
      this.shoulder = blend(this.shoulder, this.side, 14, dt)
      this.ready = blend(this.ready, this.active ? 1 : 0, 17, dt)
      if (this.recharge > 0) {
        this.recharge = Math.max(0, this.recharge - dt)
        if (this.recharge > 0) return
        this.remaining = this.size
      }
      if (this.cooldown > 0 || (!repeat && !this.pending)) return
      const shot = this.pending || { mouse, precise: this.aiming }
      this.pending = null
      this.cooldown = (this.snow ? snowInterval : interval) + (repeat ? Math.max(-0.04, this.cooldown) : 0)
      this.remaining--
      this.shots++
      this.since = 0
      this.linger = 1.52
      this.kick = Math.min(1, this.kick + (this.snow ? 0.2 : 0.88))
      this.bloom = Math.min(1, this.bloom + 0.43)
      if (this.remaining === 0) this.reload()
      return shot
    },
  }
  return state
}
