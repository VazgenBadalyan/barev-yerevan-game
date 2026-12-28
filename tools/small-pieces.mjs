// The whole city is one script, and 6.5 MB of it are tables of houses, shops and trees
// that stand outside any function. When Safari meets a loop there, it turns all of it
// into machine code, though it runs only once. That took more than 100 MB of an
// iPhone's memory. So in the built game each of these loops gets a small function of
// its own, and the tables are only read.
import { parseAst } from 'rollup/parseAst'

const loop = /^(For|ForIn|ForOf|While|DoWhile)Statement$/
const own = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression|ClassBody)$/
// A loop that waits, or that jumps to a place outside, has to stay.
function stays(node) {
  if (own.test(node.type)) return false
  if (node.type === 'AwaitExpression' || node.await) return true
  if (old(node) && node.declarations.some((q) => q.id.type !== 'Identifier')) return true
  if ((node.type === 'BreakStatement' || node.type === 'ContinueStatement') && node.label) return true
  return inside(node).some(stays)
}
const old = (node) => node.type === 'VariableDeclaration' && node.kind === 'var'
// What is made with "var" in a loop is also there after it. So the names are made
// outside, and the loop only fills them.
function olds(node, head = false, list = []) {
  if (own.test(node.type)) return list
  if (old(node)) list.push({ node, head })
  for (const q of inside(node)) olds(q, (node.type === 'ForInStatement' || node.type === 'ForOfStatement') && q === node.left, list)
  return list
}
function wrapped(code, node) {
  const names = new Set()
  let out = '',
    at = node.start
  for (const { node: q, head } of olds(node).sort((a, b) => a.node.start - b.node.start)) {
    for (const { id } of q.declarations) names.add(id.name)
    const filled = head ? [q.declarations[0].id] : q.declarations.filter((d) => d.init)
    out += code.slice(at, q.start)
    out += filled.map((d) => code.slice(d.start, d.end)).join(',') + (!head && code[q.end - 1] === ';' ? ';' : '')
    at = q.end
  }
  return `{${names.size ? `var ${[...names]};` : ''}(()=>{${out}${code.slice(at, node.end)}})()}`
}
function inside(node) {
  const list = []
  for (const key in node) for (const q of [node[key]].flat()) if (q && typeof q.type === 'string') list.push(q)
  return list
}
export function smallPieces(code) {
  const loops = [],
    left = []
  // Only the outermost loops: the ones inside go along.
  ;(function look(node) {
    if (own.test(node.type)) return
    if (loop.test(node.type)) return void (stays(node) ? left : loops).push(node)
    for (const q of inside(node)) look(q)
  })(parseAst(code))
  let out = '',
    at = 0
  for (const node of loops.sort((a, b) => a.start - b.start)) {
    out += code.slice(at, node.start) + wrapped(code, node)
    at = node.end
  }
  return { code: out + code.slice(at), moved: loops.length, left: left.map((q) => code.slice(q.start, q.start + 90)) }
}
// Letters outside the first 256 make Safari keep the script with two bytes for each of
// its letters, 23 MB instead of 12. Written as numbers they mean the same.
export const plainLetters = (code) =>
  code.replace(/[^\x00-\x7f]/g, (q) => '\\u' + q.charCodeAt(0).toString(16).padStart(4, '0'))

export const lightScript = () => ({
  name: 'light-script',
  apply: 'build',
  // After the code has been made short, but before its file gets a name. The name is made
  // from what is in the file, and browsers keep a file for a year: a change here has to
  // give the script another name, or people who played before would never get it.
  renderChunk: {
    order: 'post',
    handler(code, { fileName }) {
      const small = smallPieces(code)
      if (small.left.length) this.warn(`${small.left.length} loops stay outside a function in ${fileName}: ${small.left[0]}`)
      return { code: plainLetters(small.code), map: null }
    },
  },
})
