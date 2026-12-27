// Real Armenian stations, live. Each plays from its own server and belongs to the
// station. To take one off the air, remove its line. The offline copy of the game has
// only the recorded songs.
export const stations = [
  { id: 'lav', title: 'Lav Radio', info: 'Armenian songs', site: 'https://www.lavradio.am/', url: 'https://eu.stream4cast.com/proxy/lavradio/stream' },
  { id: 'yerevan', title: 'Yerevan FM 101.9', info: 'FM from Yerevan', site: '', url: 'https://eu1.stream4cast.com/proxy/arradioi/stream' },
  { id: 'public', title: 'Հանրային ռադիո · Public Radio', info: 'News, culture and music', site: 'https://hy.armradio.am/', url: 'https://eu1.stream4cast.com/proxy/publicra/stream' },
  { id: 'xfm', title: 'XFM Radio', info: 'FM from Yerevan', site: '', url: 'https://eu.stream4cast.com/proxy/xfmradio/stream' },
  { id: 'energy', title: 'Radio Energy', info: 'FM from Yerevan', site: '', url: 'https://eu.stream4cast.com/proxy/energyfm/stream' },
  { id: 'marshall', title: 'Radio Marshall', info: 'FM from Yerevan', site: 'https://www.radiomarshall.am/', url: 'https://eu.stream4cast.com/proxy/marshallfm/stream' },
  { id: 'armenian', title: 'Armenian Radio', info: 'Pop from Yerevan', site: '', url: 'https://cast.thiff.com/proxy/laarmeni?mp=/stream' },
]
export const live = globalThis.window?.bundleFiles ? [] : stations
