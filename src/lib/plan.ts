import type {
  CardioPlan,
  Exercise,
  ExercisePlan,
  ExerciseType,
  MachineEntry,
  WeightUnit,
  Workout,
  WorkoutExercise,
} from './types'

const UNIT_LABELS: Record<WeightUnit, string> = { kg: 'ק״ג', lb: 'פאונד', other: '' }

// "40 ק״ג", "90 פאונד", or just "7" for a machine-specific number
export function formatWeight(weight: number, unit: WeightUnit): string {
  return `${weight} ${UNIT_LABELS[unit]}`.trim()
}

// "כבל: 40 ק״ג", "40 ק״ג" without a name, "כבל: —" without a weight
export function formatMachine(entry: MachineEntry): string {
  const weight = entry.weight > 0 ? formatWeight(entry.weight, entry.unit) : '—'
  return entry.machine ? `${entry.machine}: ${weight}` : weight
}

// "מהירות 5.5 קמ״ש · שיפוע 12%", or null when nothing is set
export function formatCardio(cardio: CardioPlan | undefined): string | null {
  if (!cardio) return null
  const parts = [
    cardio.speedKmh > 0 && `מהירות ${cardio.speedKmh} קמ״ש`,
    cardio.inclinePct > 0 && `שיפוע ${cardio.inclinePct}%`,
  ].filter((part) => part !== false)
  return parts.length > 0 ? parts.join(' · ') : null
}

export function emptyMachineEntry(): MachineEntry {
  return { machine: '', weight: 0, unit: 'kg' }
}

// Trims names and drops rows left completely empty (no name and no weight)
export function cleanMachines(entries: MachineEntry[]): MachineEntry[] {
  return entries
    .map((entry) => ({ ...entry, machine: entry.machine.trim() }))
    .filter((entry) => entry.machine !== '' || entry.weight > 0)
}

export function emptyPlan(): ExercisePlan {
  return { machines: [] }
}

// "60 שנ׳", "90 שנ׳", "2 דק׳"
export function formatRest(seconds: number): string {
  return seconds >= 120 && seconds % 60 === 0 ? `${seconds / 60} דק׳` : `${seconds} שנ׳`
}

// Splits a list into single exercises and supersets (neighbours with the same superset number)
export function groupSupersets<T extends Pick<WorkoutExercise, 'superset'>>(items: T[]): T[][] {
  const groups: T[][] = []
  for (const item of items) {
    const last = groups.at(-1)
    if (last && item.superset !== undefined && last[0].superset === item.superset) last.push(item)
    else groups.push([item])
  }
  return groups
}

// An exercise appears at most once in a workout
export function addExerciseToWorkout(workout: Workout, exerciseId: string): Workout {
  if (workout.exercises.some((item) => item.exerciseId === exerciseId)) return workout
  return { ...workout, exercises: [...workout.exercises, { exerciseId }] }
}

export function removeExerciseFromWorkout(workout: Workout, exerciseId: string): Workout {
  return { ...workout, exercises: workout.exercises.filter((item) => item.exerciseId !== exerciseId) }
}

// Moves an exercise one place up (-1) or down (1); does nothing at the edges
export function moveExerciseInWorkout(workout: Workout, exerciseId: string, direction: -1 | 1): Workout {
  const from = workout.exercises.findIndex((item) => item.exerciseId === exerciseId)
  const to = from + direction
  if (from === -1 || to < 0 || to >= workout.exercises.length) return workout
  const exercises = [...workout.exercises]
  ;[exercises[from], exercises[to]] = [exercises[to], exercises[from]]
  return { ...workout, exercises }
}

export function createWorkout(name: string): Workout {
  return { id: crypto.randomUUID(), name: name.trim(), builtIn: false, exercises: [] }
}

export function createExercise(name: string, type: ExerciseType): Exercise {
  return { id: crypto.randomUUID(), name: name.trim(), type }
}
