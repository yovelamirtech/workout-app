import type { Exercise, SetsTarget, Workout, WorkoutExercise } from '../lib/types'

export const defaultExercises: Exercise[] = [
  // Chest, back, shoulders
  { id: 'bench-press', name: 'לחיצת חזה', type: 'weight' },
  { id: 'incline-press', name: 'לחיצת חזה בשיפוע', type: 'weight' },
  { id: 'lat-pulldown', name: 'פולי עליון', type: 'weight' },
  { id: 'lat-pulldown-other-grip', name: 'פולי עליון באחיזה אחרת', type: 'weight' },
  { id: 'machine-row', name: 'חתירה במכונה', type: 'weight' },
  { id: 'machine-fly', name: 'פרפר', type: 'weight' },
  { id: 'rear-delt-fly', name: 'פרפר הפוך', type: 'weight' },
  { id: 'straight-arm-pulldown', name: 'משיכה בידיים ישרות למותניים', type: 'weight' },
  { id: 'shoulder-press', name: 'לחיצת כתפיים', type: 'weight' },
  { id: 'lateral-raise', name: 'כתף צדדית', type: 'weight' },
  { id: 'cable-lateral-raise', name: 'כתף צדדית בכבל', type: 'weight' },
  { id: 'cable-rear-delt', name: 'כתף אחורית בכבל', type: 'weight' },
  { id: 'incline-walk', name: 'הליכה בשיפוע', type: 'cardio' },
  // Legs, arms, abs
  { id: 'squat', name: 'סקוואט (או מכונת האק סקוואט)', type: 'weight' },
  { id: 'leg-press', name: 'לחיצת רגליים', type: 'weight' },
  { id: 'leg-extension', name: 'פשיטת ברכיים', type: 'weight' },
  { id: 'leg-curl', name: 'כפיפת ברכיים בישיבה', type: 'weight' },
  { id: 'calf-raise', name: 'תאומים בעמידה', type: 'weight' },
  {
    id: 'back-extension',
    name: 'פשיטת גו בספסל אלכסוני',
    type: 'weight',
    englishName: '45-Degree Back Extension',
  },
  { id: 'hammer-curl', name: 'יד קדמית בפטיש', type: 'weight' },
  { id: 'bar-biceps-curl', name: 'יד קדמית במוט', type: 'weight' },
  { id: 'overhead-triceps-extension', name: 'יד אחורית מעל הראש', type: 'weight' },
  { id: 'knee-raise', name: 'הרמות ברכיים לבטן', type: 'weight' },
  { id: 'cable-crunch', name: 'כפיפות בטן בכבל', type: 'weight' },
]

// sets × minReps–maxReps, rest between sets, rest before the next exercise (both in seconds)
function sets(count: number, minReps: number, maxReps: number, restSec: number, restAfterSec?: number): SetsTarget {
  return { kind: 'sets', sets: count, minReps, maxReps, restSec, restAfterSec }
}

function one(exerciseId: string, target: SetsTarget): WorkoutExercise[] {
  return [{ exerciseId, target }]
}

// The number tells supersets of one workout apart
function superset(number: number, exerciseIds: string[], target: SetsTarget): WorkoutExercise[] {
  return exerciseIds.map((exerciseId) => ({ exerciseId, target, superset: number }))
}

const inclineWalk: WorkoutExercise = { exerciseId: 'incline-walk', target: { kind: 'duration', minutes: 20 } }

// The order here is the order of the days on the home screen
export const defaultWorkouts: Workout[] = [
  {
    id: 'day-1',
    name: 'יום 1: חזה, גב, כתפיים',
    builtIn: true,
    exercises: [
      ...one('bench-press', sets(4, 6, 10, 120, 120)),
      ...one('lat-pulldown', sets(3, 8, 12, 120, 120)),
      ...one('machine-row', sets(3, 8, 12, 90, 90)),
      ...superset(1, ['machine-fly', 'rear-delt-fly'], sets(3, 12, 15, 90, 90)),
      ...superset(2, ['lateral-raise', 'straight-arm-pulldown'], sets(3, 12, 15, 90)),
      inclineWalk,
    ],
  },
  {
    id: 'day-2',
    name: 'יום 2: רגליים, ידיים, בטן',
    builtIn: true,
    exercises: [
      ...one('leg-press', sets(3, 8, 12, 120, 120)),
      ...one('leg-extension', sets(3, 10, 15, 90, 90)),
      ...one('leg-curl', sets(3, 10, 15, 90, 90)),
      ...one('calf-raise', sets(3, 10, 15, 60, 60)),
      ...superset(1, ['hammer-curl', 'overhead-triceps-extension'], sets(3, 10, 15, 90, 60)),
      ...one('knee-raise', sets(3, 8, 15, 60)),
    ],
  },
  {
    id: 'day-3',
    name: 'יום 3: חזה, גב, כתפיים',
    builtIn: true,
    exercises: [
      ...one('incline-press', sets(4, 8, 12, 120, 120)),
      ...one('machine-row', sets(3, 8, 12, 90, 120)),
      ...one('shoulder-press', sets(3, 8, 12, 120, 120)),
      ...one('lat-pulldown-other-grip', sets(3, 8, 12, 120, 90)),
      ...one('cable-lateral-raise', sets(3, 12, 15, 60, 90)),
      ...one('cable-rear-delt', sets(3, 12, 15, 60)),
      inclineWalk,
    ],
  },
  {
    id: 'day-4',
    name: 'יום 4: רגליים, ידיים, בטן',
    builtIn: true,
    exercises: [
      ...one('squat', sets(3, 6, 10, 120, 120)),
      ...one('back-extension', sets(3, 10, 15, 90, 90)),
      ...one('leg-curl', sets(3, 10, 15, 90, 90)),
      ...one('calf-raise', sets(3, 10, 15, 60, 60)),
      ...superset(1, ['bar-biceps-curl', 'overhead-triceps-extension'], sets(3, 10, 15, 90, 60)),
      ...one('cable-crunch', sets(3, 10, 15, 60)),
    ],
  },
]
