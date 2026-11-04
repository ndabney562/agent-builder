import { useEffect } from 'react'
import { initAnalytics } from './analytics/track'
import { Flow } from './flow/Flow'
import { WelcomeBack } from './flow/WelcomeBack'
import { SetupProvider } from './state/SetupContext'

export default function App() {
  useEffect(() => {
    initAnalytics()
  }, [])
  return (
    <SetupProvider>
      <WelcomeBack>
        <Flow />
      </WelcomeBack>
    </SetupProvider>
  )
}
