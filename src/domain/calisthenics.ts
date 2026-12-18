import type { Mesocycle, Prescription } from './program'

/**
 * CALISTENIA (complemento opcional, aparte de la rutina principal)
 * Calistenia para espalda (dominadas → muscle-up), pecho (flexiones) y fondos;
 * brazos con mancuernas (curl, martillo, tras nuca, patada) y abdomen. Sin pierna. ~60 min.
 * Dos planes: 2 días/semana (A = espalda y bíceps · B = pecho y tríceps) o 1 día (completo).
 * Totalmente aparte: no afecta a la rutina principal, los RM ni los mesociclos.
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
      { id: 'cali1a', name: 'Espalda y bíceps (calistenia)', focus: 'Dominadas / muscle-up, bíceps con mancuernas y abdomen', items: [
        P('bw_pullup', 5, [4, 10], 120, 'Deja 1-2 repeticiones en reserva en cada serie.'),
        P('neg_pullup', 2, [3, 5], 90, 'Bajada de 5 s.'),
        P('chinup', 3, [5, 8], 90, 'Palmas hacia ti: espalda y bíceps.'),
        P('aus_row', 3, [8, 12], 75),
        P('db_curl', 3, [8, 12], 60),
        P('hammer', 2, [10, 12], 45),
        P('hanging_raise', 3, [8, 12], 45, 'También te da agarre y control para el muscle-up.'),
        P('plank', 2, [40, 60], 45, 'Segundos.')
      ] },
      { id: 'cali1b', name: 'Pecho y tríceps (calistenia)', focus: 'Fondos, flexiones, tríceps con mancuernas y abdomen', items: [
        P('bw_dips', 4, [6, 12], 90),
        P('bw_pushup', 4, [10, 20], 75, 'Al 60 % de tu máximo (te lo calcula el test).'),
        P('diamond_pushup', 3, [6, 12], 45),
        P('db_overhead_ext', 3, [10, 12], 60),
        P('db_kickback', 3, [12, 15], 45, 'Reps por brazo.'),
        P('hollow', 3, [20, 40], 45, 'Segundos.'),
        P('ab_wheel', 3, [8, 12], 45),
        P('plank', 2, [40, 60], 45, 'Segundos.')
      ] },
      { id: 'cali1c', name: 'Completo (calistenia)', focus: 'Plan de 1 día: tirón, empuje, brazos y abdomen', items: [
        P('bw_pullup', 4, [4, 10], 120, 'Deja 1-2 repeticiones en reserva en cada serie.'),
        P('neg_pullup', 2, [3, 5], 90, 'Bajada de 5 s.'),
        P('aus_row', 2, [8, 12], 75),
        P('bw_dips', 3, [6, 12], 90),
        P('bw_pushup', 3, [10, 20], 75, 'Al 60 % de tu máximo (te lo calcula el test).'),
        P('db_curl', 3, [8, 12], 45),
        P('db_overhead_ext', 3, [10, 12], 45),
        P('hanging_raise', 2, [8, 12], 45)
      ] }
    ]
  },
  {
    id: 'cali2', phase: 2, short: 'Fase 2', name: 'Tirón explosivo', color: '#4FD1E5', weeks: one,
    goal: 'Hacer 5 dominadas llevando la barra al pecho',
    description: 'El muscle-up necesita tirar rápido y alto. Aquí entrenas la velocidad y la altura del tirón.',
    criteria: [{ key: 'c2b', label: 'Dominadas al pecho', target: 5 }],
    days: [
      { id: 'cali2a', name: 'Espalda y bíceps (calistenia)', focus: 'Dominadas / muscle-up, bíceps con mancuernas y abdomen', items: [
        P('explosive_pullup', 5, [3, 5], 120, 'Calidad máxima: para la serie si la barra ya no llega al pecho.'),
        P('band_c2b', 2, [4, 6], 75),
        P('bw_pullup', 3, [5, 8], 90, 'Con lastre si haces más de 8.'),
        P('chinup', 3, [6, 10], 90, 'Con lastre si haces más de 10.'),
        P('db_curl', 3, [8, 12], 60),
        P('hammer', 2, [10, 12], 45),
        P('hanging_raise', 3, [8, 12], 45, 'También te da agarre y control para el muscle-up.'),
        P('plank', 2, [40, 60], 45, 'Segundos.')
      ] },
      { id: 'cali2b', name: 'Pecho y tríceps (calistenia)', focus: 'Fondos, flexiones, tríceps con mancuernas y abdomen', items: [
        P('bw_dips', 4, [10, 15], 90, 'Con lastre si haces más de 15.'),
        P('bw_pushup', 4, [12, 25], 75, 'Al 60 % de tu máximo.'),
        P('archer_pushup', 3, [4, 6], 45, 'Reps por lado.'),
        P('db_overhead_ext', 3, [10, 12], 60),
        P('db_kickback', 3, [12, 15], 45, 'Reps por brazo.'),
        P('hollow', 3, [20, 40], 45, 'Segundos.'),
        P('ab_wheel', 3, [8, 12], 45),
        P('plank', 2, [40, 60], 45, 'Segundos.')
      ] },
      { id: 'cali2c', name: 'Completo (calistenia)', focus: 'Plan de 1 día: tirón, empuje, brazos y abdomen', items: [
        P('explosive_pullup', 4, [3, 5], 120, 'Calidad máxima: para la serie si la barra ya no llega al pecho.'),
        P('band_c2b', 2, [4, 6], 75),
        P('chinup', 2, [6, 10], 90, 'Con lastre si haces más de 10.'),
        P('bw_dips', 3, [10, 15], 90, 'Con lastre si haces más de 15.'),
        P('bw_pushup', 3, [12, 25], 75, 'Al 60 % de tu máximo.'),
        P('db_curl', 3, [8, 12], 45),
        P('db_overhead_ext', 3, [10, 12], 45),
        P('hanging_raise', 2, [8, 12], 45)
      ] }
    ]
  },
  {
    id: 'cali3', phase: 3, short: 'Fase 3', name: 'Transición', color: '#B794F4', weeks: one,
    goal: 'Hacer 10 fondos en barra recta y controlar el muscle-up negativo',
    description: 'La parte más técnica: pasar de estar colgado a estar encima de la barra.',
    criteria: [{ key: 'sbDips', label: 'Fondos en barra recta', target: 10 }, { key: 'c2b', label: 'Dominadas al pecho', target: 8 }],
    days: [
      { id: 'cali3a', name: 'Espalda y bíceps (calistenia)', focus: 'Dominadas / muscle-up, bíceps con mancuernas y abdomen', items: [
        P('neg_muscleup', 4, [2, 3], 120, 'Bajada de 5 s.'),
        P('band_muscleup', 3, [2, 3], 120),
        P('low_bar_transition', 3, [5, 6], 60),
        P('chinup', 3, [6, 10], 90, 'Con lastre.'),
        P('db_curl', 3, [8, 12], 60),
        P('hammer', 2, [10, 12], 45),
        P('hanging_raise', 3, [8, 12], 45, 'También te da agarre y control para el muscle-up.'),
        P('plank', 2, [40, 60], 45, 'Segundos.')
      ] },
      { id: 'cali3b', name: 'Pecho y tríceps (calistenia)', focus: 'Fondos, flexiones, tríceps con mancuernas y abdomen', items: [
        P('straight_bar_dip', 4, [6, 10], 90),
        P('bw_pushup', 4, [15, 30], 75, 'Al 60 % de tu máximo.'),
        P('archer_pushup', 3, [5, 8], 45, 'Reps por lado.'),
        P('db_overhead_ext', 3, [10, 12], 60),
        P('db_kickback', 3, [12, 15], 45, 'Reps por brazo.'),
        P('hollow', 3, [20, 40], 45, 'Segundos.'),
        P('ab_wheel', 3, [8, 12], 45),
        P('plank', 2, [40, 60], 45, 'Segundos.')
      ] },
      { id: 'cali3c', name: 'Completo (calistenia)', focus: 'Plan de 1 día: tirón, empuje, brazos y abdomen', items: [
        P('neg_muscleup', 4, [2, 3], 120, 'Bajada de 5 s.'),
        P('band_muscleup', 2, [2, 3], 120),
        P('chinup', 2, [6, 10], 90, 'Con lastre.'),
        P('straight_bar_dip', 3, [6, 10], 90),
        P('bw_pushup', 3, [15, 30], 75, 'Al 60 % de tu máximo.'),
        P('db_curl', 3, [8, 12], 45),
        P('db_overhead_ext', 3, [10, 12], 45),
        P('hanging_raise', 2, [8, 12], 45)
      ] }
    ]
  },
  {
    id: 'cali4', phase: 4, short: 'Fase 4', name: 'Muscle-up', color: '#F2B84B', weeks: one,
    goal: 'Muscle-up: 1 → 3 → 5 seguidos',
    description: 'Ya tienes las piezas. Ahora repeticiones sueltas de calidad con descanso completo y, poco a poco, series cortas.',
    criteria: [{ key: 'muscleUps', label: 'Muscle-ups seguidos', target: 5 }],
    days: [
      { id: 'cali4a', name: 'Espalda y bíceps (calistenia)', focus: 'Dominadas / muscle-up, bíceps con mancuernas y abdomen', items: [
        P('muscle_up', 5, [1, 3], 120, 'Para en cuanto la técnica se rompa.'),
        P('neg_muscleup', 2, [2, 3], 90),
        P('bw_pullup', 3, [5, 8], 90, 'Con lastre.'),
        P('chinup', 2, [6, 10], 90, 'Con lastre.'),
        P('db_curl', 3, [8, 12], 60),
        P('hammer', 2, [10, 12], 45),
        P('hanging_raise', 3, [8, 12], 45, 'También te da agarre y control para el muscle-up.'),
        P('plank', 2, [40, 60], 45, 'Segundos.')
      ] },
      { id: 'cali4b', name: 'Pecho y tríceps (calistenia)', focus: 'Fondos, flexiones, tríceps con mancuernas y abdomen', items: [
        P('straight_bar_dip', 4, [10, 15], 90),
        P('bw_pushup', 4, [20, 35], 75, 'Al 60 % de tu máximo.'),
        P('archer_pushup', 3, [6, 10], 45, 'Reps por lado.'),
        P('db_overhead_ext', 3, [10, 12], 60),
        P('db_kickback', 3, [12, 15], 45, 'Reps por brazo.'),
        P('hollow', 3, [20, 40], 45, 'Segundos.'),
        P('ab_wheel', 3, [8, 12], 45),
        P('plank', 2, [40, 60], 45, 'Segundos.')
      ] },
      { id: 'cali4c', name: 'Completo (calistenia)', focus: 'Plan de 1 día: tirón, empuje, brazos y abdomen', items: [
        P('muscle_up', 4, [1, 3], 120, 'Para en cuanto la técnica se rompa.'),
        P('neg_muscleup', 2, [2, 3], 90),
        P('chinup', 2, [6, 10], 90, 'Con lastre.'),
        P('straight_bar_dip', 3, [10, 15], 90),
        P('bw_pushup', 3, [20, 35], 75, 'Al 60 % de tu máximo.'),
        P('db_curl', 3, [8, 12], 45),
        P('db_overhead_ext', 3, [10, 12], 45),
        P('hanging_raise', 2, [8, 12], 45)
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
