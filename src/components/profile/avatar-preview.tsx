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
 * Runde Avatar-Vorschau. Zeigt das Bild der URL; bei fehlender oder kaputter
 * URL einen Fallback-Kreis (Initialen bzw. Icon) — nie ein gebrochenes Bild.
 */
export function AvatarPreview({ url, name }: { url: string; name: string }) {
  const [broken, setBroken] = useState(false)

  // Bei URL-Änderung den Fehlerzustand zurücksetzen (neue URL erneut versuchen).
  useEffect(() => {
    setBroken(false)
  }, [url])

  const showImage = url.length > 0 && !broken
  const label = initials(name)

  return (
    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-gradient-to-b from-muted to-muted/50 text-sm font-medium text-muted-foreground">
      {showImage ? (
        // Externe, nutzergesetzte URL → bewusst <img> statt next/image
        // (kein remotePatterns-Setup nötig).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt="Avatar-Vorschau"
          className="size-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : label ? (
        <span aria-hidden>{label}</span>
      ) : (
        <User className="size-6" aria-hidden />
      )}
    </div>
  )
}
