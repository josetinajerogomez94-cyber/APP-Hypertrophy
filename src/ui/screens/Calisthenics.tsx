import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { v4 as uuid } from 'uuid'
import { db } from '../../persistence/db'
import { updateSettings } from '../../persistence/bootstrap'
import { CALI_PHASES, PUSHUP_GOAL, phaseDone, pushupReps, type CaliMaxes } from '../../domain/calisthenics'
import { getExercise } from '../../domain/exercises'
import { estimateMinutes, formatDate, resolveTarget } from '../../domain/program'
import { buildCaliSession } from '../../app/training'
import { useUI } from '../../app/store'
import type { AppSettings, CaliTest } from '../../domain/types'
import { useActiveSession } from '../hooks'
import { NumInput } from '../components/Sheet'
import { formatRest } from './Train'

export function Calisthenics({ settings }: { settings: AppSettings }) {
  const tests = useLiveQuery(() => db.caliTests.orderBy('date').reverse().toArray(), [])
  const active = useActiveSession()
  const setTab = useUI(s => s.setTab)
  const [showTest, setShowTest] = useState(false)
  if (!tests || active === undefined) return <p className="muted">Cargando…</p>

  const phaseIdx = Math.min(3, Math.max(0, (settings.caliPhase ?? 1) - 1))
  const plan = settings.caliDays ?? 2
  const phase = CALI_PHASES[phaseIdx]
  const last = tests[0] ?? null
  const maxes: CaliMaxes | null = last ? { pullups: last.pullups, dips: last.dips, pushups: last.pushups, c2b: last.c2b ?? undefined, sbDips: last.sbDips ?? undefined, muscleUps: last.muscleUps ?? undefined } : null
  const ready = phaseDone(phase, maxes) && phaseIdx < 3
  const pr = pushupReps(last?.pushups)

  async function start(dayIdx: number) {
    if (active) { setTab('entrenar'); return }
    await db.sessions.add(await buildCaliSession(phaseIdx, dayIdx))
    setTab('entrenar')
  }

  return (
    <>
      <section className="card">
        <h2>🤸 Calistenia</h2>
        <p className="small mb0">Complemento <b>opcional</b> para tus días libres, <b>totalmente aparte</b> de tu rutina: no cambia los mesociclos, los RM ni los pesos que te sugiere la rutina principal.</p>
        <ul className="small mt mb0" style={{ paddingLeft: '1.1rem' }}>
          <li><b>Calistenia</b> para espalda (dominadas → muscle-up), pecho (flexiones) y fondos.</li>
          <li><b>Brazos con mancuernas:</b> curl, martillo, tras nuca y patada de tríceps.</li>
          <li><b>Abdomen</b> en todas las sesiones. Sin pierna. ~45 min.</li>
        </ul>
      </section>

      {!last && (
        <section className="card" style={{ borderColor: 'var(--warn)' }}>
          <h2>Empieza por el test</h2>
          <p className="small">Con tus máximos la app sabe en qué fase estás y cuántas flexiones hacer por serie.</p>
          <button className="btn primary" onClick={() => setShowTest(true)}>Hacer el test</button>
        </section>
      )}

      <section className="card meso" style={{ ['--c' as any]: phase.color }}>
        <div className="tiny muted">FASE ACTUAL</div>
        <h2 className="mb0">{phase.short} · {phase.name}</h2>
        <p className="small muted mt">{phase.description}</p>
        <p className="small"><b>Objetivo para pasar de fase:</b> {phase.goal}</p>
        {phase.criteria.map(c => {
          const v = maxes?.[c.key] ?? 0
          return (
            <div key={c.key} style={{ marginBottom: '.5rem' }}>
              <div className="kv small" style={{ padding: 0 }}><span>{c.label}</span><b>{v} / {c.target}</b></div>
              <div className="bar"><i style={{ width: `${Math.min(100, (v / c.target) * 100)}%`, background: v >= c.target ? 'var(--ok)' : undefined }} /></div>
            </div>
          )
        })}
        {ready && (
          <div className="note ok">
            ¡Has cumplido el objetivo de la {phase.short}! Cuando quieras, pasa a la siguiente.
            <button className="btn small primary mt" onClick={() => updateSettings(db, { caliPhase: phaseIdx + 2 })}>Pasar a la {CALI_PHASES[phaseIdx + 1].short}</button>
          </div>
        )}
        {phaseIdx === 3 && phaseDone(phase, maxes) && <div className="note ok">🏆 ¡5 muscle-ups seguidos! Objetivo conseguido.</div>}
        <details className="mt">
          <summary className="small accent">Cambiar de fase manualmente</summary>
          <div className="seg mt">
            {CALI_PHASES.map((p, i) => <button key={p.id} aria-pressed={i === phaseIdx} onClick={() => updateSettings(db, { caliPhase: i + 1 })}>{i + 1}</button>)}
          </div>
        </details>
      </section>

      <section className="card">
        <h2>¿Cuántos días esta semana?</h2>
        <div className="seg" role="group" aria-label="Plan de calistenia">
          <button aria-pressed={plan === 2} onClick={() => updateSettings(db, { caliDays: 2 })}>Plan de 2 días</button>
          <button aria-pressed={plan === 1} onClick={() => updateSettings(db, { caliDays: 1 })}>Plan de 1 día</button>
        </div>
        <p className="tiny muted mt mb0">{plan === 2 ? 'Día A (espalda y bíceps) y día B (pecho y tríceps). Si puedes, deja al menos un día entre los dos.' : 'Una sesión completa para no perder la constancia las semanas que vas justo de tiempo.'}</p>
      </section>

      {phase.days.map((d, i) => ({ d, i })).filter(({ i }) => (plan === 2 ? i < 2 : i === 2)).map(({ d, i }) => {
        const min = estimateMinutes(d.items.map(p => resolveTarget(phase, 0, p)))
        const label = i === 2 ? 'Sesión completa' : `Día ${i === 0 ? 'A' : 'B'}`
        return (
          <section key={d.id} className="card">
            <div className="h-row"><div><h2 className="mb0">{label} · {d.name.replace(' (calistenia)', '')}</h2><div className="tiny muted">{d.focus}</div></div><span className="chip">≈{min}′</span></div>
            <ul className="list">
              {d.items.map((p, k) => {
                const ex = getExercise(p.ex)
                const reps = p.ex === 'bw_pushup' && pr ? `${pr}` : p.reps[0] === p.reps[1] ? `${p.reps[0]}` : `${p.reps[0]}-${p.reps[1]}`
                return (
                  <li key={k} className="small">
                    <b>{ex.name}</b>
                    <div className="tiny muted">{p.sets} × {reps}{ex.timed ? ' s' : ''} · desc. {formatRest(p.rest)}{p.note ? ` · ${p.note}` : ''}</div>
                  </li>
                )
              })}
            </ul>
            <button className="btn primary mt" onClick={() => start(i)}>{active ? 'Ya tienes un entreno en curso' : `Empezar ${i === 2 ? 'sesión completa' : `día ${i === 0 ? 'A' : 'B'}`}`}</button>
          </section>
        )
      })}

      <section className="card">
        <div className="h-row"><h2 className="mb0">Tests de máximos</h2><button className="btn small" onClick={() => setShowTest(v => !v)}>{showTest ? 'Cerrar' : 'Nuevo test'}</button></div>
        {showTest && <TestForm phase={phaseIdx + 1} onSaved={() => setShowTest(false)} />}
        <div className="kv small"><span>Flexiones (objetivo {PUSHUP_GOAL})</span><b>{last?.pushups ?? '—'} / {PUSHUP_GOAL}</b></div>
        <div className="bar"><i style={{ width: `${Math.min(100, ((last?.pushups ?? 0) / PUSHUP_GOAL) * 100)}%` }} /></div>
        {pr && <p className="tiny muted mt">En las sesiones haces series de <b>{pr} flexiones</b> (60 % de tu máximo). Repite el test cada 2 semanas.</p>}
        {tests.length > 0 && (
          <table className="t mt">
            <thead><tr><th>Fecha</th><th className="n">Dom.</th><th className="n">Fondos</th><th className="n">Flex.</th><th className="n">Al pecho</th><th className="n">MU</th></tr></thead>
            <tbody>{tests.slice(0, 8).map(t => (
              <tr key={t.id}><td>{formatDate(new Date(t.date))}</td><td className="n">{t.pullups}</td><td className="n">{t.dips}</td><td className="n">{t.pushups}</td><td className="n">{t.c2b ?? '—'}</td><td className="n">{t.muscleUps ?? '—'}</td></tr>
            ))}</tbody>
          </table>
        )}
      </section>

      <section className="card">
        <h2>Cómo funciona la progresión</h2>
        <ol className="small" style={{ paddingLeft: '1.2rem', margin: 0 }}>
          {CALI_PHASES.map(p => <li key={p.id} style={{ marginBottom: '.35rem' }}><b>{p.name}:</b> {p.goal.charAt(0).toLowerCase() + p.goal.slice(1)}.</li>)}
        </ol>
        <p className="tiny muted mt mb0">Solo pasas de fase cuando cumples el objetivo. Si un ejercicio de tu fase aún no te sale, usa la goma o vuelve un paso atrás.</p>
      </section>
    </>
  )
}

