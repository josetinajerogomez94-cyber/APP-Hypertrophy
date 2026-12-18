import { MACROCYCLE, type Mesocycle } from './program'
import { CALI_PHASES } from './calisthenics'

/** Busca un mesociclo (plan principal) o una fase de calistenia por su id. */
export function findMeso(id: string): Mesocycle | undefined {
  return MACROCYCLE.find(m => m.id === id) ?? CALI_PHASES.find(m => m.id === id)
}
export const isCaliSession = (mesoId: string) => CALI_PHASES.some(m => m.id === mesoId)
