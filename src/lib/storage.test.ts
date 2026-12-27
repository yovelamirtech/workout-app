import { describe, expect, it } from 'vitest'
import { defaultWorkouts } from '../data/defaultWorkouts'
import { loadData, saveData, STORAGE_KEY, type AppData } from './storage'

const custom = { id: 'c', name: 'גב', builtIn: false, exercises: [{ exerciseId: 'lat-pulldown' }] }

const data: AppData = {
  workouts: [...defaultWorkouts, custom],
  customExercises: [{ id: 'x', name: 'מתח', type: 'weight' }],
  plans: { 'leg-curl': { machines: [{ machine: 'כבל', weight: 40, unit: 'kg' }] } },
  rotation: { workoutId: 'day-2', openedOn: '2026-12-27' },
}

const initial: AppData = {
  workouts: defaultWorkouts,
  customExercises: [],
  plans: {},
  rotation: { workoutId: 'day-1', openedOn: null },
}

describe('storage', () => {
  it('starts with the default workouts, no plans, and the first day highlighted', () => {
    expect(loadData()).toEqual(initial)
  })

  it('does not share objects with the default data', () => {
    loadData().workouts[0].exercises.pop()
    expect(loadData()).toEqual(initial)
  })

  it('round-trips save → load', () => {
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('takes the default workouts from the code and keeps saved plans and custom workouts', () => {
    saveData({ ...data, workouts: [{ ...defaultWorkouts[0], exercises: [] }, custom] })
    expect(loadData()).toEqual(data)
  })

  it('ignores data from older versions and starts from scratch', () => {
    localStorage.setItem('workout-log:v1', JSON.stringify({ sessions: [] }))
    localStorage.setItem('workout-plan:v1', JSON.stringify({ workouts: [custom], customExercises: [] }))
    expect(loadData()).toEqual(initial)
  })

  it('falls back to the defaults for corrupt JSON or a wrong shape', () => {
    for (const raw of ['{not json', 'null', JSON.stringify({ workouts: 'oops', customExercises: [], plans: {} })]) {
      localStorage.setItem(STORAGE_KEY, raw)
      expect(loadData()).toEqual(initial)
    }
  })
})
