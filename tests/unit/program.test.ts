import { describe, it, expect } from 'vitest'
import { MACROCYCLE, TOTAL_WEEKS, MAX_SESSION_MIN, calendarPosition, estimateMinutes, mesoSchedule, resolveTarget, weeklyVolume } from '../../src/domain/program'
import { EXERCISES, getExercise } from '../../src/domain/exercises'
import { calcularE1RM } from '../../src/domain/e1rm'
import { suggestNext } from '../../src/domain/progression'

describe('macrociclo', () => {
  it('dura 26 semanas (6 meses) y empieza con 3 días', () => {
    expect(TOTAL_WEEKS).toBe(26)
    expect(MACROCYCLE).toHaveLength(6)
    expect(MACROCYCLE[0].days).toHaveLength(3)
    expect(MACROCYCLE.slice(1).every(m => m.days.length === 4)).toBe(true)
  })
  it('cada sesión dura ~1 h 15 (67-76 min) en semanas normales', () => {
    for (const m of MACROCYCLE) m.weeks.forEach((w, i) => { if (w.deload) return; m.days.forEach(d => {
      const min = estimateMinutes(d.items.map(p => resolveTarget(m, i, p)))
      expect(min, `${m.short} S${i + 1} ${d.name}`).toBeGreaterThanOrEqual(67)
    }) })
  })
  it('ninguna sesión supera los 76 minutos en ninguna semana', () => {
    for (const m of MACROCYCLE) m.weeks.forEach((_, w) => m.days.forEach(d => {
      const min = estimateMinutes(d.items.map(p => resolveTarget(m, w, p)))
      expect(min, `${m.short} S${w + 1} ${d.name}`).toBeLessThanOrEqual(MAX_SESSION_MIN)
    }))
  })
  it('todos los ejercicios existen en la biblioteca', () => {
    const ids = new Set(EXERCISES.map(e => e.id))
    for (const m of MACROCYCLE) for (const d of m.days) for (const p of d.items) expect(ids.has(p.ex), p.ex).toBe(true)
  })
  it('respeta la prioridad pecho > pierna > hombro > espalda y no hay gemelos', () => {
    for (const m of MACROCYCLE.slice(1)) {
      const v = weeklyVolume(m, 1)
      const legs = v.cuadriceps + v.isquios + v.gluteos
      expect(v.pecho, `${m.short} pecho`).toBeGreaterThanOrEqual(15)
      expect(v.pecho, `${m.short} pecho >= hombro`).toBeGreaterThanOrEqual(v.hombros)
      expect(v.hombros, `${m.short} hombro >= 12`).toBeGreaterThanOrEqual(12)
      expect(v.espalda, `${m.short} espalda >= 10`).toBeGreaterThanOrEqual(10)
      expect(legs, `${m.short} pierna`).toBeGreaterThanOrEqual(25)
      for (const k of ['cuadriceps', 'isquios', 'gluteos'] as const) expect(v[k], `${m.short} ${k}`).toBeGreaterThanOrEqual(8)
      expect(v.gemelos).toBe(0)
    }
  })
  it('los ejercicios de cada día van agrupados por músculo (no se repite un músculo después de cambiar)', () => {
    for (const m of MACROCYCLE) for (const d of m.days) {
      const seq = d.items.map(p => getExercise(p.ex).primary)
      const seen = new Set<string>()
      seq.forEach((mu, i) => { if (i > 0 && seq[i - 1] !== mu) { expect(seen.has(mu), `${m.short} ${d.name}: ${seq.join(' → ')}`).toBe(false) } seen.add(mu) })
    }
  })
  it('la descarga reduce series y porcentaje', () => {
    const m3 = MACROCYCLE[2]
    const p = m3.days[0].items[0]
    const t = resolveTarget(m3, 4, p)
    expect(t.deload).toBe(true)
    expect(t.sets).toBeLessThan(p.sets)
    expect(t.pct).toBe(p.pct! - 15)
    expect(resolveTarget(m3, 3, p).pct).toBe(p.pct! + 7.5)
  })
})

