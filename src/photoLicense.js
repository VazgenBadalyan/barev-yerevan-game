// The free licences a photo on a highlight may have, and where each one is
// explained. Wikimedia Commons names them the same way.
const terms = /^CC (BY|BY-SA) (\d\.\d)$/
export const isFree = (name) => name === 'Public domain' || name === 'CC0' || terms.test(name)
export function licenseLink(name) {
  if (name === 'CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/'
  const [, kind, version] = terms.exec(name) || []
  return kind ? `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/` : ''
}