function TestForm({ phase, onSaved }: { phase: number; onSaved: () => void }) {
  const [v, setV] = useState<Record<string, number | null>>({})
  const f = (k: string, label: string, help?: string) => (
    <div className="field">
      <label className="small" htmlFor={`ct-${k}`}>{label}</label>
      <NumInput id={`ct-${k}`} decimal={false} value={v[k] ?? null} onValue={n => setV(x => ({ ...x, [k]: n }))} placeholder="máx." />
      {help && <div className="tiny muted">{help}</div>}
    </div>
  )
  const ok = v.pullups != null && v.dips != null && v.pushups != null
  async function save() {
    const t: CaliTest = { id: uuid(), date: Date.now(), pullups: v.pullups!, dips: v.dips!, pushups: v.pushups!, c2b: v.c2b ?? null, sbDips: v.sbDips ?? null, muscleUps: v.muscleUps ?? null }
    await db.caliTests.add(t)
    onSaved()
  }
  return (
    <div className="mt">
      <p className="tiny muted">Descansa 3-5 min entre ejercicios. Repeticiones limpias, sin balanceo. Si un ejercicio aún no te sale, déjalo vacío.</p>
      <div className="grid3">
        {f('pullups', 'Dominadas')}
        {f('dips', 'Fondos')}
        {f('pushups', 'Flexiones')}
      </div>
      <div className="grid3">
        {f('c2b', 'Al pecho', phase < 2 ? 'Opcional' : undefined)}
        {f('sbDips', 'Fondos barra', phase < 3 ? 'Opcional' : undefined)}
        {f('muscleUps', 'Muscle-ups', phase < 4 ? 'Opcional' : undefined)}
      </div>
      <button className="btn primary" disabled={!ok} onClick={save}>Guardar test</button>
    </div>
  )
}
