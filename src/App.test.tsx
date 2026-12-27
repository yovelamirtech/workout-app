import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { loadData } from './lib/storage'

const back = () => screen.getByRole('button', { name: '→ האימונים שלי' })
const region = (name: string) => screen.getByRole('region', { name })

describe('App', () => {
  it('shares an exercise’s machines between all its days, and keeps them after reopening the app', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    await user.click(screen.getByRole('button', { name: /יום 2/ }))
    const curl = region('כפיפת ברכיים בישיבה')
    await user.click(within(curl).getByRole('button', { name: 'עריכת כפיפת ברכיים בישיבה' }))
    await user.type(within(curl).getByLabelText('שם מכונה 1'), 'כבל')
    await user.type(within(curl).getByLabelText('משקל מכונה 1'), '12.5')
    await user.click(within(curl).getByRole('button', { name: 'שמור' }))
    expect(within(curl).getByText('כבל: 12.5 ק״ג')).toBeInTheDocument()

    await user.click(back())
    await user.click(screen.getByRole('button', { name: /יום 4/ }))
    expect(within(region('כפיפת ברכיים בישיבה')).getByText('כבל: 12.5 ק״ג')).toBeInTheDocument()

    unmount()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /יום 4/ }))
    expect(within(region('כפיפת ברכיים בישיבה')).getByText('כבל: 12.5 ק״ג')).toBeInTheDocument()
  })

  it('shares plans with workouts the user created too', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '+ אימון חדש' }))
    await user.type(screen.getByLabelText('שם האימון החדש'), 'חזה')
    await user.click(screen.getByRole('button', { name: 'יצירה' }))
    await user.click(screen.getByRole('button', { name: '+ הוספת תרגיל' }))
    await user.click(screen.getByRole('button', { name: '+ לחיצת חזה' }))
    await user.click(screen.getByRole('button', { name: 'עריכת לחיצת חזה' }))
    await user.type(screen.getByLabelText('משקל מכונה 1'), '50')
    await user.click(screen.getByRole('button', { name: 'שמור' }))

    await user.click(back())
    await user.click(screen.getByRole('button', { name: /יום 1/ }))
    expect(within(region('לחיצת חזה')).getByText('50 ק״ג')).toBeInTheDocument()
  })

  it('creates a workout, adds a new exercise to it, and goes back home', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '+ אימון חדש' }))
    await user.type(screen.getByLabelText('שם האימון החדש'), 'גב')
    await user.click(screen.getByRole('button', { name: 'יצירה' }))
    expect(screen.getByRole('heading', { name: 'גב' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '+ הוספת תרגיל' }))
    await user.click(screen.getByRole('button', { name: '+ פולי עליון' }))
    await user.type(screen.getByLabelText('שם התרגיל החדש'), 'מתח')
    await user.click(screen.getByRole('button', { name: 'יצירה והוספה' }))
    expect(region('פולי עליון')).toBeInTheDocument()
    expect(region('מתח')).toBeInTheDocument()

    const data = loadData()
    expect(data.customExercises).toEqual([{ id: expect.any(String), name: 'מתח', type: 'weight' }])
    expect(data.workouts.at(-1)?.exercises.map((e) => e.exerciseId)).toEqual([
      'lat-pulldown',
      data.customExercises[0].id,
    ])

    await user.click(back())
    expect(screen.getByRole('button', { name: /גב\s*2 תרגילים/ })).toBeInTheDocument()
  })

  describe('the highlighted day', () => {
    afterEach(() => {
      vi.useRealTimers()
    })

    const highlighted = () => screen.getByRole('button', { name: /האימון להיום/ }).textContent
    const open = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }))

    function startAt(date: Date) {
      vi.useFakeTimers()
      vi.setSystemTime(date)
      return render(<App />)
    }

    it('moves to the next day only after the highlighted day was opened and the date changed', () => {
      const { unmount } = startAt(new Date(2026, 11, 27, 18))
      expect(highlighted()).toContain('יום 1')

      // Looking at another day does not count
      open(/יום 3/)
      fireEvent.click(back())
      vi.setSystemTime(new Date(2026, 11, 29, 18))
      act(() => void document.dispatchEvent(new Event('visibilitychange')))
      expect(highlighted()).toContain('יום 1')

      open(/יום 1/)
      fireEvent.click(back())
      expect(highlighted()).toContain('יום 1')

      // The app stayed open in the background overnight
      vi.setSystemTime(new Date(2026, 11, 30, 8))
      act(() => void document.dispatchEvent(new Event('visibilitychange')))
      expect(highlighted()).toContain('יום 2')

      // Skipped days don't skip workouts, also after reopening the app
      unmount()
      vi.setSystemTime(new Date(2027, 0, 3, 8))
      render(<App />)
      expect(highlighted()).toContain('יום 2')
      open(/יום 2/)
      fireEvent.click(back())
      vi.setSystemTime(new Date(2027, 0, 4, 8))
      act(() => void document.dispatchEvent(new Event('visibilitychange')))
      expect(highlighted()).toContain('יום 3')
    })

    it('can be set by hand, also to undo opening a day by mistake', () => {
      startAt(new Date(2026, 11, 27, 18))
      const choose = (name: RegExp) => {
        open(/שינוי היום המסומן/)
        open(name)
      }
      const nextDay = (day: number) => {
        vi.setSystemTime(new Date(2026, 11, day, 8))
        act(() => void document.dispatchEvent(new Event('visibilitychange')))
      }

      // Opened by mistake, fixed on the same day: stays on day 1 tomorrow
      open(/יום 1/)
      fireEvent.click(back())
      choose(/יום 1/)
      nextDay(28)
      expect(highlighted()).toContain('יום 1')

      // Noticed only a day later, after it moved on: go back
      open(/יום 1/)
      fireEvent.click(back())
      nextDay(29)
      expect(highlighted()).toContain('יום 2')
      choose(/יום 1/)
      expect(highlighted()).toContain('יום 1')
      expect(loadData().rotation).toEqual({ workoutId: 'day-1', openedOn: null })
    })
  })
})
