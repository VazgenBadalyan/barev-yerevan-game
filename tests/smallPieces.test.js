import { test } from 'node:test'
import assert from 'node:assert/strict'
import { plainLetters, smallPieces } from '../tools/small-pieces.mjs'

// Runs both and compares what is left afterwards.
const same = (code, names) => {
  const small = smallPieces(code)
  const run = (text) => new Function(text + `\nreturn JSON.stringify([${names}])`)()
  assert.equal(run(small.code), run(code), small.code)
  return small
}
test('loops outside a function get one of their own and do the same', () => {
  assert.equal(same('const a=[];for(let i=0;i<4;i++)a.push(i);for(const q of [5,6]){if(q>5)continue;a.push(q)}', 'a').moved, 2)
  same('let n=0;while(n<9)n+=2;do n--;while(n>3)', 'n')
  same('const a=[];if(a.length)for(const q of [1])a.push(q);else for(const q of [2])a.push(q)', 'a')
  same('const a=[];{const b=3;for(let i=0;i<b;i++)for(let j=0;j<b;j++)a.push(i*j)}', 'a')
})
test('names made with var are there after the loop', () => {
  assert.equal(same('for(var i=0,k;i<8;++i){var m=i*2;var z}for(var j in {x:1,y:2});', 'i,j,m,k??null,z??null').moved, 2)
  same('var t=[];for(var i=0;i<3;++i)t[i]=8;for(var i=3;i<5;++i)t[i]=9', 't,i')
  same('var o=[];for(var q of [1,2]){for(var r=0;r<q;r++)o.push(()=>{var i=q;return i})}var p=o.map(f=>f())', 'o.length,p,q,r')
})
test('loops that wait or jump out stay, and functions are not touched', () => {
  const code = 'for(const q of [1])await q;for await(const q of []);function f(){for(const q of [1])g(q)}'
  const small = smallPieces(code)
  assert.equal(small.code, code)
  assert.equal(small.left.length, 2)
  assert.equal(smallPieces('a:{for(;;){break a}}').moved, 0)
})
test('letters written as numbers mean the same', () => {
  const code = 'return ["Բարև, Երևան","Привет 👋",`é${1}ß`,/[Ա-ֆ]+/.exec("ab Բարև").index]'
  const plain = plainLetters(code)
  assert.match(plain, /^[\x00-\x7f]*$/)
  assert.deepEqual(new Function(plain)(), new Function(code)())
})
