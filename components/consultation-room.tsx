"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ChatBubble } from "@/components/chat-bubble"
import { TutorPanel } from "@/components/tutor-panel"
import {
  STAGE_LABEL,
  MODE_LABEL,
  type ClinicalCase,
  type ConsultStage,
  type SimulationMode,
} from "@/lib/medical/types"
import { clearActiveSimulation } from "@/lib/medical/session"
import { setLastEvaluation } from "@/lib/medical/result-store"
import { saveCompletedCase } from "@/app/actions/cases"
import {
  Send,
  Loader2,
  ArrowRight,
  Stethoscope,
  ClipboardCheck,
  CheckCircle2,
} from "lucide-react"

const STAGE_ORDER: ConsultStage[] = ["anamnese", "exame_fisico", "exames", "diagnostico"]

const STAGE_HINT: Record<ConsultStage, string> = {
  anamnese: "Converse com o paciente. Faça perguntas para colher a história clínica.",
  exame_fisico: "Descreva as manobras/aparelhos que deseja examinar (ex.: 'ausculto o tórax').",
  exames: "Solicite exames complementares (ex.: 'peço um ECG e troponina').",
  diagnostico: "Registre sua hipótese diagnóstica e conduta para ser avaliado.",
  concluido: "",
}

function textOf(msg: { parts?: { type: string; text?: string }[] }) {
  return (
    msg.parts
      ?.filter((p) => p.type === "text")
      .map((p) => p.text ?? "")
      .join("") || ""
  )
}

export function ConsultationRoom({
  caseData,
  mode,
}: {
  caseData: ClinicalCase
  mode: SimulationMode
}) {
  const router = useRouter()
  const [stageIndex, setStageIndex] = useState(0)
  const stage = STAGE_ORDER[stageIndex]
  const [input, setInput] = useState("")
  const [diagnosis, setDiagnosis] = useState("")
  const [conduct, setConduct] = useState("")
  const [evaluating, setEvaluating] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const stageRef = useRef<ConsultStage>(stage)
  useEffect(() => {
    stageRef.current = stage
  }, [stage])

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/patient",
    }),
  })

  const busy = status === "streaming" || status === "submitted"

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  function send(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || busy) return
    sendMessage(
      { text: input },
      { body: { caseData, mode, stage: stageRef.current } },
    )
    setInput("")
  }

  function nextStage() {
    if (stageIndex < STAGE_ORDER.length - 1) {
      setStageIndex((i) => i + 1)
    }
  }

  async function finishAndEvaluate() {
    if (!diagnosis.trim()) {
      toast.error("Informe sua hipótese diagnóstica antes de finalizar.")
      return
    }
    setEvaluating(true)
    try {
      const transcript = messages.map((m) => ({
        role: m.role === "user" ? "student" : "patient",
        content: textOf(m),
      }))
      transcript.push({
        role: "student",
        content: `HIPÓTESE DIAGNÓSTICA: ${diagnosis}\nCONDUTA PROPOSTA: ${conduct || "(não informada)"}`,
      })

      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseData,
          transcript,
          studentDiagnosis: `${diagnosis}. Conduta: ${conduct}`,
        }),
      })
      if (!res.ok) throw new Error("Falha na avaliação")
      const evaluation = await res.json()

      // Persiste no banco
      await saveCompletedCase({
        title: caseData.title,
        specialty: caseData.specialty,
        difficulty: caseData.difficulty,
        mode,
        correctDiagnosis: caseData.hidden.correctDiagnosis,
        studentDiagnosis: diagnosis,
        evaluation,
        transcript,
      })

      // Guarda para a tela de resultado
      setLastEvaluation({ caseData, evaluation, studentDiagnosis: diagnosis })
      clearActiveSimulation()
      router.push("/resultado")
    } catch {
      toast.error("Não foi possível avaliar o atendimento. Tente novamente.")
      setEvaluating(false)
    }
  }

  return (
    <div className="flex h-[calc(100svh-4rem)] flex-col">
      {/* Cabeçalho do caso + stepper */}
      <div className="border-b border-border bg-card px-4 py-3">
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{MODE_LABEL[mode]}</Badge>
                <Badge variant="outline">{caseData.specialty}</Badge>
              </div>
              <h1 className="mt-1 truncate text-sm font-semibold text-foreground">
                {caseData.patient.name}, {caseData.patient.age} anos —{" "}
                <span className="text-muted-foreground">{caseData.patient.presentingComplaint}</span>
              </h1>
            </div>
            <TutorPanel caseData={caseData} />
          </div>

          {/* Stepper */}
          <ol className="flex items-center gap-1 text-xs">
            {STAGE_ORDER.map((s, i) => {
              const done = i < stageIndex
              const active = i === stageIndex
              return (
                <li key={s} className="flex flex-1 items-center gap-1">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : done
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : i + 1}
                  </span>
                  <span
                    className={`hidden truncate sm:inline ${
                      active ? "font-medium text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {STAGE_LABEL[s]}
                  </span>
                  {i < STAGE_ORDER.length - 1 && (
                    <span className="h-px flex-1 bg-border" aria-hidden="true" />
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      {/* Área de conversa */}
      <ScrollArea className="flex-1" viewportRef={scrollRef}>
        <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
          <div className="rounded-lg border border-dashed border-border bg-muted/40 p-4 text-center text-sm text-muted-foreground text-pretty">
            <Stethoscope className="mx-auto mb-2 h-5 w-5 text-primary" aria-hidden="true" />
            Você está atendendo <strong className="text-foreground">{caseData.patient.name}</strong>.{" "}
            {STAGE_HINT[stage]}
          </div>

          {messages.map((m) => (
            <ChatBubble
              key={m.id}
              role={
                m.role === "user"
                  ? "student"
                  : stage === "exame_fisico" || stage === "exames"
                    ? "exam"
                    : "patient"
              }
            >
              {textOf(m)}
            </ChatBubble>
          ))}

          {busy && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {stage === "exame_fisico" || stage === "exames" ? "Coletando achados..." : "O paciente está respondendo..."}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Barra de ação inferior */}
      <div className="border-t border-border bg-card px-4 py-3">
        <div className="mx-auto max-w-3xl">
          {stage !== "diagnostico" ? (
            <div className="flex flex-col gap-2">
              <form onSubmit={send} className="flex items-center gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={STAGE_HINT[stage]}
                  disabled={busy}
                />
                <Button type="submit" size="icon" disabled={busy || !input.trim()}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">Enviar</span>
                </Button>
              </form>
              <Button onClick={nextStage} variant="secondary" className="self-end">
                Avançar para {STAGE_LABEL[STAGE_ORDER[stageIndex + 1]]}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-foreground" htmlFor="dx">
                    Hipótese diagnóstica
                  </label>
                  <Input
                    id="dx"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="Ex.: Infarto agudo do miocárdio"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-foreground" htmlFor="conduct">
                    Conduta proposta
                  </label>
                  <Textarea
                    id="conduct"
                    value={conduct}
                    onChange={(e) => setConduct(e.target.value)}
                    placeholder="Ex.: AAS, analgesia, encaminhar à hemodinâmica..."
                    rows={2}
                  />
                </div>
              </div>
              <Button onClick={finishAndEvaluate} disabled={evaluating} className="self-end">
                {evaluating ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                )}
                Finalizar e avaliar
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
