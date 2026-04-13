import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { PetSimState } from '../sim/petSim'
import { cleanPet, feed, medicate, play, tickState } from '../sim/petSim'
import { loadOrCreate, savePersisted } from '../sim/storage'

type PetSimContextValue = {
  state: PetSimState
  feed: () => void
  play: () => void
  clean: () => void
  medicate: () => void
}

const PetSimContext = createContext<PetSimContextValue | null>(null)

export function PetSimProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PetSimState>(() => loadOrCreate())

  useEffect(() => {
    const id = window.setInterval(() => {
      setState((s) => tickState(s, 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    savePersisted(state)
  }, [state])

  const doFeed = useCallback(() => setState((s) => feed(s)), [])
  const doPlay = useCallback(() => setState((s) => play(s)), [])
  const doClean = useCallback(() => setState((s) => cleanPet(s)), [])
  const doMed = useCallback(() => setState((s) => medicate(s)), [])

  const value = useMemo(
    () => ({
      state,
      feed: doFeed,
      play: doPlay,
      clean: doClean,
      medicate: doMed,
    }),
    [state, doFeed, doPlay, doClean, doMed],
  )

  return <PetSimContext.Provider value={value}>{children}</PetSimContext.Provider>
}

export function usePetSim(): PetSimContextValue {
  const ctx = useContext(PetSimContext)
  if (!ctx) throw new Error('usePetSim must be used within PetSimProvider')
  return ctx
}
