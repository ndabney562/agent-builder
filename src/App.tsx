import { useEffect } from 'react'
import { initAnalytics } from './analytics/track'
import { Flow } from './flow/Flow'
import { SetupProvider } from './state/SetupContext'

export default function App() {
  useEffect(() => {
    initAnalytics()
  }, [])
  return (
    <SetupProvider>
      <Flow />
    </SetupProvider>
  )
}
