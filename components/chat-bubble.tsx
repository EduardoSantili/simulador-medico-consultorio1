"use client"

import { cn } from "@/lib/utils"
import { Stethoscope, User, ClipboardList } from "lucide-react"

interface ChatBubbleProps {
  role: "student" | "patient" | "exam"
  children: React.ReactNode
}

export function ChatBubble({ role, children }: ChatBubbleProps) {
  const isStudent = role === "student"

  if (role === "exam") {
    return (
      <div className="flex justify-center">
        <div className="flex max-w-[90%] items-start gap-2 rounded-lg border border-accent bg-accent/40 px-4 py-3 text-sm text-accent-foreground">
          <ClipboardList className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="whitespace-pre-wrap leading-relaxed">{children}</div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("flex items-end gap-2", isStudent ? "flex-row-reverse" : "flex-row")}>
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isStudent ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
        )}
      >
        {isStudent ? (
          <Stethoscope className="h-4 w-4" aria-hidden="true" />
        ) : (
          <User className="h-4 w-4" aria-hidden="true" />
        )}
      </span>
      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
          isStudent
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-card border border-border text-card-foreground",
        )}
      >
        {children}
      </div>
    </div>
  )
}
