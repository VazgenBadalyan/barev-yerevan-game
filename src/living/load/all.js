// The finished game is one file that has to work offline, so all stretches are
// part of it from the start. The tests have loaded every one of them by then.
export const files = import.meta.glob('../streets/*.js', { eager: true })
