import test from 'node:test'
import assert from 'node:assert/strict'
import { inspect } from '../scripts/check.mjs'

const revision = 'a'.repeat(40)
const file = 'pstack/skills/fix/SKILL.md'
const source = { revision, root: 'pstack/skills/', watch: { [file]: 'debug-runtime' } }
function tree(paths, sha = revision) {
  return { sha, truncated: false, tree: Object.entries(paths).map(([path, sha]) =>
    ({ type: 'blob', mode: '100644', path, sha })) }
}
const files = { [file]: '1', 'pstack/LICENSE': '2', 'pstack/skills/old/SKILL.md': '3' }
const check = head => inspect('cursor/plugins', source, (_, ref) => ref === 'HEAD' ? head : tree(files))
const next = 'b'.repeat(40)

test('ignores unrelated commits, including skills outside pstack', () => {
  assert.deepEqual(check(tree({ ...files, 'other/SKILL.md': '4' }, next)).changes, [])
})
test('reports mapped edits, license drift and catalog moves', () => {
  const result = check(tree({ [file]: '5', 'pstack/LICENSE': '6', 'pstack/skills/new/SKILL.md': '3' }, next))
  assert.deepEqual(result.changes.map(c => [c.target, c.status]), [
    ['debug-runtime','changed'], ['licensing','changed'], ['catalog','removed'], ['catalog','added']
  ])
})
test('distinguishes removal from an incomplete or invalid baseline', () => {
  assert.equal(check(tree({ 'pstack/LICENSE': '2' }, next)).changes[0].status, 'missing')
  assert.throws(() => check({ ...tree(files), truncated: true }), /Incomplete/)
  assert.throws(() => check(tree({})), /Missing reviewed/)
  assert.throws(() => inspect('cursor/plugins', source, () => tree(files, next)), /mismatched/)
})
