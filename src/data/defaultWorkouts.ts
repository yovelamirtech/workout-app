import type { Exercise, Workout } from '../lib/types'

export const defaultExercises: Exercise[] = [
  { id: 'squat-leg-press', name: 'סקוואט / לחיצת רגליים', type: 'weight' },
  { id: 'leg-curl', name: 'כפיפת ברכיים', type: 'weight' },
  { id: 'leg-extension', name: 'פשיטת ברכיים', type: 'weight' },
  { id: 'hip-adduction', name: 'מקרבים', type: 'weight' },
  { id: 'glutes', name: 'ישבן', type: 'weight' },
  { id: 'calf-raise', name: 'תאומים', type: 'weight' },
  // Renamed exercises keep their old ids so saved plans stay attached to them
  { id: 'cable-biceps-curl', name: 'כפיפת מרפקים חוט', type: 'weight' },
  { id: 'bar-biceps-curl', name: 'כפיפת מרפקים מוט', type: 'weight' },
  { id: 'cable-triceps-extension', name: 'פשיטת מרפקים קדמית מלמעלה', type: 'weight' },
  { id: 'overhead-triceps-extension', name: 'פשיטת מרפקים אחורית מלמטה', type: 'weight' },
  { id: 'bench-press', name: 'לחיצת חזה', type: 'weight' },
  { id: 'lat-pulldown', name: 'פולי עליון', type: 'weight' },
  { id: 'machine-fly', name: 'פרפר במכונה', type: 'weight' },
  { id: 'machine-row', name: 'חתירה במכונה', type: 'weight' },
  { id: 'rear-delt-fly', name: 'פרפר אחורי במכונה', type: 'weight' },
  { id: 'cable-lateral-raise', name: 'הרחקת כתפיים בכבל', type: 'weight' },
  { id: 'incline-walk', name: 'הליכה בשיפוע', type: 'cardio' },
]

function builtInWorkout(id: string, name: string, exerciseIds: string[]): Workout {
  return { id, name, builtIn: true, exercises: exerciseIds.map((exerciseId) => ({ exerciseId, machines: [] })) }
}

// Starts with no machines or weights: the user fills in the plan
export const defaultWorkouts: Workout[] = [
  builtInWorkout('legs-arms', 'רגליים + ידיים', [
    'squat-leg-press',
    'leg-curl',
    'leg-extension',
    'hip-adduction',
    'glutes',
    'calf-raise',
    'cable-biceps-curl',
    'bar-biceps-curl',
    'cable-triceps-extension',
    'overhead-triceps-extension',
  ]),
  builtInWorkout('chest-back-shoulders-cardio', 'חזה, גב, כתפיים + קרדיו', [
    'bench-press',
    'lat-pulldown',
    'machine-fly',
    'machine-row',
    'rear-delt-fly',
    'cable-lateral-raise',
    'incline-walk',
  ]),
]
