import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Exercise, ExercisePlan, Plans, SetsTarget, Workout } from '../lib/types'
import WorkoutScreen from './WorkoutScreen'

const exercises: Exercise[] = [
  { id: 'bench', name: 'לחיצת חזה', type: 'weight' },
  { id: 'row', name: 'חתירה', type: 'weight' },
  { id: 'walk', name: 'הליכה בשיפוע', type: 'cardio' },
  { id: 'fly', name: 'פרפר', type: 'weight' },
]

const builtIn: Workout = {
  id: 't',
  name: 'אימון בדיקה',
  builtIn: true,
  exercises: [{ exerciseId: 'bench' }, { exerciseId: 'row' }, { exerciseId: 'walk' }],
}

const plans: Plans = {
  bench: {
    machines: [
      { machine: 'כבל', weight: 30, unit: 'kg' },
      { machine: 'מכונה', weight: 7, unit: 'other' },
    ],
  },
  walk: { machines: [], cardio: { speedKmh: 5.5, inclinePct: 12 } },
}

const custom: Workout = { ...builtIn, id: 'c', name: 'האימון שלי', builtIn: false }

function renderScreen(workout: Workout = builtIn) {
  const props = {
    onUpdate: vi.fn<(workout: Workout) => void>(),
    onSavePlan: vi.fn<(exerciseId: string, plan: ExercisePlan) => void>(),
    onCreateExercise: vi.fn(),
    onDelete: vi.fn(),
    onBack: vi.fn(),
  }
  render(<WorkoutScreen workout={workout} exercises={exercises} plans={plans} {...props} />)
  return props
}

