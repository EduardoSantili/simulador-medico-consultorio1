"use server"

import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { clinicalCases } from "@/lib/db/schema"
import { and, desc, eq } from "drizzle-orm"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import type { Evaluation } from "@/lib/medical/types"

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error("Unauthorized")
  return session.user.id
}

export interface SaveCaseInput {
  title: string
  specialty: string
  difficulty: string
  mode: string
  correctDiagnosis: string
  studentDiagnosis: string
  evaluation: Evaluation
  transcript: { role: string; content: string }[]
}

export async function saveCompletedCase(input: SaveCaseInput) {
  const userId = await getUserId()
  await db.insert(clinicalCases).values({
    userId,
    title: input.title,
    specialty: input.specialty,
    difficulty: input.difficulty,
    mode: input.mode,
    correctDiagnosis: input.correctDiagnosis,
    studentDiagnosis: input.studentDiagnosis,
    diagnosisCorrect: input.evaluation.diagnosisCorrect,
    score: Math.round(input.evaluation.overall * 10), // armazena 0-100
    evaluation: input.evaluation,
    transcript: input.transcript,
    completed: true,
  })
  revalidatePath("/dashboard")
  revalidatePath("/")
}

export async function getMyCases() {
  const userId = await getUserId()
  return db
    .select()
    .from(clinicalCases)
    .where(eq(clinicalCases.userId, userId))
    .orderBy(desc(clinicalCases.createdAt))
}

export async function deleteCase(id: number) {
  const userId = await getUserId()
  await db
    .delete(clinicalCases)
    .where(and(eq(clinicalCases.id, id), eq(clinicalCases.userId, userId)))
  revalidatePath("/dashboard")
}

export interface DashboardStats {
  totalCases: number
  avgScore: number // 0-10
  accuracy: number // 0-100 (% diagnósticos corretos)
  streak: number
  bySpecialty: { specialty: string; count: number; avgScore: number }[]
  recent: {
    id: number
    title: string
    specialty: string
    score: number
    diagnosisCorrect: boolean
    createdAt: Date
  }[]
  badges: { id: string; label: string; description: string; earned: boolean }[]
  xp: number
  level: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(clinicalCases)
    .where(eq(clinicalCases.userId, userId))
    .orderBy(desc(clinicalCases.createdAt))

  const total = rows.length
  const avgScore =
    total > 0 ? rows.reduce((s, r) => s + r.score, 0) / total / 10 : 0
  const correct = rows.filter((r) => r.diagnosisCorrect).length
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0

  // Streak: casos consecutivos (do mais recente) com diagnóstico correto.
  let streak = 0
  for (const r of rows) {
    if (r.diagnosisCorrect) streak++
    else break
  }

  // Agrupa por especialidade.
  const specMap = new Map<string, { count: number; sum: number }>()
  for (const r of rows) {
    const cur = specMap.get(r.specialty) ?? { count: 0, sum: 0 }
    cur.count++
    cur.sum += r.score / 10
    specMap.set(r.specialty, cur)
  }
  const bySpecialty = Array.from(specMap.entries())
    .map(([specialty, v]) => ({
      specialty,
      count: v.count,
      avgScore: Math.round((v.sum / v.count) * 10) / 10,
    }))
    .sort((a, b) => b.count - a.count)

  const xp = rows.reduce((s, r) => s + r.score, 0) // cada caso vale sua nota em XP
  const level = Math.floor(xp / 300) + 1

  const badges = [
    {
      id: "first-case",
      label: "Primeiro Atendimento",
      description: "Conclua seu primeiro caso clínico",
      earned: total >= 1,
    },
    {
      id: "ten-cases",
      label: "Plantonista",
      description: "Conclua 10 casos",
      earned: total >= 10,
    },
    {
      id: "sharp-eye",
      label: "Olho Clínico",
      description: "Acerte 5 diagnósticos seguidos",
      earned: streak >= 5,
    },
    {
      id: "high-score",
      label: "Nota Máxima",
      description: "Tire nota 9 ou mais em um caso",
      earned: rows.some((r) => r.score >= 90),
    },
    {
      id: "specialist",
      label: "Especialista",
      description: "Atenda casos de 5 especialidades diferentes",
      earned: specMap.size >= 5,
    },
    {
      id: "emergency",
      label: "Herói do PS",
      description: "Conclua um caso no modo emergência",
      earned: rows.some((r) => r.mode === "emergencia"),
    },
  ]

  return {
    totalCases: total,
    avgScore: Math.round(avgScore * 10) / 10,
    accuracy,
    streak,
    bySpecialty,
    recent: rows.slice(0, 8).map((r) => ({
      id: r.id,
      title: r.title,
      specialty: r.specialty,
      score: r.score,
      diagnosisCorrect: r.diagnosisCorrect,
      createdAt: r.createdAt,
    })),
    badges,
    xp,
    level,
  }
}
