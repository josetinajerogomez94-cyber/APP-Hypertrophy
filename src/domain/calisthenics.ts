import type { Mesocycle, Prescription } from './program'

/**
 * CALISTENIA (complemento opcional, aparte de la rutina principal)
 * Solo tren superior. Objetivos: sacar el muscle-up, máximo de flexiones, y más hombro y brazos.
 * 2 días: A = tirón / muscle-up + bíceps + deltoides posterior · B = empuje / flexiones + hombro + tríceps. ~45 min.
 * 4 fases: solo se pasa a la siguiente al cumplir su objetivo (lo decide el usuario).
 * kg = lastre (0 = solo tu peso). Los isométricos se apuntan en segundos en la columna de reps.
 */

const P = (ex: string, sets: number, reps: [number, number] | number, rest: number, note?: string, rir = 2): Prescription =>
  ({ ex, sets, reps: typeof reps === 'number' ? [reps, reps] : reps, rir, rest, note })

export interface CaliPhase extends Mesocycle {
  phase: number
  criteria: { key: keyof CaliMaxes; label: string; target: number }[]
}

export interface CaliMaxes { pullups: number; dips: number; pushups: number; c2b?: number; sbDips?: number; muscleUps?: number }

const one = [{ label: 'Sesión' }]

export const CALI_PHASES: CaliPhase[] = [
  {
    id: 'cali1', phase: 1, short: 'Fase 1', name: 'Fuerza base', color: '#6EDC9A', weeks: one,
    goal: 'Llegar a 10-12 dominadas estrictas y 15 fondos',
    description: 'Construye la fuerza de tirón y empuje con tu peso y el agarre falso que necesitarás para el muscle-up.',
    criteria: [{ key: 'pullups', label: 'Dominadas estrictas', target: 10 }, { key: 'dips', label: 'Fondos en paralelas', target: 15 }],
    days: [
      { id: 'cali1a', name: 'Tirón (calistenia)', focus: 'Dominadas, bíceps y deltoides posterior', items: [
        P('bw_pullup', 4, [4, 10], 120, 'Deja 1-2 repeticiones en reserva en cada serie.'),
        P('neg_pullup', 2, [3, 5], 90),
        P('chinup', 3, [5, 8], 90),
        P('bw_curl', 3, [8, 12], 60),
        P('band_face_pull', 3, [15, 20], 45)
      ] },
      { id: 'cali1b', name: 'Empuje (calistenia)', focus: 'Fondos, flexiones, hombro y tríceps', items: [
        P('bw_dips', 4, [6, 12], 120),
        P('bw_pushup', 3, [10, 20], 75, 'Al 60 % de tu máximo (te lo calcula el test).'),
        P('pike_pushup', 3, [6, 10], 75),
        P('band_lateral', 3, [15, 20], 45),
        P('diamond_pushup', 3, [6, 12], 60)
      ] }
    ]
  },
  {
    id: 'cali2', phase: 2, short: 'Fase 2', name: 'Tirón explosivo', color: '#4FD1E5', weeks: one,
    goal: 'Hacer 5 dominadas llevando la barra al pecho',
    description: 'El muscle-up necesita tirar rápido y alto. Aquí entrenas la velocidad y la altura del tirón.',
    criteria: [{ key: 'c2b', label: 'Dominadas al pecho', target: 5 }],
    days: [
      { id: 'cali2a', name: 'Tirón (calistenia)', focus: 'Tirón explosivo, bíceps y deltoides posterior', items: [
        P('explosive_pullup', 4, [3, 5], 120, 'Calidad máxima: para la serie si la barra ya no llega al pecho.'),
        P('band_c2b', 2, [4, 6], 90),
        P('chinup', 3, [6, 10], 75, 'Con lastre si haces más de 10.'),
        P('kip_swing', 2, [8, 10], 45),
        P('bw_curl', 3, [10, 12], 60),
        P('band_face_pull', 2, [15, 20], 45)
      ] },
      { id: 'cali2b', name: 'Empuje (calistenia)', focus: 'Fondos, flexiones, hombro y tríceps', items: [
        P('bw_dips', 3, [10, 15], 120, 'Con lastre si haces más de 15.'),
        P('bw_pushup', 3, [12, 25], 60, 'Al 60 % de tu máximo.'),
        P('archer_pushup', 2, [4, 6], 60, 'Reps por lado.'),
        P('elevated_pike', 3, [6, 10], 75),
        P('band_lateral', 3, [15, 20], 45),
        P('bw_tri_ext', 2, [8, 12], 60)
      ] }
    ]
  },
  {
    id: 'cali3', phase: 3, short: 'Fase 3', name: 'Transición', color: '#B794F4', weeks: one,
    goal: 'Hacer 10 fondos en barra recta y controlar el muscle-up negativo',
    description: 'La parte más técnica: pasar de estar colgado a estar encima de la barra.',
    criteria: [{ key: 'sbDips', label: 'Fondos en barra recta', target: 10 }, { key: 'c2b', label: 'Dominadas al pecho', target: 8 }],
    days: [
      { id: 'cali3a', name: 'Tirón (calistenia)', focus: 'Transición del muscle-up y bíceps', items: [
        P('low_bar_transition', 2, [5, 6], 60),
        P('neg_muscleup', 3, [2, 3], 105, 'Bajada de 5 s.'),
        P('band_muscleup', 2, [2, 3], 120),
        P('explosive_pullup', 3, [3, 4], 90, 'Barra al ombligo.'),
        P('chinup', 3, [6, 10], 75, 'Con lastre.'),
        P('bw_curl', 2, [10, 12], 60)
      ] },
      { id: 'cali3b', name: 'Empuje (calistenia)', focus: 'Fondos en barra, flexiones, hombro y tríceps', items: [
        P('straight_bar_dip', 4, [6, 10], 90),
        P('bw_pushup', 3, [15, 30], 60, 'Al 60 % de tu máximo.'),
        P('wall_hs', 2, [20, 40], 60, 'Segundos.'),
        P('elevated_pike', 3, [6, 10], 75),
        P('band_lateral', 3, [15, 20], 45),
        P('diamond_pushup', 2, [8, 15], 60)
      ] }
    ]
  },
  {
    id: 'cali4', phase: 4, short: 'Fase 4', name: 'Muscle-up', color: '#F2B84B', weeks: one,
    goal: 'Muscle-up: 1 → 3 → 5 seguidos',
    description: 'Ya tienes las piezas. Ahora repeticiones sueltas de calidad con descanso completo y, poco a poco, series cortas.',
    criteria: [{ key: 'muscleUps', label: 'Muscle-ups seguidos', target: 5 }],
    days: [
      { id: 'cali4a', name: 'Tirón (calistenia)', focus: 'Muscle-up, bíceps y deltoides posterior', items: [
        P('muscle_up', 5, [1, 3], 120, 'Para en cuanto la técnica se rompa.'),
        P('neg_muscleup', 2, [2, 3], 90),
        P('chinup', 3, [6, 10], 90, 'Con lastre.'),
        P('bw_curl', 3, [10, 12], 60),
        P('band_face_pull', 2, [15, 20], 45)
      ] },
      { id: 'cali4b', name: 'Empuje (calistenia)', focus: 'Fondos en barra, flexiones, hombro y tríceps', items: [
        P('straight_bar_dip', 3, [10, 15], 90),
        P('bw_pushup', 3, [20, 35], 60, 'Al 60 % de tu máximo.'),
        P('hspu_neg', 3, [3, 5], 90),
        P('wall_hs', 2, [30, 45], 60, 'Segundos.'),
        P('band_lateral', 3, [15, 20], 45),
        P('bw_tri_ext', 3, [8, 12], 60)
      ] }
    ]
  }
]

export const PUSHUP_GOAL = 50

/** Repeticiones de flexiones por serie: el 60 % de tu último máximo. */
export const pushupReps = (max: number | undefined) => (max && max > 0 ? Math.max(5, Math.round(max * 0.6)) : null)

/** ¿Cumple los objetivos de su fase? */
export function phaseDone(phase: CaliPhase, m: CaliMaxes | null): boolean {
  if (!m) return false
  return phase.criteria.every(c => (m[c.key] ?? 0) >= c.target)
}
