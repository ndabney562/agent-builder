import { newSetup } from '../../src/core/constants'
import type { Setup } from '../../src/core/types'

export function makeSetup(overrides: Partial<Setup> = {}): Setup {
  return {
    ...newSetup(),
    step: 9,
    furthestStep: 9,
    stage: 'grown',
    app: 'chatgpt',
    body: 'blob',
    job: 'meal-planner',
    name: 'Juno',
    ...overrides,
  }
}