describe('calendario', () => {
  it('calcula el mesociclo según la fecha', () => {
    const sched = mesoSchedule('2026-11-16')
    expect(sched[1].start.getDate()).toBe(14) // 4 semanas después: 14 dic
    const pos = calendarPosition('2026-11-16', new Date(2026, 11, 20))
    expect(pos.status).toBe('during')
    expect(pos.mesoIndex).toBe(1)
    expect(pos.weekIndex).toBe(0)
    expect(calendarPosition('2026-11-16', new Date(2026, 10, 10)).status).toBe('before')
  })
})

describe('cálculos', () => {
  it('e1RM', () => {
    expect(calcularE1RM(100, 1, 0)).toBe(100)
    expect(calcularE1RM(100, 5, 0)).toBeCloseTo(112.5, 0)
    expect(calcularE1RM(100, 15, 0)).toBe(0)
  })
  it('doble progresión', () => {
    const mk = (reps: number[]) => ({ entries: reps.map(r => ({ kg: 80, reps: r, rir: 2, done: true })) } as any)
    expect(suggestNext(mk([10, 10, 10]), { reps: [8, 10], rir: 2 }, 'bench').kg).toBe(82.5)
    expect(suggestNext(mk([10, 9, 8]), { reps: [8, 10], rir: 2 }, 'bench').kg).toBe(80)
    expect(suggestNext(mk([6, 6, 7]), { reps: [8, 10], rir: 2 }, 'bench').kg).toBe(77.5)
    expect(suggestNext(null, { reps: [8, 10], rir: 2 }, 'bench').kg).toBeNull()
  })
})

import { buildRestWav } from '../../src/app/restAlert'
describe('audio del descanso', () => {
  it('dura el descanso + los pitidos', () => {
    const b = buildRestWav(90, true)
    expect(b.size).toBe(44 + Math.round(91.1 * 8000))
    expect(buildRestWav(90, false).size).toBe(44 + Math.round(90.2 * 8000))
  })
})

import { dayTimes, plannedFor, MORNING_WINDOW } from '../../src/domain/schedule'
import { WARMUPS, warmupFor } from '../../src/domain/warmups'
describe('horario', () => {
  const start = '2026-11-23' // lunes
  it('M1: lunes tarde, miércoles y viernes', () => {
    const names = [23, 24, 25, 26, 27, 28, 29].map(d => plannedFor(new Date(2026, 10, d), start)?.name ?? '-')
    expect(names).toEqual(['Torso A', '-', 'Pierna', '-', 'Torso B', '-', '-'])
    expect(plannedFor(new Date(2026, 10, 23), start)?.afternoon).toBe(true)
  })
  it('M2: lunes tarde, martes, jueves y viernes', () => {
    const names = [21, 22, 23, 24, 25, 26, 27].map(d => plannedFor(new Date(2026, 11, d), start)?.name ?? '-')
    expect(names).toEqual(['Torso A', 'Pierna A', '-', 'Torso B', 'Pierna B', '-', '-'])
  })
  it('mañana de entreno: 6:00 → gym 6:30-7:45 → casa 7:55 → salir 8:20 → cama 22:00', () => {
    const t = dayTimes(new Date(2026, 11, 22), start) // martes M2, miércoles descanso
    expect([t.wake, t.gym!.start, t.gym!.end, t.home, t.leave].map(m => `${Math.floor(m! / 60)}:${String(m! % 60).padStart(2, '0')}`)).toEqual(['6:00', '6:30', '7:45', '7:55', '8:20'])
    const mon = dayTimes(new Date(2026, 11, 21), start) // lunes → martes se entrena por la mañana
    expect(mon.bed).toBe(22 * 60)
  })
  it('las sesiones de mañana caben en la franja', () => {
    for (let d = 0; d < 7 * 26; d++) {
      const date = new Date(2026, 10, 23 + d), p = plannedFor(date, start)
      if (p && !p.afternoon) expect(p.minutes, `${date.toDateString()} ${p.name}`).toBeLessThanOrEqual(MORNING_WINDOW + 1)
    }
  })
  it('cada día tiene su calentamiento', () => {
    expect(warmupFor('Torso A')).toBe(WARMUPS.torsoA)
    expect(warmupFor('Torso B')).toBe(WARMUPS.torsoB)
    expect(warmupFor('Pierna')).toBe(WARMUPS.piernaA)
    expect(warmupFor('Pierna B')).toBe(WARMUPS.piernaB)
  })
})

