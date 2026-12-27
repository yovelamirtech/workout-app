export type ExerciseType = 'weight' | 'cardio'

export interface Exercise {
  id: string
  name: string // Hebrew display name
  type: ExerciseType
  englishName?: string // shown under the name, to help find the exercise
}

// 'other' is a machine-specific number (e.g. a plate or pin number), shown without a unit
export type WeightUnit = 'kg' | 'lb' | 'other'

// The weight to use on one machine for an exercise. Several machines (cable, plate-loaded,
// dumbbells...) can do the same exercise; each keeps its own numbers and unit.
export interface MachineEntry {
  machine: string // user-entered name, may be empty
  weight: number // 0 = not set yet
  unit: WeightUnit
}

export interface CardioPlan {
  speedKmh: number // 0 = not set
  inclinePct: number // 0 = not set
}

// What to use for an exercise. Plans belong to the exercise, not to a workout:
// an exercise that is in several workouts has one plan, shown and edited in all of them.
export interface ExercisePlan {
  machines: MachineEntry[] // weight exercises
  cardio?: CardioPlan // cardio exercises
}

export type Plans = Record<string, ExercisePlan> // by exercise id; missing = not set yet

export interface SetsTarget {
  kind: 'sets'
  sets: number // rounds, in a superset
  minReps: number
  maxReps: number
  restSec: number // between sets (or rounds)
  restAfterSec?: number // before the next exercise; omitted when there is nothing to wait for
}

// Cardio by time; can start right after the previous exercise
export interface DurationTarget {
  kind: 'duration'
  minutes: number
}

export type ExerciseTarget = SetsTarget | DurationTarget

export interface WorkoutExercise {
  exerciseId: string
  target?: ExerciseTarget // only in the default workouts
  // Neighbours with the same number are done back to back, and share the same target
  superset?: number
}

export interface Workout {
  id: string
  name: string // e.g. "יום 1: חזה, גב, כתפיים"
  // The default workouts can't be renamed or deleted and their exercise list is fixed
  builtIn: boolean
  exercises: WorkoutExercise[]
}

// Which default workout is highlighted on the home screen
export interface Rotation {
  workoutId: string
  openedOn: string | null // local date (YYYY-MM-DD) it was first opened, null = not yet
}
