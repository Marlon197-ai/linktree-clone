import type { CSSProperties } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import {
  ACCENT_FALLBACK,
  isHexColor,
  isReservedUsername,
  isValidUsernameFormat,
} from "@/lib/validation"
import { ProfileCard } from "@/components/profile/profile-card"
import { ClaimPage } from "@/components/public/claim-page"

type PageParams = { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { username } = await params
  return { title: `@${username.toLowerCase()} · linkbio` }
}

/**
 * Öffentliche Profilseite `/<username>` (Server Component). Lädt Profil + Links
 * über die öffentlichen SELECT-Policies (guidelines 008) — kein Login nötig.
 * Reservierte/ungültige Slugs → 404; freier Name → Claim-Seite; sonst die
 * geteilte `ProfileCard` (dieselbe wie die Editor-Preview, Spec 08).
 */
export default async function PublicProfilePage({ params }: PageParams) {
  const { username: raw } = await params
  const username = raw.toLowerCase()

  // Reservierte oder formal ungültige Slugs sind keine Profile.
  if (!isValidUsernameFormat(username) || isReservedUsername(username)) {
    notFound()
  }

  const supabase = await createClient()
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url, accent_color")
    .eq("username", username)
    .maybeSingle()

  // Freier Name → Claim-Seite statt 404.
  if (!profile) {
    return <ClaimPage username={username} />
  }

  const { data: links } = await supabase
    .from("links")
    .select("id, title, url")
    .eq("user_id", profile.id)
    .order("position", { ascending: true })

  // Render-Guard (Defense-in-Depth zusätzlich zum DB-CHECK): nur valides Hex
  // wird zur CSS-Variable, sonst der sichere Fallback.
  const accent = isHexColor(profile.accent_color) ? profile.accent_color : ACCENT_FALLBACK

  return (
    <main
      style={{ "--accent": accent } as CSSProperties}
      className="relative flex min-h-svh flex-col items-center px-4 py-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(55%_40%_at_50%_0%,color-mix(in_oklch,var(--accent),transparent_88%),transparent_70%)]"
      />
      <ProfileCard
        data={{
          username: profile.username,
          displayName: profile.display_name,
          bio: profile.bio,
          avatarUrl: profile.avatar_url,
          accentColor: profile.accent_color,
          links: links ?? [],
        }}
      />
    </main>
  )
}