import { VARIANTS, swapOptions } from '../../src/domain/exercises'
describe('variantes', () => {
  it('todos los ejercicios del plan tienen al menos 2 variantes que existen y trabajan el mismo músculo', () => {
    const ids = new Set(EXERCISES.map(e => e.id))
    for (const m of MACROCYCLE) for (const d of m.days) for (const p of d.items) {
      const v = VARIANTS[p.ex] ?? []
      expect(v.length, p.ex).toBeGreaterThanOrEqual(2)
      for (const x of v) { expect(ids.has(x), x).toBe(true); expect(getExercise(x).primary, `${p.ex}→${x}`).toBe(getExercise(p.ex).primary) }
    }
  })
  it('las opciones de cambio no incluyen el ejercicio actual e incluyen el original', () => {
    const o = swapOptions('bench', 'smith_bench')
    expect(o.variants.map(e => e.id)).toEqual(['bench', 'db_bench', 'machine_chest'])
    expect(o.others.some(e => e.id === 'smith_bench')).toBe(false)
  })
})

import { CALI_PHASES, phaseDone, pushupReps } from '../../src/domain/calisthenics'
import { findMeso } from '../../src/domain/plans'
describe('calistenia', () => {
  it('4 fases con plan de 2 días + plan de 1 día, sin pierna, con brazos con mancuernas y abdomen, ~60 min', () => {
    const ids = new Set(EXERCISES.map(e => e.id))
    expect(CALI_PHASES).toHaveLength(4)
    for (const p of CALI_PHASES) {
      expect(p.days).toHaveLength(3)
      expect(findMeso(p.id)).toBe(p)
      for (const d of p.days) {
        for (const it of d.items) expect(ids.has(it.ex), it.ex).toBe(true)
        for (const it of d.items) expect(['cuadriceps', 'isquios', 'gluteos', 'gemelos'].includes(getExercise(it.ex).primary), `${d.name}: ${it.ex}`).toBe(false)
        expect(d.items.some(it => getExercise(it.ex).primary === 'core'), `${p.short} ${d.name}: abdomen`).toBe(true)
        expect(d.items.some(it => ['biceps', 'triceps'].includes(getExercise(it.ex).primary) && !getExercise(it.ex).bodyweight), `${p.short} ${d.name}: mancuernas`).toBe(true)
        const min = estimateMinutes(d.items.map(x => resolveTarget(p, 0, x)))
        expect(min, `${p.short} ${d.name}`).toBeGreaterThanOrEqual(57)
        expect(min, `${p.short} ${d.name}`).toBeLessThanOrEqual(63)
      }
    }
  })
  it('no toca la rutina principal', () => {
    for (const m of MACROCYCLE) for (const d of m.days) for (const it of d.items) expect(getExercise(it.ex).bodyweight ?? false, it.ex).toBe(false)
  })
  it('objetivos de fase y flexiones al 60 %', () => {
    expect(phaseDone(CALI_PHASES[0], { pullups: 10, dips: 15, pushups: 30 })).toBe(true)
    expect(phaseDone(CALI_PHASES[0], { pullups: 9, dips: 20, pushups: 30 })).toBe(false)
    expect(phaseDone(CALI_PHASES[1], { pullups: 12, dips: 20, pushups: 30 })).toBe(false)
    expect(pushupReps(30)).toBe(18)
    expect(pushupReps(undefined)).toBeNull()
  })
})

