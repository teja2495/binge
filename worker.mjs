function identity(headers) {
  const id = headers.get('oai-authenticated-user-id')
  const email = headers.get('oai-authenticated-user-email')
  if (!id || !email) return null
  let name = headers.get('oai-authenticated-user-full-name') || ''
  if (headers.get('oai-authenticated-user-full-name-encoding') === 'percent-encoded-utf-8') {
    try { name = decodeURIComponent(name) } catch { name = '' }
  }
  return { id, name: name.trim() || email.split('@')[0] }
}

export default {
  fetch(request) {
    const url = new URL(request.url)
    const path = url.pathname
    const user = identity(request.headers)
    const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }
    // Browsers may fetch installation metadata without credentials.
    const metadata = path === '/manifest.webmanifest' || path.endsWith('.png')
    if (!user && !(metadata && Object.hasOwn(files, path))) {
      if (path === '/session' || path === '/sw.js' || path.startsWith('/assets/') || path === '/favicon.svg') {
        return new Response(null, { status: 401, headers })
      }
      const target = path.startsWith('//') ? '/' : path + url.search
      headers.Location = '/signin-with-chatgpt?return_to=' + encodeURIComponent(target)
      return new Response(null, { status: 302, headers })
    }
    if (path === '/session') return Response.json({ id: user.id }, { headers })
    if (Object.hasOwn(files, path)) {
      const [mime, data] = files[path]
      headers['Content-Type'] = mime
      return new Response(Uint8Array.from(atob(data), c => c.charCodeAt(0)), { headers })
    }
    if (path.startsWith('/assets/')) return new Response(null, { status: 404, headers })
    headers['Content-Type'] = 'text/html; charset=utf-8'
    const attr = encodeURIComponent(JSON.stringify(user))
    return new Response(page.replace('<html ', '<html data-account="' + attr + '" '), { headers })
  },
}
