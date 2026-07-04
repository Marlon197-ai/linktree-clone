"use client"

import Link from "next/link"
import { useActionState } from "react"

import { signUp } from "@/lib/auth/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthCard } from "@/components/auth/auth-card"
import { AuthError } from "@/components/auth/auth-error"

export function SignUpForm({ defaultUsername }: { defaultUsername?: string }) {
  const [state, formAction, pending] = useActionState(signUp, undefined)

  return (
    <AuthCard
      title="Account erstellen"
      subtitle="Sichere dir deinen Namen und deine Link-in-Bio-Seite."
    >
      <form action={formAction} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="username">Username</Label>
          <div className="flex items-center rounded-lg border border-input bg-transparent transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
            <span className="pl-2.5 text-sm text-muted-foreground select-none">
              linkbio.app/
            </span>
            <Input
              id="username"
              name="username"
              autoComplete="username"
              placeholder="deinname"
              defaultValue={defaultUsername}
              required
              className="border-0 bg-transparent pl-0 focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            3–30 Zeichen: Kleinbuchstaben, Zahlen, Unterstrich.
          </p>
        </div>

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
            autoComplete="new-password"
            placeholder="Mindestens 6 Zeichen"
            minLength={6}
            required
          />
        </div>

        <AuthError message={state?.error} />

        <Button type="submit" size="lg" className="mt-1 h-11 w-full" disabled={pending}>
          {pending ? "Wird erstellt…" : "Account erstellen"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Schon dabei?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
        >
          Anmelden
        </Link>
      </p>
    </AuthCard>
  )
}
