/// <reference types="node" />
import { execSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { APP_NAME } from '../src/core/constants'

const root = resolve(import.meta.dirname, '..')
const dist = resolve(root, 'dist')

describe('production build', () => {
  it('ships an installable app: manifest and service worker', () => {
    // Vitest sets NODE_ENV=test, which would make Vite build in development mode.
    execSync('npm run build', { cwd: root, stdio: 'pipe', env: { ...process.env, NODE_ENV: 'production' } })
    expect(existsSync(resolve(dist, 'sw.js'))).toBe(true)
    const manifestPath = resolve(dist, 'manifest.webmanifest')
    expect(existsSync(manifestPath)).toBe(true)

    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      name: string
      icons: { src: string; sizes: string }[]
    }
    expect(manifest.name).toBe(APP_NAME)
    expect(manifest.icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']))
    for (const icon of manifest.icons) expect(existsSync(resolve(dist, icon.src))).toBe(true)
  }, 120_000)

  it('strips the test-only breakCreature hook', () => {
    const assets = resolve(dist, 'assets')
    const withHook = readdirSync(assets).filter(
      (f) => f.endsWith('.js') && readFileSync(resolve(assets, f), 'utf8').includes('breakCreature'),
    )
    expect(withHook).toEqual([])
  })
})
