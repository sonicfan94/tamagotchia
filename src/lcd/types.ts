import type { PetSimState } from '../sim/petSim'

export type PetMood = 'content' | 'hungry' | 'messy' | 'sick' | 'sleepy'

export type PetDrawState = {
  /** Monotonic animation time in seconds */
  animT: number
  mood: PetMood
  sim: PetSimState
}
