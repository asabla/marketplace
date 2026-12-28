import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const json = path => JSON.parse(readFileSync(path, 'utf8'))

function catalogue(path) {
  const { name, plugins } = json(join(root, path))
  assert.equal(name, 'asabla')
  assert.ok(plugins.length > 0, 'Empty marketplace')
  const sources = new Map()
  for (const plugin of plugins) {
    const { name, source } = plugin
    assert.match(name, /^[a-z0-9][a-z0-9-]*$/)
    assert.ok(!sources.has(name), 'Duplicate plugin ' + name)
    assert.match(source.url, /^https:\/\/github\.com\/asabla\/[\w.-]+\.git$/)
    assert.ok(source.ref || source.sha, 'Specify a revision for ' + name)
    if (source.source === 'git-subdir') {
      assert.match(source.path, /^[\w-]+(\/[\w-]+)*$/)
    } else {
      assert.equal(source.source, 'url')
    }
    sources.set(name, source)
  }
  return sources
}

const plugins = catalogue('.agents/plugins/marketplace.json')
assert.deepEqual(plugins, catalogue('.claude-plugin/marketplace.json'),
  'Both clients must use the same plugin names and Git sources')

// Exercise the real installers without registering anything in the user's profile.
const home = mkdtempSync(join(tmpdir(), 'asabla-'))
const env = {
  ...process.env, HOME: home, TMPDIR: join(home, 'tmp'), CODEX_HOME: join(home, 'codex'),
  CLAUDE_CONFIG_DIR: join(home, 'claude'), CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
  DISABLE_AUTOUPDATER: '1', GIT_TERMINAL_PROMPT: '0',
}
function run(client, ...args) {
  return execFileSync(client, ['plugin', ...args], {
    cwd: home, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
  })
}

try {
  mkdirSync(env.TMPDIR)
  mkdirSync(env.CODEX_HOME)
  mkdirSync(env.CLAUDE_CONFIG_DIR)
  run('claude', 'validate', root, '--strict')
  for (const client of ['codex', 'claude']) run(client, 'marketplace', 'add', root)
  for (const [name, source] of plugins) {
    const id = name + '@asabla'
    console.log('Installing', id)
    run('codex', 'add', id)
    run('claude', 'install', id)
    const installed = JSON.parse(run('claude', 'list', '--json')).find(p => p.id === id)
    assert.ok(installed?.enabled, id)
    run('claude', 'validate', installed.installPath, '--strict')
    const claude = json(join(installed.installPath, '.claude-plugin/plugin.json'))
    const codex = json(join(env.CODEX_HOME, 'plugins/cache/asabla', name, installed.version, 'plugin.json'))
    for (const manifest of [claude, codex]) {
      assert.equal(manifest.name, name)
      assert.equal(manifest.version, installed.version)
      assert.equal(manifest.repository, source.url.slice(0, -4))
    }
    console.log('Verified', id, installed.version)
  }
} finally {
  rmSync(home, { recursive: true, force: true })
}
