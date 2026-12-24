// Going somewhere far is a soft step, not a jump. The view you leave rushes past
// while the new place is already there behind it.
import './softly.css'

export function softly(change) {
  if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  const page = document.documentElement.classList
  page.add('going')
  const step = document.startViewTransition(change)
  // Somebody who travels again right away skips the rest of this step.
  step.ready.catch(() => {})
  step.finished.catch(() => {}).finally(() => page.remove('going'))
}
