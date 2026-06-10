"use client"

import { useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GraduationCap, Send, Loader2 } from "lucide-react"
import type { ClinicalCase } from "@/lib/medical/types"

function textOf(msg: { parts?: { type: string; text?: string }[] }) {
  return (
    msg.parts
      ?.filter((p) => p.type === "text")
      .map((p) => p.text ?? "")
      .join("") || ""
  )
}

export function TutorPanel({ caseData }: { caseData: ClinicalCase }) {
  const [input, setInput] = useState("")
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/tutor",
      prepareSendMessagesRequest: ({ messages }) => ({
        body: { messages, caseData },
      }),
    }),
  })

  const busy = status === "streaming" || status === "submitted"

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || busy) return
    sendMessage({ text: input })
    setInput("")
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          Professor Virtual
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-[80vh] max-w-lg flex-col gap-0 p-0">
        <DialogHeader className="border-b border-border px-4 py-3">
          <DialogTitle className="flex items-center gap-2 text-base">
            <GraduationCap className="h-5 w-5 text-primary" aria-hidden="true" />
            Professor Virtual
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 py-4">
          <div className="flex flex-col gap-3">
            {messages.length === 0 && (
              <p className="text-sm text-muted-foreground text-pretty">
                Tire dúvidas sobre a conduta, peça dicas de raciocínio clínico ou pergunte qual
                exame faria diferença. O preceptor orienta sem entregar o diagnóstico.
              </p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-lg px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "self-end bg-primary text-primary-foreground"
                    : "self-start bg-muted text-foreground"
                }`}
              >
                {textOf(m)}
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 self-start text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Pensando...
              </div>
            )}
          </div>
        </ScrollArea>

        <form onSubmit={submit} className="flex items-center gap-2 border-t border-border p-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte ao professor..."
            disabled={busy}
          />
          <Button type="submit" size="icon" disabled={busy || !input.trim()}>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Enviar</span>
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
