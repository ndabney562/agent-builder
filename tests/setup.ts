import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'
import { SEEN_KEY } from '../src/flow/WelcomeBack'

// Most tests load saved progress and expect the flow, as after a same-tab reload.
// tests/flow/welcomeBack.test.tsx clears this to test the welcome-back screen.
beforeEach(() => sessionStorage.setItem(SEEN_KEY, '1'))
