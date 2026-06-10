"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  SPECIALTIES,
  DIFFICULTY_LABEL,
  MODE_LABEL,
  type ClinicalCase,
  type Difficulty,
  type SimulationMode,
  type Specialty,
} from "@/lib/medical/types"
import { SEED_CASES } from "@/lib/medical/seed-cases"
import { setActiveSimulation } from "@/lib/medical/session"
import {
  Stethoscope,
  Siren,
  ClipboardList,
  Activity,
  Sparkles,
  Play,
  Loader2,
} from "lucide-react"

const MODES: { id: SimulationMode; label: string; description: string; icon: typeof Stethoscope }[] = [
  { id: "consulta", label: "Consulta", description: "Atendimento ambulatorial completo", icon: Stethoscope },
  { id: "emergencia", label: "Emergência", description: "Pronto-socorro, decisões rápidas", icon: Siren },
  { id: "osce", label: "OSCE", description: "Estação avaliativa cronometrada", icon: ClipboardList },
  { id: "evolucao", label: "Evolução", description: "Paciente internado em evolução", icon: Activity },
]

const DIFFICULTIES: Difficulty[] = ["facil", "medio", "dificil"]

export function CaseLauncher() {
  const router = useRouter()
  const [mode, setMode] = useState<SimulationMode>("consulta")
  const [specialty, setSpecialty] = useState<Specialty | "todas">("todas")
  const [difficulty, setDifficulty] = useState<Difficulty | "todas">("todas")
  const [generating, setGenerating] = useState(false)

  const filteredCases = useMemo(() => {
    return SEED_CASES.filter(
      (c) =>
        (specialty === "todas" || c.specialty === specialty) &&
        (difficulty === "todas" || c.difficulty === difficulty),
    )
  }, [specialty, difficulty])

  function startCase(caseData: ClinicalCase) {
    setActiveSimulation({ caseData, mode })
    router.push("/consulta")
  }

  async function generateCase() {
    setGenerating(true)
    try {
      const res = await fetch("/api/generate-case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          specialty: specialty === "todas" ? "Clínica Médica" : specialty,
          difficulty: difficulty === "todas" ? "medio" : difficulty,
          mode,
        }),
      })
      if (!res.ok) throw new Error("Falha ao gerar caso")
      const caseData: ClinicalCase = await res.json()
      toast.success("Novo caso gerado por IA!", { description: caseData.title })
      startCase(caseData)
    } catch {
      toast.error("Não foi possível gerar o caso. Tente novamente.")
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Seleção de modo */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Modo de treinamento
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {MODES.map((m) => {
            const Icon = m.icon
            const active = mode === m.id
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border bg-card hover:border-primary/40"
                }`}
                aria-pressed={active}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-foreground">{m.label}</span>
                <span className="text-xs text-muted-foreground text-pretty">{m.description}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Filtros */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1.5 block text-sm font-medium text-foreground">Especialidade</label>
          <Select value={specialty} onValueChange={(v) => setSpecialty(v as Specialty | "todas")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as especialidades</SelectItem>
              {SPECIALTIES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1">
          <label className="mb-1.5 block text-sm font-medium text-foreground">Dificuldade</label>
          <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty | "todas")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas</SelectItem>
              {DIFFICULTIES.map((d) => (
                <SelectItem key={d} value={d}>
                  {DIFFICULTY_LABEL[d]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={generateCase} disabled={generating} className="sm:w-auto">
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          Gerar caso com IA
        </Button>
      </section>

      {/* Lista de casos */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Casos disponíveis
          </h2>
          <Badge variant="secondary">{MODE_LABEL[mode]}</Badge>
        </div>
        {filteredCases.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="text-sm text-muted-foreground text-pretty">
                Nenhum caso pré-pronto com esses filtros. Gere um novo caso com IA acima.
              </p>
              <Button onClick={generateCase} disabled={generating} variant="outline">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Gerar caso com IA
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCases.map((c) => (
              <Card key={c.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline">{c.specialty}</Badge>
                    <Badge
                      variant={
                        c.difficulty === "dificil"
                          ? "destructive"
                          : c.difficulty === "facil"
                            ? "secondary"
                            : "default"
                      }
                    >
                      {DIFFICULTY_LABEL[c.difficulty]}
                    </Badge>
                  </div>
                  <CardTitle className="text-base text-pretty">{c.title}</CardTitle>
                </CardHeader>
                <CardContent className="mt-auto flex flex-col gap-3">
                  <p className="text-sm text-muted-foreground text-pretty">
                    {'"'}
                    {c.patient.presentingComplaint}
                    {'"'}
                  </p>
                  <Button onClick={() => startCase(c)} className="w-full">
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Iniciar atendimento
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
