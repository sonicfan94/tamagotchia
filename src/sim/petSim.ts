export type PetSimState = {
  hunger: number
  happy: number
  clean: number
  sick: boolean
  tickCount: number
  /** wall time ms of last processed tick (for catch-up) */
  lastRealMs: number
}

export const DEFAULT_STATE: PetSimState = {
  hunger: 78,
  happy: 72,
  clean: 80,
  sick: false,
  tickCount: 0,
  lastRealMs: Date.now(),
}

export function createInitialState(): PetSimState {
  return { ...DEFAULT_STATE, lastRealMs: Date.now() }
}

export function tickState(prev: PetSimState, secondsElapsed: number): PetSimState {
  if (secondsElapsed <= 0) return prev

  let { hunger, happy, clean, sick } = prev
  const rate = secondsElapsed

  hunger = clamp(hunger - 1.8 * rate, 0, 100)
  happy = clamp(happy - 1.1 * rate, 0, 100)
  clean = clamp(clean - 0.9 * rate, 0, 100)

  if (clean < 28 || hunger < 18) {
    sick = true
  }
  if (sick && clean > 55 && hunger > 45) {
    sick = false
  }

  if (sick) {
    happy = clamp(happy - 2.4 * rate, 0, 100)
    hunger = clamp(hunger - 0.9 * rate, 0, 100)
  }

  return {
    ...prev,
    hunger,
    happy,
    clean,
    sick,
    tickCount: prev.tickCount + Math.floor(secondsElapsed),
    lastRealMs: Date.now(),
  }
}

export function feed(prev: PetSimState): PetSimState {
  return { ...prev, hunger: clamp(prev.hunger + 28, 0, 100) }
}

export function play(prev: PetSimState): PetSimState {
  return { ...prev, happy: clamp(prev.happy + 22, 0, 100), hunger: clamp(prev.hunger - 4, 0, 100) }
}

export function cleanPet(prev: PetSimState): PetSimState {
  return { ...prev, clean: clamp(prev.clean + 30, 0, 100) }
}

export function medicate(prev: PetSimState): PetSimState {
  if (!prev.sick) return prev
  return { ...prev, sick: false, happy: clamp(prev.happy + 8, 0, 100) }
}

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n))
}
