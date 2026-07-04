"use client"

import { useEffect, useState } from "react"
import { User } from "lucide-react"

/** Initialen aus einem Namen ableiten (max. 2 Zeichen). */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ""
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
}

/**
 * Großer runder Avatar für die Profil-Card (Preview + Public Page). Zeigt das
 * Bild der URL; bei fehlender/kaputter URL einen Fallback-Kreis (Initialen bzw.
 * Icon) — nie ein gebrochenes Bild.
 */
export function CardAvatar({ url, name }: { url: string; name: string }) {
  const [broken, setBroken] = useState(false)

  useEffect(() => {
    setBroken(false)
  }, [url])

  const showImage = url.length > 0 && !broken
  const label = initials(name)

  return (
    <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-gradient-to-b from-muted to-muted/40 text-xl font-semibold text-muted-foreground shadow-[0_12px_30px_-12px_rgba(0,0,0,0.6)]">
      {showImage ? (
        // Externe, nutzergesetzte URL → bewusst <img> statt next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt=""
          className="size-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : label ? (
        <span aria-hidden>{label}</span>
      ) : (
        <User className="size-8" aria-hidden />
      )}
    </div>
  )
}