import { adaptSession, exKind, previewSwap } from '../../src/domain/prescription'
import type { WorkoutSession } from '../../src/domain/types'
describe('prescripción según ejercicio y orden', () => {
  const mk = (mesoIdx: number, dayIdx: number): WorkoutSession => {
    const m = MACROCYCLE[mesoIdx], d = m.days[dayIdx]
    return { id: 't', status: 'active', startedAt: 0, pausedMs: 0, mesoId: m.id, weekIndex: 1, dayId: d.id, title: '', deload: false, restEndsAt: null,
      exercises: d.items.map((p, i) => { const t = resolveTarget(m, 1, p); return { key: `${d.id}:${i}`, exerciseId: p.ex, sets: t.sets, reps: t.reps, rir: t.rir, pct: t.pct, rest: t.rest, suggestedKg: null,
        entries: Array.from({ length: t.sets }, () => ({ kg: null, reps: null, rir: null, done: false })) } }) }
  }
  it('si no cambias nada, se respeta la rutina tal cual', () => {
    for (const [m, d] of [[1, 0], [1, 1], [2, 0], [3, 2], [5, 3]]) { const s = mk(m, d); expect(adaptSession(s, true)).toBe(s) }
  })
  it('cambiar elevaciones laterales por press de hombro → rango y descanso de multiarticular', () => {
    const s = mk(1, 0) // M2 Torso A
    const i = s.exercises.findIndex(e => e.exerciseId === 'lat_raise')
    const a = adaptSession({ ...s, exercises: s.exercises.map((e, k) => k === i ? { ...e, exerciseId: 'db_shoulder' } : e) }, true)
    expect(a.exercises[i].reps).toEqual([8, 10]); expect(a.exercises[i].rest).toBe(120); expect(a.exercises[i].adapted).toBeTruthy()
    expect(previewSwap(s, i, 'smith_ohp').reps).toEqual([6, 8])
  })
  it('empezar por el press inclinado convierte la banca en secundaria', () => {
    const s = mk(1, 0)
    const inc = s.exercises.findIndex(e => e.exerciseId === 'incline_db')
    const started = { ...s, exercises: s.exercises.map((e, k) => k === inc ? { ...e, entries: e.entries.map((x, j) => j === 0 ? { ...x, kg: 30, reps: 10, rir: 2, done: true, doneAt: 1000 } : x) } : e) }
    const a = adaptSession(started, true)
    expect(a.exercises[0].exerciseId).toBe('bench')
    expect(a.exercises[0].reps).toEqual([8, 10]); expect(a.exercises[0].rest).toBe(150)
    expect(a.exercises[inc].reps).toEqual(s.exercises[inc].reps) // el ya empezado no se toca
  })
  it('la calistenia no se adapta y los tipos se clasifican bien', () => {
    const s = mk(1, 0); expect(adaptSession({ ...s, exercises: [...s.exercises].reverse() }, false).exercises[0].reps).toEqual(s.exercises[s.exercises.length - 1].reps)
    expect(exKind(getExercise('bench'))).toBe('heavy'); expect(exKind(getExercise('db_shoulder'))).toBe('compound'); expect(exKind(getExercise('lat_raise'))).toBe('isolation')
  })
  it('si cambia el rango, el peso se calcula con el 1RM estimado', () => {
    const last = { reps: [8, 10], entries: [{ kg: 80, reps: 10, rir: 2, done: true }] } as any
    expect(suggestNext(last, { reps: [6, 8], rir: 2 }, 'bench').kg).toBe(85)
    expect(suggestNext(last, { reps: [8, 10], rir: 2 }, 'bench').kg).toBe(82.5)
  })
})