describe('WorkoutScreen', () => {
  it('shows the plan as text, without inputs', () => {
    renderScreen()
    const bench = screen.getByRole('region', { name: 'לחיצת חזה' })
    expect(within(bench).getByText('כבל: 30 ק״ג')).toBeInTheDocument()
    expect(within(bench).getByText('מכונה: 7')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'חתירה' })).getByText('לא הוגדר עדיין')).toBeInTheDocument()
    expect(screen.getByText('מהירות 5.5 קמ״ש · שיפוע 12%')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
  })

  it('edits one exercise and saves only that exercise', async () => {
    const user = userEvent.setup()
    const { onSavePlan } = renderScreen()
    const bench = screen.getByRole('region', { name: 'לחיצת חזה' })

    await user.click(within(bench).getByRole('button', { name: 'עריכת לחיצת חזה' }))
    expect(screen.getAllByRole('button', { name: 'שמור' })).toHaveLength(1)
    await user.clear(within(bench).getByLabelText('משקל מכונה 1'))
    await user.type(within(bench).getByLabelText('משקל מכונה 1'), '32.5')
    await user.click(within(bench).getByRole('button', { name: 'שמור' }))

    expect(onSavePlan.mock.calls).toEqual([
      [
        'bench',
        {
          machines: [
            { machine: 'כבל', weight: 32.5, unit: 'kg' },
            { machine: 'מכונה', weight: 7, unit: 'other' },
          ],
        },
      ],
    ])
    expect(within(bench).queryByLabelText('משקל מכונה 1')).not.toBeInTheDocument()
  })

  it('opens an exercise with no plan with one empty machine row, and drops it if left empty', async () => {
    const user = userEvent.setup()
    const { onSavePlan } = renderScreen()
    const row = screen.getByRole('region', { name: 'חתירה' })

    await user.click(within(row).getByRole('button', { name: 'עריכת חתירה' }))
    expect(within(row).getByLabelText('שם מכונה 1')).toHaveValue('')
    await user.click(within(row).getByRole('button', { name: /הוספת מכונה/ }))
    await user.type(within(row).getByLabelText('שם מכונה 2'), 'משקולות')
    await user.type(within(row).getByLabelText('משקל מכונה 2'), '20')
    await user.selectOptions(within(row).getByLabelText('יחידה מכונה 2'), 'lb')
    await user.click(within(row).getByRole('button', { name: 'שמור' }))

    expect(onSavePlan).toHaveBeenCalledWith('row', {
      machines: [{ machine: 'משקולות', weight: 20, unit: 'lb' }],
    })
  })

  it('opens the editor when the card is tapped', async () => {
    const user = userEvent.setup()
    renderScreen()
    const bench = screen.getByRole('region', { name: 'לחיצת חזה' })

    await user.click(within(bench).getByText('כבל: 30 ק״ג'))
    expect(within(bench).getByLabelText('משקל מכונה 1')).toHaveValue(30)
  })

  it('does not open the editor when the touch moved, as in a scroll', () => {
    renderScreen()
    const bench = screen.getByRole('region', { name: 'לחיצת חזה' })

    fireEvent.pointerDown(bench, { clientX: 100, clientY: 100 })
    fireEvent.click(bench, { clientX: 100, clientY: 160 })
    expect(within(bench).queryByLabelText('משקל מכונה 1')).not.toBeInTheDocument()
  })

  it('the only machine cannot be deleted', async () => {
    const user = userEvent.setup()
    renderScreen()
    const bench = screen.getByRole('region', { name: 'לחיצת חזה' })

    await user.click(within(bench).getByRole('button', { name: 'עריכת לחיצת חזה' }))
    expect(within(bench).getByRole('button', { name: 'מחיקת מכונה 1' })).toBeEnabled()
    await user.click(within(bench).getByRole('button', { name: 'מחיקת מכונה 2' }))
    expect(within(bench).getByRole('button', { name: 'מחיקת מכונה 1' })).toBeDisabled()
  })

  it('cancel discards the changes', async () => {
    const user = userEvent.setup()
    const { onSavePlan } = renderScreen()
    const bench = screen.getByRole('region', { name: 'לחיצת חזה' })

    await user.click(within(bench).getByRole('button', { name: 'עריכת לחיצת חזה' }))
    await user.click(within(bench).getByRole('button', { name: 'מחיקת מכונה 1' }))
    await user.click(within(bench).getByRole('button', { name: 'ביטול' }))

    expect(onSavePlan).not.toHaveBeenCalled()
    expect(within(bench).getByText('כבל: 30 ק״ג')).toBeInTheDocument()
  })

  it('edits cardio speed and incline', async () => {
    const user = userEvent.setup()
    const { onSavePlan } = renderScreen()
    const walk = screen.getByRole('region', { name: 'הליכה בשיפוע' })

    await user.click(within(walk).getByRole('button', { name: 'עריכת הליכה בשיפוע' }))
    expect(within(walk).queryByLabelText(/מכונה/)).not.toBeInTheDocument()
    await user.clear(within(walk).getByLabelText('מהירות (קמ״ש)'))
    await user.type(within(walk).getByLabelText('מהירות (קמ״ש)'), '6')
    await user.clear(within(walk).getByLabelText('שיפוע (%)'))
    await user.type(within(walk).getByLabelText('שיפוע (%)'), '15')
    await user.click(within(walk).getByRole('button', { name: 'שמור' }))

    expect(onSavePlan).toHaveBeenCalledWith('walk', {
      machines: [],
      cardio: { speedKmh: 6, inclinePct: 15 },
    })
  })

  it('a built-in workout cannot be renamed, deleted, or have exercises added or removed', async () => {
    const user = userEvent.setup()
    renderScreen()
    expect(screen.queryByRole('button', { name: /הוספת תרגיל/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'שינוי שם' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'מחיקת אימון' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'עריכת לחיצת חזה' }))
    expect(screen.queryByRole('button', { name: 'הסרה מהאימון' })).not.toBeInTheDocument()
  })

  it('a built-in workout has no buttons to reorder exercises', () => {
    renderScreen()
    expect(screen.queryByRole('button', { name: /^הזזת/ })).not.toBeInTheDocument()
  })

  describe('sets, reps and rest', () => {
    const target: SetsTarget = { kind: 'sets', sets: 3, minReps: 8, maxReps: 12, restSec: 90, restAfterSec: 120 }

    it('shows them on the card, and the time for cardio', () => {
      renderScreen({
        ...builtIn,
        exercises: [
          { exerciseId: 'bench', target },
          { exerciseId: 'row', target: { ...target, restAfterSec: undefined } },
          { exerciseId: 'walk', target: { kind: 'duration', minutes: 20 } },
        ],
      })
      const bench = screen.getByRole('region', { name: 'לחיצת חזה' })
      expect(bench).toHaveTextContent('3 סטים')
      expect(bench).toHaveTextContent('8–12 חזרות')
      expect(bench).toHaveTextContent('מנוחה בין סטים: 90 שנ׳')
      expect(bench).toHaveTextContent('לפני התרגיל הבא: 2 דק׳')
      expect(screen.getByRole('region', { name: 'חתירה' })).not.toHaveTextContent('לפני התרגיל הבא')
      expect(screen.getByRole('region', { name: 'הליכה בשיפוע' })).toHaveTextContent('20 דק׳אפשר להתחיל מיד')
    })

    it('shows a superset as one group with its rounds and rest once', () => {
      renderScreen({
        ...builtIn,
        exercises: [
          { exerciseId: 'bench', target },
          { exerciseId: 'row', target, superset: 1 },
          { exerciseId: 'fly', target, superset: 1 },
        ],
      })
      const group = screen.getByRole('region', { name: 'סופרסט: חתירה + פרפר' })
      expect(within(group).getByRole('region', { name: 'חתירה' })).toBeInTheDocument()
      expect(within(group).getByRole('region', { name: 'פרפר' })).toBeInTheDocument()
      expect(within(group).queryByRole('region', { name: 'לחיצת חזה' })).not.toBeInTheDocument()
      expect(within(group).getAllByText(/3 סבבים/)).toHaveLength(1)
      expect(group).toHaveTextContent('מנוחה בין סבבים: 90 שנ׳')
    })
  })

  describe('a workout the user created', () => {
    it('moves an exercise up or down without opening its editor', async () => {
      const user = userEvent.setup()
      const { onUpdate } = renderScreen(custom)

      await user.click(screen.getByRole('button', { name: 'הזזת חתירה למעלה' }))
      expect(onUpdate.mock.calls[0][0].exercises.map((e) => e.exerciseId)).toEqual(['row', 'bench', 'walk'])
      await user.click(screen.getByRole('button', { name: 'הזזת חתירה למטה' }))
      expect(onUpdate.mock.calls[1][0].exercises.map((e) => e.exerciseId)).toEqual(['bench', 'walk', 'row'])
      expect(screen.queryByRole('button', { name: 'שמור' })).not.toBeInTheDocument()
    })

    it('the first exercise cannot move up and the last cannot move down', () => {
      renderScreen(custom)
      expect(screen.getByRole('button', { name: 'הזזת לחיצת חזה למעלה' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'הזזת לחיצת חזה למטה' })).toBeEnabled()
      expect(screen.getByRole('button', { name: 'הזזת הליכה בשיפוע למטה' })).toBeDisabled()
    })

    it('removes an exercise after confirming', async () => {
      const user = userEvent.setup()
      vi.spyOn(window, 'confirm').mockReturnValue(true)
      const { onUpdate } = renderScreen(custom)

      await user.click(screen.getByRole('button', { name: 'עריכת חתירה' }))
      await user.click(screen.getByRole('button', { name: 'הסרה מהאימון' }))

      expect(onUpdate.mock.calls[0][0].exercises.map((e) => e.exerciseId)).toEqual([
        'bench',
        'walk',
      ])
      vi.restoreAllMocks()
    })

    it('adds an existing exercise that is not in the workout yet', async () => {
      const user = userEvent.setup()
      const { onUpdate } = renderScreen(custom)

      await user.click(screen.getByRole('button', { name: '+ הוספת תרגיל' }))
      const panel = screen.getByRole('region', { name: 'הוספת תרגיל' })
      expect(within(panel).queryByRole('button', { name: /לחיצת חזה/ })).not.toBeInTheDocument()
      await user.click(within(panel).getByRole('button', { name: '+ פרפר' }))

      expect(onUpdate.mock.calls[0][0].exercises.at(-1)).toEqual({ exerciseId: 'fly' })
    })

    it('creates a new exercise', async () => {
      const user = userEvent.setup()
      const { onCreateExercise } = renderScreen(custom)

      await user.click(screen.getByRole('button', { name: '+ הוספת תרגיל' }))
      const create = screen.getByRole('button', { name: 'יצירה והוספה' })
      expect(create).toBeDisabled()
      await user.type(screen.getByLabelText('שם התרגיל החדש'), 'אופניים')
      await user.selectOptions(screen.getByLabelText('סוג התרגיל החדש'), 'cardio')
      await user.click(create)

      expect(onCreateExercise).toHaveBeenCalledWith('אופניים', 'cardio')
    })

    it('renames the workout', async () => {
      const user = userEvent.setup()
      const { onUpdate } = renderScreen(custom)

      await user.click(screen.getByRole('button', { name: 'שינוי שם' }))
      await user.clear(screen.getByLabelText('שם האימון'))
      await user.type(screen.getByLabelText('שם האימון'), 'גב ')
      await user.click(screen.getByRole('button', { name: 'שמור' }))

      expect(onUpdate).toHaveBeenCalledWith({ ...custom, name: 'גב' })
    })

    it('deletes the workout after confirming', async () => {
      const user = userEvent.setup()
      const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
      const { onDelete } = renderScreen(custom)

      await user.click(screen.getByRole('button', { name: 'מחיקת אימון' }))
      expect(onDelete).not.toHaveBeenCalled()
      confirm.mockReturnValue(true)
      await user.click(screen.getByRole('button', { name: 'מחיקת אימון' }))
      expect(onDelete).toHaveBeenCalled()
      vi.restoreAllMocks()
    })
  })
})
