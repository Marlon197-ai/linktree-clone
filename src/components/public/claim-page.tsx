import Link from "next/link"

import { Button } from "@/components/ui/button"

/**
 * Claim-Seite für einen freien (existiert nicht, nicht reserviert) Username:
 * netter Wachstums-Hook statt nackter 404 (guidelines 006). CTA führt in den
 * Sign-Up mit vorbelegtem Username.
 */
export function ClaimPage({ username }: { username: string }) {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklch,var(--primary),transparent_88%),transparent_70%)]"
      />

      <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
        Dieser Name ist noch frei
      </span>

      <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        <span className="text-muted-foreground">linkbio.app/</span>
        {username}
      </h1>
      <p className="mt-4 max-w-md text-lg text-muted-foreground">
        Sichere dir diesen Namen und bau deine Link-in-Bio-Seite in unter einer Minute.
      </p>

      <div className="mt-8 flex items-center gap-3">
        <Button asChild size="lg" className="h-11 px-5">
          <Link href={{ pathname: "/sign-up", query: { username } }}>
            „{username}“ sichern
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="h-11 px-5">
          <Link href="/sign-in">Anmelden</Link>
        </Button>
      </div>
    </main>
  )
}
