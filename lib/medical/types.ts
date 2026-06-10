// Domínio do Consultório Virtual: tipos compartilhados entre cliente e servidor.

export type Specialty =
  | "Clínica Médica"
  | "Cardiologia"
  | "Pneumologia"
  | "Gastroenterologia"
  | "Neurologia"
  | "Pediatria"
  | "Ginecologia e Obstetrícia"
  | "Ortopedia"
  | "Psiquiatria"
  | "Infectologia"

export type Difficulty = "facil" | "medio" | "dificil"

export type SimulationMode = "consulta" | "emergencia" | "osce" | "evolucao"

export type ConsultStage =
  | "anamnese"
  | "exame_fisico"
  | "exames"
  | "diagnostico"
  | "concluido"

// Um caso clínico que o estudante vai atender. O paciente é interpretado pela IA
// a partir desta ficha (que o estudante NÃO vê por completo).
export interface ClinicalCase {
  id: string
  title: string // ex.: "Homem, 58 anos, dor torácica"
  specialty: Specialty
  difficulty: Difficulty
  // Ficha do paciente (contexto secreto para a IA interpretar o paciente)
  patient: {
    name: string
    age: number
    sex: "M" | "F"
    occupation: string
    presentingComplaint: string // queixa principal em poucas palavras
  }
  // Roteiro clínico oculto — base de verdade para paciente, exames e avaliação.
  hidden: {
    history: string // HMA, antecedentes, hábitos, contexto psicossocial
    physicalExam: string // achados esperados por aparelho/manobra
    complementaryExams: string // resultados de exames (lab, imagem, ECG...)
    correctDiagnosis: string
    differentials: string[]
    idealConduct: string // conduta/tratamento esperado
    redFlags: string[] // sinais de alarme que o aluno deve identificar
  }
}

export interface ChatMessage {
  id: string
  role: "student" | "patient" | "system"
  content: string
  createdAt: number
}

// Avaliação estilo Revalida (0-10) devolvida pela IA ao final.
export interface Evaluation {
  overall: number // 0-10
  diagnosisCorrect: boolean
  breakdown: {
    anamnese: number
    exameFisico: number
    raciocinioClinico: number
    conduta: number
    relacaoMedicoPaciente: number
  }
  strengths: string[]
  improvements: string[]
  feedback: string // parecer geral do professor virtual
  missedRedFlags: string[]
}

export const SPECIALTIES: Specialty[] = [
  "Clínica Médica",
  "Cardiologia",
  "Pneumologia",
  "Gastroenterologia",
  "Neurologia",
  "Pediatria",
  "Ginecologia e Obstetrícia",
  "Ortopedia",
  "Psiquiatria",
  "Infectologia",
]

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  facil: "Fácil",
  medio: "Médio",
  dificil: "Difícil",
}

export const STAGE_LABEL: Record<ConsultStage, string> = {
  anamnese: "Anamnese",
  exame_fisico: "Exame Físico",
  exames: "Exames Complementares",
  diagnostico: "Hipótese e Conduta",
  concluido: "Concluído",
}

export const MODE_LABEL: Record<SimulationMode, string> = {
  consulta: "Consulta Ambulatorial",
  emergencia: "Pronto-Socorro",
  osce: "Estação OSCE",
  evolucao: "Evolução Clínica",
}
