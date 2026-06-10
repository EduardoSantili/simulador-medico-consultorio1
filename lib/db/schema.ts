import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
  jsonb,
} from "drizzle-orm/pg-core"

// --- Better Auth required tables -------------------------------------------
// Column names are camelCase to match Better Auth's defaults. Do not rename.

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

// --- App tables ------------------------------------------------------------
// Each completed simulation attempt. Dashboard, stats, and gamification are
// derived from these rows. Scoped per user via the `userId` column (no RLS on
// Neon, so every query MUST filter by userId).

export const clinicalCases = pgTable("clinical_cases", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  // Snapshot of the case the student practiced
  title: text("title").notNull(),
  specialty: text("specialty").notNull(),
  difficulty: text("difficulty").notNull().default("medio"),
  mode: text("mode").notNull().default("consulta"), // consulta | emergencia | osce | evolucao
  correctDiagnosis: text("correctDiagnosis").notNull(),
  // What the student did
  studentDiagnosis: text("studentDiagnosis"),
  diagnosisCorrect: boolean("diagnosisCorrect").notNull().default(false),
  // Revalida-style evaluation (0-10 overall + breakdown)
  score: integer("score").notNull().default(0),
  evaluation: jsonb("evaluation"), // { breakdown, strengths, improvements, feedback }
  transcript: jsonb("transcript"), // full message history of the encounter
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})
