// Starts `nuxt dev` on a port derived from this checkout's absolute path, so
// every checkout (main folder, each worktree) gets its own stable port.
// --strictPort makes a clash fail instead of silently moving to another port.
// --no-takeover stops a second run in the same checkout from killing the first
// (Nuxt CLI 4.1+ otherwise stops the running server and takes its port).
// Usage: node scripts/dev.mjs [--print] [extra nuxt dev args]
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
// Windows paths are case-insensitive: normalise so E:\ and e:\ hash the same.
let key = path.resolve(root)
if (process.platform === 'win32') key = key.toLowerCase()

const port = 4000 + (createHash('sha256').update(key).digest().readUInt32BE(0) % 1000)

console.log(`Dev URL: http://localhost:${port}`)

const args = process.argv.slice(2)
if (args.includes('--print')) process.exit(0)

const nuxtBin = path.join(root, 'node_modules', 'nuxt', 'bin', 'nuxt.mjs')
const child = spawn(
  process.execPath,
  [nuxtBin, 'dev', '--port', String(port), '--strictPort', '--no-takeover', ...args],
  { cwd: root, stdio: 'inherit' },
)
child.on('exit', (code, signal) => process.exit(signal ? 1 : (code ?? 0)))
