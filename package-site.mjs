import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync, rmSync } from 'node:fs'
import { extname } from 'node:path'

const types = { '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.css': 'text/css', '.js': 'text/javascript' }
const files = {}
for (const path of ['sw.js', ...readdirSync('public'), ...readdirSync('dist-sites/assets').map(name => 'assets/' + name)]) {
  const type = types[extname(path)]
  if (!type) throw Error(path)
  files['/' + path] = [type, readFileSync('dist-sites/' + path, 'base64')]
}
const page = readFileSync('dist-sites/index.html', 'utf8')
if (!page.includes('<html ')) throw Error('Missing account injection point')
const code = readFileSync('worker.mjs', 'utf8') + '\nconst page = ' + JSON.stringify(page) + '\nconst files = ' + JSON.stringify(files)
mkdirSync('dist-sites/server', { recursive: true })
// The deployment checkout supplies the existing Site identity.
if (existsSync('.openai/hosting.json')) {
  mkdirSync('dist-sites/.openai', { recursive: true })
  copyFileSync('.openai/hosting.json', 'dist-sites/.openai/hosting.json')
}
writeFileSync('dist-sites/server/index.js', code)
// Keep all app files behind the worker, with no static route around authentication.
for (const path of ['assets', 'index.html', 'sw.js', ...readdirSync('public')]) rmSync('dist-sites/' + path, { recursive: true })
