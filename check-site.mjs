import assert from 'node:assert/strict'
import worker from './dist-sites/server/index.js'
const get = (path, headers) => worker.fetch(new Request('https://example.org' + path, { headers }))
const auth = { 'oai-authenticated-user-id': 'test', 'oai-authenticated-user-email': 'sample@example.org', 'oai-authenticated-user-full-name': 'A%20%22%3E%3Ctest', 'oai-authenticated-user-full-name-encoding': 'percent-encoded-utf-8' }
for (const path of ['/', '/index.html', '/shows/42']) {
  assert.equal(get(path).headers.get('location'), '/signin-with-chatgpt?return_to=' + encodeURIComponent(path))
  const html = await get(path, auth).text()
  assert.equal(JSON.parse(decodeURIComponent(html.match(/data-account="([^"]+)"/)[1])).name, 'A "><test')
  const asset = html.match(/src="(\/assets\/[^"]+)"/)[1]
  assert.equal(get(asset).status, 401)
  assert.equal(get(asset, auth).status, 200)
}
assert.equal(get('/session').status, 401)
assert.equal(get('/', auth).headers.get('cache-control'), 'private, no-store')
assert.match(await get('/', auth).text(), /rel="manifest" crossorigin="use-credentials"/)
assert.deepEqual(await get('/session', auth).json(), { id: 'test' })
const manifest = await get('/manifest.webmanifest').json()
for (const icon of manifest.icons) assert.equal(get(icon.src).headers.get('content-type'), 'image/png')
assert.equal(get('/sw.js').status, 401)
const script = await get('/sw.js', auth).text()
const paths = JSON.parse(script.match(/const FILES = (.+)/)[1])
assert.ok(paths.length)
for (const path of paths) {
  const result = get(path, auth)
  assert.equal(result.status, 200)
  assert.ok(!result.headers.get('content-type').includes('html'))
  assert.notEqual(path, '/session')
}
