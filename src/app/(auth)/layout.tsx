import type { ReactNode } from "react"

/** Zentriertes Layout für die Auth-Seiten mit dezentem Verlaufs-Hintergrund. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Weicher Radial-Glow im Hintergrund (keine flache Fläche, Design-System) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklch,var(--primary),transparent_88%),transparent_70%)]"
      />
      {children}
    </div>
  )
}
