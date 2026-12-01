import { useState } from 'react'
import { EXERCISES, MUSCLES, getExercise, swapOptions } from '../../domain/exercises'

/** Lista de variantes recomendadas + otros ejercicios del mismo músculo. */
export function ExerciseOptions({ baseId, current, onPick }: { baseId: string; current: string; onPick: (id: string) => void }) {
  const { variants, others } = swapOptions(baseId, current)
  const [showOthers, setShowOthers] = useState(false)
  return (
    <>
      <h3 className="small mt" style={{ marginBottom: '.3rem' }}>Variantes recomendadas</h3>
      {variants.map(o => (
        <button key={o.id} className="pick" onClick={() => onPick(o.id)}>
          <b>{o.name}</b>{o.id === baseId && <span className="chip accent" style={{ marginLeft: 8 }}>original del plan</span>}
          {o.tips && <div className="tiny muted">{o.tips}</div>}
        </button>
      ))}
      {others.length > 0 && (showOthers
        ? <>
            <h3 className="small mt" style={{ marginBottom: '.3rem' }}>Otros ejercicios de {MUSCLES.find(m => m.id === getExercise(baseId).primary)?.label.toLowerCase()}</h3>
            {others.map(o => <button key={o.id} className="pick" onClick={() => onPick(o.id)}><b>{o.name}</b></button>)}
          </>
        : <button className="btn small ghost mt" onClick={() => setShowOthers(true)}>Ver más ejercicios de {MUSCLES.find(m => m.id === getExercise(baseId).primary)?.label.toLowerCase()} ({others.length})</button>)}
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
