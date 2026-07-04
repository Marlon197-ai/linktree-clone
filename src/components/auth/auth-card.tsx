import type { ReactNode } from "react"

/**
 * Gerahmte Karte für die Auth-Formulare. Dark-Mode-nativ, rounded-2xl,
 * mehrschichtiger Schatten + dezenter Verlauf (Design-System).
 */
export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="w-full max-w-sm">
      <div className="relative rounded-2xl border border-border bg-gradient-to-b from-card to-card/60 p-7 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_20px_50px_-20px_rgba(0,0,0,0.6)]">
        <div className="mb-6 flex flex-col gap-1.5">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  )
}
