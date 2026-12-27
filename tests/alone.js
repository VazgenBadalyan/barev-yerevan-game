import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

// Runs one file of the game without a browser. `instead` has what takes the place of the
// files that need one, by name: { engine: { damp }, sound: { chime } }.
let count = 0
export async function alone(file, instead) {
  const key = 'alone' + ++count
  globalThis[key] = instead
  const name = (path) => path.replace(/^\.\/|\.js$/g, '')
  const { outputFiles: [{ text }] } = await build({
    entryPoints: [fileURLToPath(new URL('../src/' + file, import.meta.url))],
    bundle: true, write: false, format: 'esm', logLevel: 'error',
    plugins: [{
      name: 'instead',
      setup(work) {
        work.onResolve({ filter: /^\.\// }, ({ path }) => (Object.hasOwn(instead, name(path)) ? { path: name(path), namespace: 'instead' } : undefined))
        work.onLoad({ filter: /./, namespace: 'instead' }, ({ path }) => ({ contents: `module.exports = globalThis.${key}[${JSON.stringify(path)}]` }))
      },
    }],
  })
  return import('data:text/javascript;base64,' + Buffer.from(text).toString('base64'))
}
