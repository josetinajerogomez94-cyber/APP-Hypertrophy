import { EXERCISES, MUSCLES, getExercise, swapOptions, type ExerciseDef } from '../../domain/exercises'
import { KIND_LABEL, exKind } from '../../domain/prescription'

/**
 * Opciones para cambiar un ejercicio: variantes recomendadas y TODOS los demás del mismo músculo,
 * separados en multiarticulares y aislamiento. `preview` muestra cómo quedaría en la sesión.
 */
export function ExerciseOptions({ baseId, current, onPick, preview }: {
  baseId: string; current: string; onPick: (id: string) => void; preview?: (id: string) => string
}) {
  const { variants, others } = swapOptions(baseId, current)
  const bw = getExercise(baseId).bodyweight
  const rest = others.filter(o => !!o.bodyweight === !!bw)
  const muscle = MUSCLES.find(m => m.id === getExercise(baseId).primary)?.label.toLowerCase()
  const groups: [string, ExerciseDef[]][] = [
    ['Variantes recomendadas', variants],
    [`Otros multiarticulares de ${muscle}`, rest.filter(o => exKind(o) !== 'isolation')],
    [`Otros de aislamiento de ${muscle}`, rest.filter(o => exKind(o) === 'isolation')]
  ]
  return (
    <>
      {groups.filter(([, l]) => l.length).map(([title, list]) => (
        <div key={title}>
          <h3 className="small mt" style={{ marginBottom: '.3rem' }}>{title}</h3>
          {list.map(o => (
            <button key={o.id} className="pick" onClick={() => onPick(o.id)}>
              <div className="row"><b className="grow">{o.name}</b>
                {o.id === baseId ? <span className="chip accent">original del plan</span> : <span className="chip">{KIND_LABEL[exKind(o)]}</span>}</div>
              {preview && <div className="tiny accent">{preview(o.id)}</div>}
              {o.tips && title === 'Variantes recomendadas' && <div className="tiny muted">{o.tips}</div>}
            </button>
          ))}
        </div>
      ))}
    </>
  )
}

/** Todos los ejercicios agrupados por músculo. */
export function ExerciseByMuscle({ onPick }: { onPick: (id: string) => void }) {
  return (
    <>
      {MUSCLES.map(m => {
        const list = EXERCISES.filter(e => e.primary === m.id)
        if (!list.length) return null
        return (
          <details key={m.id} className="mt">
            <summary><b>{m.label}</b> <span className="tiny muted">({list.length})</span></summary>
            {list.map(e => <button key={e.id} className="pick mt" onClick={() => onPick(e.id)}><b className="small">{e.name}</b></button>)}
          </details>
        )
      })}
    </>
  )
}
