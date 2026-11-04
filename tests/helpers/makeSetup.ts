import { newSetup } from '../../src/core/constants'
import type { Setup } from '../../src/core/types'

export function makeSetup(overrides: Partial<Setup> = {}): Setup {
  return {
    ...newSetup(),
    step: 7,
    furthestStep: 7,
    stage: 'grown',
    app: 'chatgpt',
    body: 'blob',
    name: 'Juno',
    ...overrides,
  }
}
