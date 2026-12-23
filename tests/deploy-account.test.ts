/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

// Without the pin, `wrangler deploy` publishes to whichever Cloudflare account the machine is signed in to.
it('is pinned to its own Cloudflare account', () => {
  const raw = readFileSync(resolve(import.meta.dirname, '../wrangler.jsonc'), 'utf8')
  const config = JSON.parse(raw.replace(/^\s*\/\/.*$/gm, '')) as { account_id?: string }
  expect(config.account_id).toBe('33c477162fffc3ea380d5de5adff2eac')
})
