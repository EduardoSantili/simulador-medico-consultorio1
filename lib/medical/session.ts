import type { ClinicalCase, SimulationMode } from "./types"

// Estado efêmero da simulação ativa, mantido em sessionStorage para sobreviver
// à navegação entre a seleção e a tela de consulta. NÃO é persistência de dados
// do usuário — o resultado final é gravado no banco via server action.

const KEY = "cv-active-simulation"

export interface ActiveSimulation {
  caseData: ClinicalCase
  mode: SimulationMode
}

export function setActiveSimulation(sim: ActiveSimulation) {
  if (typeof window === "undefined") return
  sessionStorage.setItem(KEY, JSON.stringify(sim))
}

export function getActiveSimulation(): ActiveSimulation | null {
  if (typeof window === "undefined") return null
  const raw = sessionStorage.getItem(KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as ActiveSimulation
  } catch {
    return null
  }
}

export function clearActiveSimulation() {
  if (typeof window === "undefined") return
  sessionStorage.removeItem(KEY)
}
