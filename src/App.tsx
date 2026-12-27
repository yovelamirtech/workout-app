import { useEffect, useState } from 'react'
import { defaultExercises } from './data/defaultWorkouts'
import { addExerciseToWorkout, createExercise, createWorkout } from './lib/plan'
import { advanceRotation, chooseWorkout, localDate, markOpened } from './lib/rotation'
import { loadData, saveData, type AppData } from './lib/storage'
import type { ExercisePlan, ExerciseType, Workout } from './lib/types'
import HomeScreen from './screens/HomeScreen'
import WorkoutScreen from './screens/WorkoutScreen'

type Screen = { name: 'home' } | { name: 'workout'; workoutId: string }

// The days that take turns being highlighted; workouts the user created are not part of the cycle
function builtInWorkouts(data: AppData): Workout[] {
  return data.workouts.filter((w) => w.builtIn)
}

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [data, setData] = useState<AppData>(loadData)

  const [today, setToday] = useState(localDate)

  // On a phone the app often stays open in the background overnight
  useEffect(() => {
    const refresh = () => setToday(localDate())
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])

  // Every change is saved right away: there is no "finish" step
  useEffect(() => saveData(data), [data])

  const exercises = [...defaultExercises, ...data.customExercises]
  const activeWorkout = screen.name === 'workout' ? data.workouts.find((w) => w.id === screen.workoutId) : undefined

  const highlightedId = advanceRotation(data.rotation, builtInWorkouts(data), today).workoutId

  function goHome() {
    setToday(localDate())
    setScreen({ name: 'home' })
  }

  function openWorkout(workoutId: string) {
    const date = localDate()
    setData((d) => ({
      ...d,
      rotation: markOpened(advanceRotation(d.rotation, builtInWorkouts(d), date), workoutId, date),
    }))
    setScreen({ name: 'workout', workoutId })
  }

  function savePlan(exerciseId: string, plan: ExercisePlan) {
    setData((d) => ({ ...d, plans: { ...d.plans, [exerciseId]: plan } }))
  }

  function updateWorkout(updated: Workout) {
    setData((d) => ({ ...d, workouts: d.workouts.map((w) => (w.id === updated.id ? updated : w)) }))
  }

  function addWorkout(name: string) {
    const workout = createWorkout(name)
    setData((d) => ({ ...d, workouts: [...d.workouts, workout] }))
    setScreen({ name: 'workout', workoutId: workout.id })
  }

  function deleteWorkout(workoutId: string) {
    setData((d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== workoutId) }))
    goHome()
  }

  function addNewExercise(workoutId: string, name: string, type: ExerciseType) {
    const exercise = createExercise(name, type)
    setData((d) => ({
      ...d,
      customExercises: [...d.customExercises, exercise],
      workouts: d.workouts.map((w) => (w.id === workoutId ? addExerciseToWorkout(w, exercise.id) : w)),
    }))
  }

  return (
    <div className="mx-auto min-h-screen max-w-md px-4 pb-6">
      <header className="py-4">
        <h1 className="text-2xl font-bold">תוכנית אימונים</h1>
      </header>

      <main>
        {screen.name === 'home' && (
          <HomeScreen
            workouts={data.workouts}
            highlightedId={highlightedId}
            onOpenWorkout={openWorkout}
            onHighlight={(workoutId) => setData((d) => ({ ...d, rotation: chooseWorkout(workoutId) }))}
            onCreateWorkout={addWorkout}
          />
        )}
        {activeWorkout && (
          <WorkoutScreen
            key={activeWorkout.id}
            workout={activeWorkout}
            exercises={exercises}
            plans={data.plans}
            onUpdate={updateWorkout}
            onSavePlan={savePlan}
            onCreateExercise={(name, type) => addNewExercise(activeWorkout.id, name, type)}
            onDelete={() => deleteWorkout(activeWorkout.id)}
            onBack={goHome}
          />
        )}
      </main>
    </div>
  )
}
