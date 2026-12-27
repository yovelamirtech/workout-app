import { describe, expect, it } from 'vitest'
import { advanceRotation, chooseWorkout, localDate, markOpened } from './rotation'
import type { Workout } from './types'

const days: Workout[] = ['a', 'b', 'c'].map((id) => ({ id, name: id, builtIn: true, exercises: [] }))

describe('localDate', () => {
  it('uses the local calendar date, also around midnight', () => {
    expect(localDate(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
    expect(localDate(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
  })
})

describe('advanceRotation', () => {
  it('keeps a workout that was not opened, however many days pass', () => {
    const rotation = { workoutId: 'a', openedOn: null }
    expect(advanceRotation(rotation, days, '2030-01-01')).toBe(rotation)
  })

  it('keeps an opened workout until its day is over, then moves one workout on', () => {
    const rotation = { workoutId: 'a', openedOn: '2026-12-31' }
    expect(advanceRotation(rotation, days, '2026-12-31')).toBe(rotation)
    expect(advanceRotation(rotation, days, '2027-01-01')).toEqual({ workoutId: 'b', openedOn: null })
    expect(advanceRotation(rotation, days, '2027-01-20')).toEqual({ workoutId: 'b', openedOn: null })
  })

  it('goes back to the first workout after the last', () => {
    expect(advanceRotation({ workoutId: 'c', openedOn: '2026-01-01' }, days, '2026-01-02').workoutId).toBe('a')
  })

  it('starts over when the saved workout no longer exists', () => {
    expect(advanceRotation({ workoutId: 'x', openedOn: null }, days, '2026-01-01').workoutId).toBe('a')
  })
})

describe('chooseWorkout', () => {
  it('highlights the workout until it is opened again', () => {
    expect(advanceRotation(chooseWorkout('b'), days, '2030-01-01').workoutId).toBe('b')
  })
})

describe('markOpened', () => {
  it('records the first time the highlighted workout is opened', () => {
    const opened = markOpened({ workoutId: 'a', openedOn: null }, 'a', '2026-01-01')
    expect(opened).toEqual({ workoutId: 'a', openedOn: '2026-01-01' })
    expect(markOpened(opened, 'a', '2026-01-02')).toBe(opened)
  })

  it('ignores opening another workout', () => {
    const rotation = { workoutId: 'a', openedOn: null }
    expect(markOpened(rotation, 'b', '2026-01-01')).toBe(rotation)
  })
})
