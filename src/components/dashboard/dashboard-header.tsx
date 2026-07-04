import Link from "next/link"
import { ExternalLink, LogOut } from "lucide-react"

import { signOut } from "@/lib/auth/actions"
import { Button } from "@/components/ui/button"

/**
 * Kopfzeile des Dashboards: Wordmark, Link zur eigenen öffentlichen Seite
 * und Sign-Out. Server-Component — der Sign-Out läuft über die Server Action.
 */
export function DashboardHeader({ username }: { username: string | null }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link
          href="/dashboard"
          className="text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80"
        >
          linkbio
        </Link>

        <div className="flex items-center gap-2">
          {username && (
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
            >
              <Link href={`/${username}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                Deine Seite ansehen
              </Link>
            </Button>
          )}

          <form action={signOut}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut />
              Abmelden
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}
