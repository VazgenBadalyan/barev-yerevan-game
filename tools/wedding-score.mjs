// Pass the original Commons WebM files in the order listed below. The source
// distribution already contains the resulting audio, so this is optional.
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const tracks = [
  [
    'yard-dance',
    'Քոչարի · Tamanyan Street',
    'Benoît Prieur',
    'CC0 1.0',
    'Danse_arménienne_-_rue_Tamanian_à_Erevan_(Arménie)_en_juillet_2017.webm',
    0.082,
    96,
    95,
  ],
  [
    'wedding-ride',
    'Կոմիտասի շորոր · Cascade',
    'Avetisyan Ani',
    'CC BY-SA 4.0',
    'Komitasi_Shoror_Dance_at_Cascade.webm',
    0.54,
    40,
    94.32,
  ],
]
const sources = process.argv.slice(2)
if (sources.length !== tracks.length)
  throw Error('Supply the Tamanyan and Shoror files listed in CREDITS.md')
for (const [i, [file, title, artist, license, url, start, beats, bpm]] of tracks.entries()) {
  const duration = (beats * 60) / bpm
  const filters = [
    'highpass=f=64',
    'lowpass=f=14500',
    'equalizer=f=370:t=q:w=1.2:g=-2.4',
    'equalizer=f=2500:t=q:w=1.2:g=1.3',
    'loudnorm=I=-16:TP=-1.8:LRA=9',
    'afade=t=in:d=0.018',
    'afade=t=out:st=' + (duration - 0.056) + ':d=0.055',
  ].join(',')
  const output = fileURLToPath(new URL('../public/music/' + file + '.mp3', import.meta.url))
  const run = spawnSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-ss',
      String(start),
      '-i',
      resolve(sources[i]),
      '-map', '0:a:0',
      '-vn',
      '-t',
      String(duration),
      '-af',
      filters,
      '-ac',
      '2',
      '-ar',
      '44100',
      '-codec:a',
      'libmp3lame',
      '-b:a',
      '128k',
      '-map_metadata',
      '-1',
      '-metadata',
      'title=' + title,
      '-metadata',
      'artist=Recording by ' + artist,
      '-metadata',
      'copyright=' + license,
      '-metadata',
      'comment=Audio edit · https://commons.wikimedia.org/wiki/File:' + url,
      output,
    ],
    { stdio: 'inherit' },
  )
  if (run.status !== 0) throw Error('Audio conversion failed for ' + file)
}
