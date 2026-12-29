// How an electric scooter rolls. Only numbers, in metres and seconds. The heading is that of
// the figure on it: its front looks to (sin, cos). On foot one runs 7.5 m/s in this game, so
// a scooter has to be quicker than a real one.
export const pace = 9, dash = 13
const { abs, max, min } = Math
// He wanted to go this fast and got only that far: is it a crash, or did he brush a wall?
export const crashes = (wanted, got) => wanted > 6 && wanted - max(0, got) > max(4.5, wanted * 0.6)
const towards = (a, b, step) => (a < b ? min(b, a + step) : max(b, a - step))
export function rolling() {
  return {
    speed: 0,
    heading: 0,
    step(dt, u, v, quick) {
      const goal = v > 0.1 ? v * (quick ? dash : pace) : v < -0.1 ? -1.6 : 0
      const braking = v < -0.1 && this.speed > 0
      this.speed = towards(this.speed, braking ? 0 : goal, dt * (braking ? 11 : goal ? 5.5 : 2.6))
      // It turns on the spot when it stands, slowly, so that nobody gets stuck at a wall.
      const turn = 2.9 / (1 + abs(this.speed) * 0.11)
      this.heading -= u * turn * min(1, 0.45 + abs(this.speed) / 4) * (this.speed < -0.1 ? -1 : 1) * dt
    },
  }
}
