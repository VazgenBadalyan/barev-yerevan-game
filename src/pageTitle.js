// Preserve the title supplied by the standalone and hosted HTML shells.
const gameTitle = globalThis.document?.title || 'Barev, Yerevan!'
export function pageTitle(place) {
  document.title = place ? gameTitle + ' · ' + place : gameTitle
}
