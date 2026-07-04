import type { CSSProperties } from "react"

import { ACCENT_FALLBACK, isHexColor } from "@/lib/validation"
import { accentTextColor } from "@/lib/color"
import { CardAvatar } from "@/components/profile/card-avatar"

/** Datensatz für die öffentliche Profil-Card (geteilt von Editor-Preview und Public Page). */
export type ProfileCardData = {
  username: string
  displayName: string | null
  bio: string | null
  avatarUrl: string | null
  accentColor: string
  links: { id: string; title: string; url: string }[]
}

/**
 * Öffentliche Profil-Card: zentrierte Ein-Spalten-Card (Avatar → Name → Bio →
 * gefüllte Accent-Buttons), wie in der Design-Analyse. Server-kompatibel
 * (präsentational) — der Avatar ist die einzige Client-Insel. Die per-User-Farbe
 * wird ausschließlich als `--accent`/`--accent-contrast`-CSS-Variable gebunden
 * (validierter Hex → Safe Sink), nie als roher Style-String. Spec 09 rendert
 * dieselbe Komponente mit denselben Daten.
 */
export function ProfileCard({ data }: { data: ProfileCardData }) {
  const accent = isHexColor(data.accentColor) ? data.accentColor : ACCENT_FALLBACK
  const name = data.displayName?.trim() || data.username
  const bio = data.bio?.trim()

  return (
    <div
      style={
        { "--accent": accent, "--accent-contrast": accentTextColor(accent) } as CSSProperties
      }
      className="mx-auto flex w-full max-w-[600px] flex-col items-center gap-6 px-6 py-12"
    >
      <CardAvatar url={data.avatarUrl?.trim() ?? ""} name={name} />

      <div className="flex flex-col items-center gap-1.5 text-center">
        <h2 className="text-xl font-bold tracking-tight text-foreground">{name}</h2>
        {bio && <p className="max-w-[42ch] text-sm leading-relaxed text-muted-foreground">{bio}</p>}
      </div>

      {data.links.length > 0 && (
        <nav className="flex w-full flex-col gap-3">
          {data.links.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="w-full rounded-2xl bg-[var(--accent)] px-5 py-4 text-center text-base font-medium text-[var(--accent-contrast)] shadow-[0_12px_30px_-14px_rgba(0,0,0,0.6)] transition-[transform,opacity] duration-150 ease-out hover:opacity-90 active:scale-[0.98]"
            >
              {link.title}
            </a>
          ))}
        </nav>
      )}
    </div>
  )
}
