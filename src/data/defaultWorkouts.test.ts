import { describe, expect, it } from 'vitest'
import { formatRest, groupSupersets } from '../lib/plan'
import type { WorkoutExercise } from '../lib/types'
import { defaultExercises, defaultWorkouts } from './defaultWorkouts'

const name = (item: WorkoutExercise) => defaultExercises.find((e) => e.id === item.exerciseId)?.name

// Writes a workout the way the owner wrote the plan
function describeWorkout(exercises: WorkoutExercise[]): string[] {
  return groupSupersets(exercises).map((group) => {
    const target = group[0].target
    const names = group.map(name).join(' + ')
    if (!target) return names
    if (target.kind === 'duration') return `${names}, ${target.minutes} דק׳`
    const reps = `${target.minReps}–${target.maxReps}`
    const rest = [target.restSec, target.restAfterSec].filter((s) => s !== undefined).map(formatRest)
    const what = group.length > 1 ? `סופרסט, ${target.sets} סבבים: ${names}, ${reps}` : `${names}, ${target.sets}×${reps}`
    return `${what}. מנוחה ${rest.join(', ואז ')}`
  })
}

describe('default workouts', () => {
  it('match the owner’s plan', () => {
    expect(Object.fromEntries(defaultWorkouts.map((w) => [w.name, describeWorkout(w.exercises)]))).toEqual({
      'יום 1: חזה, גב, כתפיים': [
        'לחיצת חזה, 4×6–10. מנוחה 2 דק׳, ואז 2 דק׳',
        'פולי עליון, 3×8–12. מנוחה 2 דק׳, ואז 2 דק׳',
        'חתירה במכונה, 3×8–12. מנוחה 90 שנ׳, ואז 90 שנ׳',
        'סופרסט, 3 סבבים: פרפר + פרפר הפוך, 12–15. מנוחה 90 שנ׳, ואז 90 שנ׳',
        'סופרסט, 3 סבבים: כתף צדדית + משיכה בידיים ישרות למותניים, 12–15. מנוחה 90 שנ׳',
        'הליכה בשיפוע, 20 דק׳',
      ],
      'יום 2: רגליים, ידיים, בטן': [
        'לחיצת רגליים, 3×8–12. מנוחה 2 דק׳, ואז 2 דק׳',
        'פשיטת ברכיים, 3×10–15. מנוחה 90 שנ׳, ואז 90 שנ׳',
        'כפיפת ברכיים בישיבה, 3×10–15. מנוחה 90 שנ׳, ואז 90 שנ׳',
        'תאומים בעמידה, 3×10–15. מנוחה 60 שנ׳, ואז 60 שנ׳',
        'סופרסט, 3 סבבים: יד קדמית בפטיש + יד אחורית מעל הראש, 10–15. מנוחה 90 שנ׳, ואז 60 שנ׳',
        'הרמות ברכיים לבטן, 3×8–15. מנוחה 60 שנ׳',
      ],
      'יום 3: חזה, גב, כתפיים': [
        'לחיצת חזה בשיפוע, 4×8–12. מנוחה 2 דק׳, ואז 2 דק׳',
        'חתירה במכונה, 3×8–12. מנוחה 90 שנ׳, ואז 2 דק׳',
        'לחיצת כתפיים, 3×8–12. מנוחה 2 דק׳, ואז 2 דק׳',
        'פולי עליון באחיזה אחרת, 3×8–12. מנוחה 2 דק׳, ואז 90 שנ׳',
        'כתף צדדית בכבל, 3×12–15. מנוחה 60 שנ׳, ואז 90 שנ׳',
        'כתף אחורית בכבל, 3×12–15. מנוחה 60 שנ׳',
        'הליכה בשיפוע, 20 דק׳',
      ],
      'יום 4: רגליים, ידיים, בטן': [
        'סקוואט (או מכונת האק סקוואט), 3×6–10. מנוחה 2 דק׳, ואז 2 דק׳',
        'פשיטת גו בספסל אלכסוני, 3×10–15. מנוחה 90 שנ׳, ואז 90 שנ׳',
        'כפיפת ברכיים בישיבה, 3×10–15. מנוחה 90 שנ׳, ואז 90 שנ׳',
        'תאומים בעמידה, 3×10–15. מנוחה 60 שנ׳, ואז 60 שנ׳',
        'סופרסט, 3 סבבים: יד קדמית במוט + יד אחורית מעל הראש, 10–15. מנוחה 90 שנ׳, ואז 60 שנ׳',
        'כפיפות בטן בכבל, 3×10–15. מנוחה 60 שנ׳',
      ],
    })
  })

  it('has every default exercise in some workout, with unique ids', () => {
    const used = new Set(defaultWorkouts.flatMap((w) => w.exercises.map((e) => e.exerciseId)))
    expect([...used].sort()).toEqual(defaultExercises.map((e) => e.id).sort())
  })
})
