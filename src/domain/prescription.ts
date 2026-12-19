import { getExercise, type ExerciseDef } from './exercises'
import { resolveTarget } from './program'
import { findMeso } from './plans'
import type { SessionExercise, WorkoutSession } from './types'

/**
 * PRESCRIPCIÓN SEGÚN EL TIPO DE EJERCICIO Y SU POSICIÓN
 *
 *  - El primer ejercicio de un músculo en la sesión ("principal") se hace descansado:
 *    más peso, menos repeticiones y descansos largos.
 *  - Los siguientes del mismo músculo ("secundario") llegan con fatiga acumulada:
 *    más repeticiones, algo menos de peso y descansos más cortos.
 *  - Multiarticulares pesados (barra, multipower, belt squat, hack, prensa…) → rangos bajos y 2:30-3′.
 *    Multiarticulares con mancuernas / máquina → rangos medios y 1:30-2′.
 *    Aislamiento → rangos altos y 45-75″.
 *
 * Si no cambias nada, se respeta EXACTAMENTE la rutina planificada.
 * Solo cuando cambias un ejercicio o el orden real (el que empiezas antes), se recalcula.
 */

export type ExKind = 'heavy' | 'compound' | 'isolation'
export type Role = 'principal' | 'secundario'

const HEAVY = new Set(['belt_squat', 'hack', 'leg_press', 'smith_squat', 'trap_bar', 'tbar_row', 'smith_hip_thrust', 'machine_hip_thrust'])

export function exKind(def: ExerciseDef): ExKind {
  if (!def.compound) return 'isolation'
  if (def.bar || def.id.startsWith('smith_') || HEAVY.has(def.id)) return 'heavy'
  return 'compound'
}

export const KIND_LABEL: Record<ExKind, string> = { heavy: 'Multiarticular pesado', compound: 'Multiarticular', isolation: 'Aislamiento' }

const TABLE: Record<ExKind, Record<Role, { reps: [number, number]; rest: number }>> = {
  heavy: { principal: { reps: [6, 8], rest: 180 }, secundario: { reps: [8, 10], rest: 150 } },
  compound: { principal: { reps: [8, 10], rest: 120 }, secundario: { reps: [10, 12], rest: 90 } },
  isolation: { principal: { reps: [10, 15], rest: 75 }, secundario: { reps: [12, 15], rest: 60 } }
}

export function ruleTarget(exId: string, role: Role) {
  const def = getExercise(exId)
  const r = TABLE[exKind(def)][role]
  // Elevaciones laterales y deltoides posterior rinden mejor con rangos altos
  if (exKind(def) === 'isolation' && def.primary === 'hombros') return { reps: [12, 20] as [number, number], rest: role === 'principal' ? 60 : 45 }
  return r
}

/** Orden real: primero los ejercicios ya empezados (por la hora de su primera serie), después el resto en el orden de la lista. */
export function effectiveOrder(exs: SessionExercise[]): number[] {
  const firstDone = (e: SessionExercise) => Math.min(...e.entries.filter(x => x.done && x.doneAt).map(x => x.doneAt!))
  const started = exs.map((e, i) => ({ i, t: firstDone(e) })).filter(x => Number.isFinite(x.t)).sort((a, b) => a.t - b.t).map(x => x.i)
  const rest = exs.map((_, i) => i).filter(i => !started.includes(i))
  return [...started, ...rest]
}

/** ¿Es el primer ejercicio de su músculo principal en el orden indicado? */
export function roleAt(exIds: string[], order: number[], i: number): Role {
  const mus = getExercise(exIds[i]).primary
  for (const j of order) {
    if (j === i) return 'principal'
    if (getExercise(exIds[j]).primary === mus) return 'secundario'
  }
  return 'principal'
}

/** Prescripción planificada del hueco (si existe) y su papel en el orden original del plan. */
export function planned(s: WorkoutSession, ex: SessionExercise) {
  if (ex.key.startsWith('extra')) return null
  const meso = findMeso(s.mesoId)
  const [dayId, idx] = ex.key.split(':')
  const day = meso?.days.find(d => d.id === dayId)
  const p = day?.items[Number(idx)]
  if (!meso || !day || !p) return null
  const t = resolveTarget(meso, s.weekIndex, p)
  const ids = day.items.map(x => x.ex)
  return { ex: p.ex, reps: t.reps, rest: t.rest, pct: t.pct, role: roleAt(ids, ids.map((_, k) => k), Number(idx)) }
}

const fmtRest = (sec: number) => (sec % 60 === 0 ? `${sec / 60}′` : `${Math.floor(sec / 60)}′${String(sec % 60).padStart(2, '0')}″`)

/**
 * Recalcula repeticiones y descanso de los ejercicios AÚN NO EMPEZADOS según el ejercicio elegido y el orden real.
 * Los ejercicios a porcentaje del 1RM y la calistenia no se tocan.
 */
export function adaptSession(s: WorkoutSession, isMain: boolean): WorkoutSession {
  if (!isMain) return s
  const order = effectiveOrder(s.exercises)
  const ids = s.exercises.map(e => e.exerciseId)
  let changed = false
  const exercises = s.exercises.map((ex, i) => {
    if (ex.entries.some(x => x.done)) return ex
    if (ex.pct != null) { // básico a % del 1RM: no se cambia la prescripción de fuerza, solo se avisa
      const note = roleAt(ids, order, i) === 'secundario' ? 'Este básico va a % de tu 1RM y rinde mejor al principio. Si lo haces después de otro del mismo músculo, quizá no llegues a las reps: baja un 5 % si hace falta.' : undefined
      if (note === ex.adapted) return ex
      changed = true
      return { ...ex, adapted: note }
    }
    const def = getExercise(ex.exerciseId)
    if (def.bodyweight) return ex
    const role = roleAt(ids, order, i)
    const plan = planned(s, ex)
    let reps: [number, number], rest: number, adapted: string | undefined
    if (plan && plan.ex === ex.exerciseId && plan.role === role) {
      reps = plan.reps; rest = plan.rest; adapted = undefined // como en la rutina
    } else {
      const r = ruleTarget(ex.exerciseId, role)
      reps = r.reps; rest = r.rest
      const why = plan && plan.ex !== ex.exerciseId ? 'Has cambiado el ejercicio' : 'Has cambiado el orden'
      adapted = `${why}: como ${KIND_LABEL[exKind(def)].toLowerCase()} ${role === 'principal' ? 'que abre el músculo' : 'después de otro del mismo músculo'} → ${reps[0]}-${reps[1]} reps y descanso de ${fmtRest(rest)}.`
    }
    if (reps[0] === ex.reps[0] && reps[1] === ex.reps[1] && rest === ex.rest && adapted === ex.adapted) return ex
    changed = true
    return { ...ex, reps, rest, adapted, suggestedKg: null }
  })
  return changed ? { ...s, exercises } : s
}

/** Vista previa de cómo quedaría un ejercicio si lo pones en el hueco i. */
export function previewSwap(s: WorkoutSession, i: number, exId: string): { reps: [number, number]; rest: number; sets: number } {
  const exs = s.exercises.map((e, k) => (k === i ? { ...e, exerciseId: exId } : e))
  const ids = exs.map(e => e.exerciseId)
  const role = roleAt(ids, effectiveOrder(exs), i)
  const plan = planned(s, s.exercises[i])
  if (plan && plan.ex === exId && plan.role === role) return { reps: plan.reps, rest: plan.rest, sets: s.exercises[i].entries.length }
  return { ...ruleTarget(exId, role), sets: s.exercises[i].entries.length }
}

export { fmtRest }
