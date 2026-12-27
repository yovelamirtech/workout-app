import { defaultWorkouts } from '../data/defaultWorkouts'
import type { Exercise, Plans, Rotation, Workout } from './types'

// The only module that touches localStorage, so it can be swapped later (e.g. for sync).
// Older data (`workout-log:v1`, `workout-plan:v1`) is not read: the new plan starts from scratch.
export const STORAGE_KEY = 'workout-plan:v2'

export interface AppData {
  workouts: Workout[]
  customExercises: Exercise[] // added by the user, next to the default exercises
  plans: Plans
  rotation: Rotation
}

function initialData(): AppData {
  return {
    workouts: structuredClone(defaultWorkouts),
    customExercises: [],
    plans: {},
    rotation: { workoutId: defaultWorkouts[0].id, openedOn: null },
  }
}

export function loadData(): AppData {
  const initial = initialData()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initial
    const data = JSON.parse(raw) as Partial<AppData> | null
    if (!Array.isArray(data?.workouts) || !Array.isArray(data.customExercises) || !data.plans) return initial
    return {
      // The default workouts can't be edited in the app, so they always come from the code
      workouts: [...initial.workouts, ...data.workouts.filter((w) => !w.builtIn)],
      customExercises: data.customExercises,
      plans: data.plans,
      rotation: data.rotation ?? initial.rotation,
    }
  } catch {
    return initial
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}
