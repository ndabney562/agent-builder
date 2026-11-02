import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import type { ReactNode } from 'react'
import { newSetup } from '../core/constants'
import type { Setup } from '../core/types'
import { loadSetup, saveSetup } from './persist'
import { reducer } from './reducer'
import type { Action } from './reducer'

interface SetupContextValue {
  setup: Setup
  dispatch: (a: Action) => void
  storageOk: boolean
}

const SetupContext = createContext<SetupContextValue | null>(null)

function isPristine(s: Setup): boolean {
  return JSON.stringify(s) === JSON.stringify(newSetup())
}

export function SetupProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => loadSetup())
  const [setup, dispatch] = useReducer(reducer, initial.setup ?? newSetup())
  const [storageOk, setStorageOk] = useState(initial.storageOk)

  useEffect(() => {
    if (isPristine(setup)) return
    setStorageOk(saveSetup(setup))
  }, [setup])

  const value = useMemo(() => ({ setup, dispatch, storageOk }), [setup, storageOk])
  return <SetupContext.Provider value={value}>{children}</SetupContext.Provider>
}

export function useSetup(): SetupContextValue {
  const ctx = useContext(SetupContext)
  if (!ctx) throw new Error('useSetup must be used inside a SetupProvider')
  return ctx
}
