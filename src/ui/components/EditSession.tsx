import { useState } from 'react'
import { db } from '../../persistence/db'
import { MACROCYCLE, toISODate } from '../../domain/program'
import { CALI_PHASES } from '../../domain/calisthenics'
import { getExercise } from '../../domain/exercises'
import type { SessionExercise, SetEntry, WorkoutSession } from '../../domain/types'
import { sessionSeconds } from '../../app/training'
import { ExerciseByMuscle, ExerciseOptions } from './ExerciseOptions'
import { NumInput, Sheet } from './Sheet'

const pad = (n: number) => String(n).padStart(2, '0')

/** Ejercicio original del plan para ese hueco (para proponer sus variantes). */
function baseIdOf(s: WorkoutSession, ex: SessionExercise): string {
  if (ex.key.startsWith('extra')) return ex.exerciseId
  const [dayId, idx] = ex.key.split(':')
  const day = [...MACROCYCLE, ...CALI_PHASES].flatMap(m => m.days).find(d => d.id === dayId)
  return day?.items[Number(idx)]?.ex ?? ex.exerciseId
}

export function EditSession({ session, onClose }: { session: WorkoutSession; onClose: () => void }) {
  const start = new Date(session.startedAt)
  const [date, setDate] = useState(toISODate(start))
  const [time, setTime] = useState(`${pad(start.getHours())}:${pad(start.getMinutes())}`)
  const [minutes, setMinutes] = useState<number | null>(Math.round(sessionSeconds(session) / 60))
  const [exercises, setExercises] = useState<SessionExercise[]>(() => structuredClone(session.exercises))
  const [notes, setNotes] = useState(session.notes ?? '')
  const [swapIdx, setSwapIdx] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')

  const setEx = (i: number, ex: SessionExercise) => setExercises(xs => xs.map((x, j) => (j === i ? ex : x)))
  const setEntry = (i: number, k: number, patch: Partial<SetEntry>) =>
    setEx(i, { ...exercises[i], entries: exercises[i].entries.map((e, j) => (j === k ? { ...e, ...patch } : e)) })

  function addSet(i: number) {
    const ex = exercises[i], last = ex.entries[ex.entries.length - 1]
    setEx(i, { ...ex, entries: [...ex.entries, { kg: last?.kg ?? null, reps: last?.reps ?? null, rir: last?.rir ?? ex.rir, done: true }] })
  }
  function addExercise(id: string) {
    setExercises(xs => [...xs, {
      key: `extra-${Date.now()}`, exerciseId: id, sets: 1, reps: [8, 12], rir: 1, rest: 90, suggestedKg: null,
      entries: [{ kg: null, reps: null, rir: 1, done: true }]
    }])
    setAdding(false)
  }

  async function save() {
    const [h, m] = time.split(':').map(Number)
    const [y, mo, d] = date.split('-').map(Number)
    const startedAt = new Date(y, mo - 1, d, h || 0, m || 0).getTime()
    if (!Number.isFinite(startedAt)) { setError('Fecha u hora no válidas.'); return }
    if (!minutes || minutes < 1 || minutes > 300) { setError('La duración debe estar entre 1 y 300 minutos.'); return }
    const clean = exercises
      .map(e => ({ ...e, entries: e.entries.filter(x => x.reps != null && x.reps > 0).map(x => ({ ...x, done: true })) }))
      .filter(e => e.entries.length > 0)
    if (!clean.length) { setError('El entrenamiento tiene que tener al menos una serie con repeticiones.'); return }
    await db.sessions.put({ ...session, startedAt, finishedAt: startedAt + minutes * 60_000, pausedMs: 0, pausedAt: null, exercises: clean, notes })
    onClose()
  }

  return (
    <Sheet title="Editar entrenamiento" onClose={onClose}>
      <p className="small muted">{session.title}</p>
      <div className="grid2">
        <div className="field"><label className="small" htmlFor="ed-d">Fecha</label><input id="ed-d" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
        <div className="field"><label className="small" htmlFor="ed-t">Hora de inicio</label><input id="ed-t" type="time" value={time} onChange={e => setTime(e.target.value)} /></div>
      </div>
      <div className="field"><label className="small" htmlFor="ed-m">Duración (minutos)</label><NumInput id="ed-m" decimal={false} value={minutes} onValue={setMinutes} /></div>

      {exercises.map((ex, i) => (
        <section key={ex.key} className="card" style={{ background: 'var(--bg)' }}>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <b className="grow">{i + 1}. {getExercise(ex.exerciseId).name}</b>
            <button className="btn small ghost" onClick={() => setSwapIdx(i)}>Cambiar</button>
          </div>
          <div className="set-head" style={{ gridTemplateColumns: '28px 1fr 1fr 64px 44px' }}><span>#</span><span>Kg</span><span>Reps</span><span>RIR</span><span /></div>
          {ex.entries.map((e, k) => (
            <div key={k} className="set-row" style={{ gridTemplateColumns: '28px 1fr 1fr 64px 44px' }}>
              <span className="num">{k + 1}</span>
              <NumInput aria-label={`Kilos serie ${k + 1}`} value={e.kg} onValue={n => setEntry(i, k, { kg: n })} placeholder="kg" />
              <NumInput decimal={false} aria-label={`Repeticiones serie ${k + 1}`} value={e.reps} onValue={n => setEntry(i, k, { reps: n == null ? null : Math.round(n) })} placeholder="reps" />
              <select aria-label={`RIR serie ${k + 1}`} value={e.rir ?? ex.rir} onChange={v => setEntry(i, k, { rir: Number(v.target.value) })}>
                {[0, 1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <button className="check" aria-label={`Borrar serie ${k + 1}`} style={{ color: 'var(--danger)' }}
                onClick={() => setEx(i, { ...ex, entries: ex.entries.filter((_, j) => j !== k) })}>✕</button>
            </div>
          ))}
          <div className="row mt">
            <button className="btn small ghost" onClick={() => addSet(i)}>+ Serie</button>
            <span className="grow" />
            <button className="btn small ghost danger" style={{ border: 0 }} onClick={() => confirm('¿Quitar este ejercicio del entrenamiento?') && setExercises(xs => xs.filter((_, j) => j !== i))}>Quitar ejercicio</button>
          </div>
        </section>
      ))}
      <button className="btn dashed" onClick={() => setAdding(true)}>+ Añadir ejercicio</button>

      <div className="field mt"><label htmlFor="ed-n">Notas</label><textarea id="ed-n" value={notes} onChange={e => setNotes(e.target.value)} /></div>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn primary" onClick={save}>Guardar cambios</button>
      <button className="btn" onClick={onClose}>Cancelar</button>

      {swapIdx != null && (
        <Sheet title="Cambiar ejercicio" onClose={() => setSwapIdx(null)}>
          <ExerciseOptions baseId={baseIdOf(session, exercises[swapIdx])} current={exercises[swapIdx].exerciseId}
            onPick={id => { setEx(swapIdx, { ...exercises[swapIdx], exerciseId: id, pct: undefined }); setSwapIdx(null) }} />
        </Sheet>
      )}
      {adding && <Sheet title="Añadir ejercicio" onClose={() => setAdding(false)}><ExerciseByMuscle onPick={addExercise} /></Sheet>}
    </Sheet>
  )
}

