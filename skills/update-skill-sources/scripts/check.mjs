import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const sha = /^[0-9a-f]{40}$/

function fetchTree(repo, ref) {
  const response = execFileSync('gh', ['api', '--hostname', 'github.com',
    `repos/${repo}/git/trees/${ref}?recursive=1`], { encoding: 'utf8', maxBuffer: 32 << 20 })
  return JSON.parse(response)
}

function index(tree, ref) {
  if (tree.truncated !== false || !sha.test(tree.sha) || (ref !== 'HEAD' && tree.sha !== ref))
    throw new Error('Incomplete or mismatched GitHub tree')
  return new Map(tree.tree.filter(f => f.type === 'blob' && f.mode === '100644').map(f => [f.path, f.sha]))
}

export function inspect(repo, { revision, root, watch }, fetch = fetchTree) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !sha.test(revision) || !root.endsWith('/') || !Object.keys(watch).length)
    throw new Error('Invalid source declaration')
  const current = fetch(repo, 'HEAD')
  const after = index(current, 'HEAD')
  const before = revision === current.sha ? after : index(fetch(repo, revision), revision)
  const changes = []
  const license = root.replace(/skills\/$/, 'LICENSE')
  for (const [path, target] of Object.entries({ ...watch, [license]: 'licensing' })) {
    if (!before.has(path)) throw new Error(`Missing reviewed file: ${repo}/${path}`)
    if (before.get(path) !== after.get(path))
      changes.push({ path, target, status: after.has(path) ? 'changed' : 'missing' })
  }
  for (const path of new Set([...before.keys(), ...after.keys()])) {
    if (path.startsWith(root) && path.endsWith('/SKILL.md') && !Object.hasOwn(watch, path)
        && before.has(path) !== after.has(path))
      changes.push({ path, target: 'catalog', status: after.has(path) ? 'added' : 'removed' })
  }
  return { repo, revision, candidate: current.sha, changes }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sources = JSON.parse(readFileSync('external-sources.json', 'utf8'))
  for (const [repo, source] of Object.entries(sources)) {
    try {
      const result = inspect(repo, source)
      console.log(JSON.stringify(result, null, 2))
      if (result.changes.length && !process.exitCode) process.exitCode = 2
    } catch (error) {
      console.error(repo, error.message)
      process.exitCode = 1
    }
  }
}
