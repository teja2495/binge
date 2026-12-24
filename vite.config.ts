import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const pathTo = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/** Writes /sw.js with the list of built files. Its version changes whenever any of them does. */
function serviceWorker(): Plugin {
  let sites = false
  return {
    name: 'binge-service-worker',
    apply: 'build',
    configResolved(config) {
      sites = config.mode === 'sites'
    },
    transformIndexHtml(html) {
      return sites ? html.replace('rel="manifest"', 'rel="manifest" crossorigin="use-credentials"') : html
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const source = readFileSync(pathTo('./src/features/install/serviceWorker.js'), 'utf8')
        const hash = createHash('sha256').update(source)
        const files: string[] = sites ? [] : ['/']
        hash.update(JSON.stringify(files))
        for (const name of Object.keys(bundle).sort()) {
          const file = bundle[name]!
          hash.update(name).update(file.type === 'chunk' ? file.code : file.source)
          if (name !== 'index.html') files.push(`/${name}`)
        }
        for (const name of readdirSync(pathTo('./public')).sort()) {
          if (name.startsWith('.')) continue
          hash.update(name).update(readFileSync(pathTo(`./public/${name}`)))
          files.push(`/${name}`)
        }
        const version = hash.digest('hex').slice(0, 12)
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: `const VERSION = '${version}'\nconst FILES = ${JSON.stringify(files)}\n${source}`,
        })
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  resolve: {
    alias: { '@': pathTo('./src') },
  },
  server: { port: 5180 },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
