import { existsSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import { cardCovers } from './tools/card-covers.mjs'
import { languages } from './tools/languages.mjs'
import { countingPlace } from './tools/counting.mjs'
import { localWishes } from './server/local.mjs'
import { firstWishDrafts } from './server/drafts.mjs'
import { highlightReview } from './server/review.mjs'
import { translations } from './server/translations.mjs'
// Where shared wishes live. `npm run dev` brings its own server. A build without
// YEREVAN_WISHES has no shared wishes and asks no server for anything.
const wishes = process.env.YEREVAN_WISHES || ''
if (wishes && !/^(https:\/\/[^\s"'<>?#]+|\/[a-z]+)$/.test(wishes)) throw new Error('YEREVAN_WISHES must be an https address or a path such as /wishes')
export default defineConfig(({ command, isPreview }) => ({
  base: './',
  plugins: [cardCovers(), localWishes(), highlightReview(), translations(), firstWishDrafts()],
  // The contributor edition works without the portrait supplied for the player edition.
  define: {
    'import.meta.env.WISHES': JSON.stringify(wishes || (command === 'serve' && !isPreview ? '/wishes' : '')),
    'import.meta.env.LANGUAGES': JSON.stringify(languages((command === 'serve' && !isPreview) || undefined)),
    // Visits are counted only on a released site that was given a key.
    'import.meta.env.COUNTING': JSON.stringify(command === 'build' ? countingPlace({ ...loadEnv('production', process.cwd(), 'YEREVAN_'), ...process.env }) : null),
    'import.meta.env.ARTIST_PORTRAIT': JSON.stringify(existsSync('public/textures/street-artist.jpg')),
    'import.meta.env.HOST_PORTRAIT': JSON.stringify(existsSync('public/textures/armen.png')),
  },
  // Without this, starting up reads every saved page in previews, work and release.
  optimizeDeps: { entries: ['index.html'] },
  server: {
    watch: {
      ignored: ['**/work/**', '**/output/**', '**/.playwright-cli/**', '**/dist/**', '**/release/**', '**/previews/**', '**/Play Yerevan.html'],
    },
  },
  build: {
    // Small files travel inside the page. The alphabets few visitors need stay
    // outside: the browser fetches one when such a letter first appears.
    assetsInlineLimit: (path, content) => content.length < 100000 && !/inter-(?!latin-wght)/.test(path),
    chunkSizeWarningLimit: 1000,
  },
}))
