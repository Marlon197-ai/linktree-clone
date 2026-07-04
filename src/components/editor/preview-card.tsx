"use client"

import { usePreview } from "@/components/editor/preview-context"
import { ProfileCard } from "@/components/profile/profile-card"

/** Live-Preview: speist die geteilte `ProfileCard` aus dem Editor-State. */
export function PreviewCard() {
  const { username, profile, accent, links } = usePreview()

  return (
    <ProfileCard
      data={{
        username,
        displayName: profile.displayName,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        accentColor: accent,
        links,
      }}
    />
  )
}
