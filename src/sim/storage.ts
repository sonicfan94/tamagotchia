import type { PetSimState } from './petSim'
import { createInitialState, tickState } from './petSim'

const STORAGE_KEY = 'tamagotchia_pet_v1'

export type PersistedPet = Pick<
  PetSimState,
  'hunger' | 'happy' | 'clean' | 'sick' | 'tickCount'
> & {
  lastRealMs: number
}

export function loadPersisted(): PetSimState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const p = JSON.parse(raw) as PersistedPet
    if (
      typeof p.hunger !== 'number' ||
      typeof p.happy !== 'number' ||
      typeof p.clean !== 'number' ||
      typeof p.sick !== 'boolean' ||
      typeof p.tickCount !== 'number' ||
      typeof p.lastRealMs !== 'number'
    ) {
      return null
    }
    const base: PetSimState = {
      hunger: p.hunger,
      happy: p.happy,
      clean: p.clean,
      sick: p.sick,
      tickCount: p.tickCount,
      lastRealMs: p.lastRealMs,
    }
    const elapsedSec = Math.max(0, (Date.now() - p.lastRealMs) / 1000)
    const offlineTicks = Math.min(3600, elapsedSec)
    return tickState(base, offlineTicks)
  } catch {
    return null
  }
}

export function savePersisted(state: PetSimState): void {
  const payload: PersistedPet = {
    hunger: state.hunger,
    happy: state.happy,
    clean: state.clean,
    sick: state.sick,
    tickCount: state.tickCount,
    lastRealMs: Date.now(),
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    /* ignore quota */
  }
}

export function loadOrCreate(): PetSimState {
  return loadPersisted() ?? createInitialState()
}
