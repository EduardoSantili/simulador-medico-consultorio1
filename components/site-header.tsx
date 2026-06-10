"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Stethoscope, LayoutDashboard, LogOut, Home } from "lucide-react"

export function SiteHeader({ userName }: { userName?: string }) {
  const router = useRouter()

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/sign-in")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-foreground">Consultório Virtual</span>
            <span className="text-xs text-muted-foreground">Treinamento clínico com IA</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <Button asChild variant="ghost" size="sm">
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Início</span>
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Painel</span>
            </Link>
          </Button>
          {userName && (
            <span className="ml-2 hidden text-sm text-muted-foreground md:inline">
              {userName}
            </span>
          )}
          <Button variant="outline" size="sm" onClick={handleSignOut} className="ml-2">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </nav>
      </div>
    </header>
  )
}
