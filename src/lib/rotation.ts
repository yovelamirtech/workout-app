import type { Rotation, Workout } from './types'

// The user's calendar date (not UTC), so the day ends at local midnight
export function localDate(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Moves to the next workout (after the last one, back to the first) once the day on which
// the highlighted workout was opened is over. Until it is opened, it stays highlighted.
export function advanceRotation(rotation: Rotation, workouts: Workout[], today: string): Rotation {
  const index = workouts.findIndex((w) => w.id === rotation.workoutId)
  if (index === -1) return { workoutId: workouts[0].id, openedOn: null }
  if (rotation.openedOn === null || today <= rotation.openedOn) return rotation
  return { workoutId: workouts[(index + 1) % workouts.length].id, openedOn: null }
}

// The user picks the highlighted workout. It counts as not opened yet, even if it was opened
// today, so choosing the same workout again undoes opening it by mistake.
export function chooseWorkout(workoutId: string): Rotation {
  return { workoutId, openedOn: null }
}

// Only opening the highlighted workout counts: looking at another day changes nothing
export function markOpened(rotation: Rotation, workoutId: string, today: string): Rotation {
  if (workoutId !== rotation.workoutId || rotation.openedOn !== null) return rotation
  return { ...rotation, openedOn: today }
}
