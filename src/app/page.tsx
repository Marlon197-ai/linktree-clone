import Link from "next/link"

import { createClient } from "@/lib/supabase/server"
import { signOut } from "@/lib/auth/actions"
import { Button } from "@/components/ui/button"

export default async function Home() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklch,var(--primary),transparent_88%),transparent_70%)]"
      />

      <h1 className="max-w-2xl bg-gradient-to-b from-foreground to-foreground/70 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-5xl">
        Alle deine Links. Eine Seite.
      </h1>
      <p className="mt-4 max-w-md text-lg text-muted-foreground">
        Erstelle deine persönliche Link-in-Bio-Seite in unter einer Minute.
      </p>

      {user ? (
        <div className="mt-8 flex flex-col items-center gap-3">
          <p className="text-sm text-muted-foreground">
            Eingeloggt als{" "}
            <span className="font-medium text-foreground">{user.email}</span>
          </p>
          <div className="flex items-center gap-3">
            <Button asChild size="lg" className="h-11 px-5">
              <Link href="/dashboard">Zum Dashboard</Link>
            </Button>
            <form action={signOut}>
              <Button type="submit" variant="outline" size="lg" className="h-11 px-5">
                Abmelden
              </Button>
            </form>
          </div>
        </div>
      ) : (
        <div className="mt-8 flex items-center gap-3">
          <Button asChild size="lg" className="h-11 px-5">
            <Link href="/sign-up">Kostenlos starten</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-11 px-5">
            <Link href="/sign-in">Anmelden</Link>
          </Button>
        </div>
      )}
    </main>
  )
}
