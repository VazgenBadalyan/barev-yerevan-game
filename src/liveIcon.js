// The map pin on the "Drop a message here" button: the words stay at this spot. Inside
// it changes between a firework, a sparkle and a heart: celebrate something, make a
// wish, share a memory.
const rays = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4,
    at = (r) => `${(12 + Math.cos(a) * r).toFixed(1)} ${(10 + Math.sin(a) * r).toFixed(1)}`
  return `M${at(2.3)}L${at(i % 2 ? 4.6 : 5.6)}`
}).join('')
const icon = `<svg viewBox="0 0 24 24" aria-hidden="true">
  <path fill="currentColor" d="M12 .8a9.2 9.2 0 0 1 9.2 9.2c0 5.700-5 9.300-7.900 12.700a1.700 1.700 0 0 1-2.600 0C7.800 19.300 2.800 15.700 2.800 10A9.200 9.200 0 0 1 12 .8z"/>
  <g><path d="${rays}" fill="none" stroke="var(--gold)" stroke-width="1.7" stroke-linecap="round"/></g>
  <g><path d="M12 3.9c.5 4 2 5.6 6.1 6.1-4.1.5-5.6 2.1-6.1 6.1-.5-4-2-5.6-6.1-6.1 4.1-.5 5.6-2.1 6.1-6.1z" fill="var(--gold)"/></g>
  <g><path d="m12 15.3-4.900-4.800a3.05 3.05 0 0 1 4.3-4.3l.6.6.6-.6a3.05 3.05 0 0 1 4.3 4.3z" fill="var(--gold)"/></g>
</svg>`

// A slow timer and a short move, so nothing runs between two changes.
export function liveIcon(button, resting, every = 2600) {
  button.insertAdjacentHTML('afterbegin', icon)
  const svg = button.querySelector('svg')
  let now = 0
  button.dataset.now = now
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  setInterval(() => {
    if (document.hidden || resting()) return
    button.dataset.now = now = (now + 1) % 3
    svg.animate([{ transform: 'none' }, { transform: 'translateY(-2.5px) rotate(-9deg) scale(1.08)' }, { transform: 'none' }], {
      duration: 420,
      easing: 'ease-out',
    })
  }, every)
}
