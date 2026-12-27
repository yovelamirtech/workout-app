import { describe, expect, it } from 'vitest'
import {
  addExerciseToWorkout,
  cleanMachines,
  createExercise,
  createWorkout,
  formatCardio,
  formatMachine,
  formatRest,
  formatWeight,
  groupSupersets,
  moveExerciseInWorkout,
  removeExerciseFromWorkout,
} from './plan'
import type { Workout } from './types'

const workout: Workout = {
  id: 'w',
  name: 'אימון',
  builtIn: false,
  exercises: [
    { exerciseId: 'bench' },
    { exerciseId: 'row' },
  ],
}

describe('formatWeight', () => {
  it('shows kg and lb with their unit and "other" as a bare number', () => {
    expect(formatWeight(40, 'kg')).toBe('40 ק״ג')
    expect(formatWeight(90, 'lb')).toBe('90 פאונד')
    expect(formatWeight(7, 'other')).toBe('7')
  })
})

describe('formatMachine', () => {
  it('shows the machine name and weight', () => {
    expect(formatMachine({ machine: 'כבל', weight: 12.5, unit: 'kg' })).toBe('כבל: 12.5 ק״ג')
  })

  it('shows just the weight without a name', () => {
    expect(formatMachine({ machine: '', weight: 40, unit: 'lb' })).toBe('40 פאונד')
  })

  it('shows a dash when the weight is not set', () => {
    expect(formatMachine({ machine: 'כבל', weight: 0, unit: 'kg' })).toBe('כבל: —')
  })
})

describe('formatCardio', () => {
  it('shows speed and incline', () => {
    expect(formatCardio({ speedKmh: 5.5, inclinePct: 12 })).toBe('מהירות 5.5 קמ״ש · שיפוע 12%')
  })

  it('shows only what is set', () => {
    expect(formatCardio({ speedKmh: 6, inclinePct: 0 })).toBe('מהירות 6 קמ״ש')
    expect(formatCardio({ speedKmh: 0, inclinePct: 10 })).toBe('שיפוע 10%')
  })

  it('returns null when nothing is set', () => {
    expect(formatCardio(undefined)).toBeNull()
    expect(formatCardio({ speedKmh: 0, inclinePct: 0 })).toBeNull()
  })
})

describe('cleanMachines', () => {
  it('trims names and drops completely empty rows, keeping a name without a weight', () => {
    expect(
      cleanMachines([
        { machine: '  כבל ', weight: 30, unit: 'kg' },
        { machine: '   ', weight: 0, unit: 'kg' },
        { machine: 'מכונה', weight: 0, unit: 'lb' },
        { machine: '', weight: 7, unit: 'other' },
      ]),
    ).toEqual([
      { machine: 'כבל', weight: 30, unit: 'kg' },
      { machine: 'מכונה', weight: 0, unit: 'lb' },
      { machine: '', weight: 7, unit: 'other' },
    ])
  })
})

describe('formatRest', () => {
  it('shows seconds up to a minute and a half, and whole minutes from 2', () => {
    expect([60, 90, 120, 150, 180].map(formatRest)).toEqual(['60 שנ׳', '90 שנ׳', '2 דק׳', '150 שנ׳', '3 דק׳'])
  })
})

describe('groupSupersets', () => {
  it('groups neighbours with the same superset number only', () => {
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c', superset: 1 }, { id: 'd', superset: 1 }, { id: 'e', superset: 2 }]
    expect(groupSupersets(items).map((group) => group.map((item) => item.id))).toEqual([['a'], ['b'], ['c', 'd'], ['e']])
  })
})

describe('workout changes', () => {
  it('adds an exercise at most once', () => {
    const added = addExerciseToWorkout(workout, 'fly')
    expect(added.exercises.at(-1)).toEqual({ exerciseId: 'fly' })
    expect(addExerciseToWorkout(added, 'fly').exercises).toHaveLength(3)
  })

  it('removes an exercise', () => {
    expect(removeExerciseFromWorkout(workout, 'bench').exercises.map((e) => e.exerciseId)).toEqual(['row'])
  })

  it('moves an exercise up and down', () => {
    const three = addExerciseToWorkout(workout, 'fly')
    const ids = (w: Workout) => w.exercises.map((e) => e.exerciseId)
    expect(ids(moveExerciseInWorkout(three, 'fly', -1))).toEqual(['bench', 'fly', 'row'])
    expect(ids(moveExerciseInWorkout(three, 'bench', 1))).toEqual(['row', 'bench', 'fly'])
    expect(ids(three)).toEqual(['bench', 'row', 'fly'])
  })

  it('does not move an exercise past the edges or one that is not in the workout', () => {
    expect(moveExerciseInWorkout(workout, 'bench', -1)).toBe(workout)
    expect(moveExerciseInWorkout(workout, 'row', 1)).toBe(workout)
    expect(moveExerciseInWorkout(workout, 'fly', 1)).toBe(workout)
  })

  it('creates an empty custom workout with a trimmed name', () => {
    const created = createWorkout('  גב ')
    expect(created).toEqual({ id: expect.any(String), name: 'גב', builtIn: false, exercises: [] })
    expect(createWorkout('גב').id).not.toBe(created.id)
  })

  it('creates an exercise with a trimmed name', () => {
    expect(createExercise(' מתח ', 'weight')).toEqual({ id: expect.any(String), name: 'מתח', type: 'weight' })
  })
})
