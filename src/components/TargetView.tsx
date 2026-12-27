import type { ReactNode } from 'react'
import { formatRest } from '../lib/plan'
import type { ExerciseTarget, SetsTarget } from '../lib/types'

// Sets, reps and rest times of one exercise, or of a whole superset
export default function TargetView({ target, superset = false }: { target: ExerciseTarget; superset?: boolean }) {
  if (target.kind === 'duration') {
    return (
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <Chip>{target.minutes} דק׳</Chip>
        <span className="text-sm text-slate-600">אפשר להתחיל מיד</span>
      </div>
    )
  }
  return (
    <div className="mt-1 flex flex-col gap-1">
      <div className="flex flex-wrap gap-2">
        <Chip>
          {target.sets} {superset ? 'סבבים' : 'סטים'}
        </Chip>
        <Chip>
          {/* Without dir="ltr" the range is shown reversed (10–6) in Hebrew text */}
          <span dir="ltr">
            {target.minReps}–{target.maxReps}
          </span>{' '}
          חזרות
        </Chip>
      </div>
      <Rest target={target} superset={superset} />
    </div>
  )
}

function Rest({ target, superset }: { target: SetsTarget; superset: boolean }) {
  return (
    <p className="flex flex-wrap gap-x-3 text-sm text-slate-600">
      <span>
        מנוחה בין {superset ? 'סבבים' : 'סטים'}: <b>{formatRest(target.restSec)}</b>
      </span>
      {target.restAfterSec !== undefined && (
        <span>
          לפני התרגיל הבא: <b>{formatRest(target.restAfterSec)}</b>
        </span>
      )}
    </p>
  )
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-800">{children}</span>
}
