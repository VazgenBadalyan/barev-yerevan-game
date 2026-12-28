// The portraits of real people. They are private and never in the public project. Whoever
// makes the live version has them in public/textures and sets YEREVAN_APPROVED_PORTRAITS=1.
import { existsSync } from 'node:fs'
export const supplied = ['street-artist.jpg', 'armen.png']
// A live version must not go out with strangers in their places.
export function checkPortraits(approved, folder, here = existsSync) {
  const missing = approved ? supplied.filter((name) => !here(folder + name)) : []
  if (missing.length) throw new Error('The real faces are missing: ' + missing.join(', ') + '. Put them into public/textures and build again.')
}
