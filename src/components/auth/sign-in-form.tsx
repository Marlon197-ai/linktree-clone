"use client"

import Link from "next/link"
import { useActionState } from "react"

import { signIn } from "@/lib/auth/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthCard } from "@/components/auth/auth-card"
import { AuthError } from "@/components/auth/auth-error"

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signIn, undefined)

  return (
    <AuthCard title="Willkommen zurück" subtitle="Melde dich an, um deine Seite zu verwalten.">
      <form action={formAction} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">E-Mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="du@beispiel.de"
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Passwort</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Dein Passwort"
            required
          />
        </div>

        <AuthError message={state?.error} />

        <Button type="submit" size="lg" className="mt-1 h-11 w-full" disabled={pending}>
          {pending ? "Wird angemeldet…" : "Anmelden"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Noch kein Account?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
        >
          Registrieren
        </Link>
      </p>
    </AuthCard>
  )
}
