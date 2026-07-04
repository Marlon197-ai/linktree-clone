"use client"

import { useActionState, useEffect, useState } from "react"

import { updateProfile } from "@/lib/profile/actions"
import { MAX_BIO_LENGTH, MAX_DISPLAY_NAME_LENGTH } from "@/lib/validation"
import type { EditableProfile } from "@/lib/profile/types"
import { usePreview } from "@/components/editor/preview-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AvatarPreview } from "@/components/profile/avatar-preview"

export function ProfileForm({ profile }: { profile: EditableProfile }) {
  const [state, formAction, pending] = useActionState(updateProfile, undefined)
  const { setProfile } = usePreview()

  const [displayName, setDisplayName] = useState(profile.display_name ?? "")
  const [bio, setBio] = useState(profile.bio ?? "")
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "")

  // Live-Werte an die Preview publizieren (getrimmt, wie sie auf der Card landen).
  useEffect(() => {
    setProfile({
      displayName: displayName.trim(),
      bio: bio.trim(),
      avatarUrl: avatarUrl.trim(),
    })
  }, [displayName, bio, avatarUrl, setProfile])

  const previewName = displayName.trim() || profile.username

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card/60 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_16px_40px_-24px_rgba(0,0,0,0.6)]"
    >
      <div className="flex items-center gap-4">
        <AvatarPreview url={avatarUrl.trim()} name={previewName} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Label htmlFor="avatar_url">Avatar-URL</Label>
          <Input
            id="avatar_url"
            name="avatar_url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://…/avatar.png"
            inputMode="url"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="display_name">Anzeigename</Label>
        <Input
          id="display_name"
          name="display_name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Wie du genannt werden möchtest"
          maxLength={MAX_DISPLAY_NAME_LENGTH}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="bio">Bio</Label>
          <span className="text-xs text-muted-foreground">
            {bio.length}/{MAX_BIO_LENGTH}
          </span>
        </div>
        <Textarea
          id="bio"
          name="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Ein bis zwei Sätze über dich"
          maxLength={MAX_BIO_LENGTH}
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <div aria-live="polite" className="text-sm">
          {state && "error" in state && (
            <span className="text-destructive">{state.error}</span>
          )}
          {state && "success" in state && (
            <span className="text-muted-foreground">Gespeichert ✓</span>
          )}
        </div>
        <Button type="submit" size="lg" className="h-10 px-4" disabled={pending}>
          {pending ? "Speichert…" : "Profil speichern"}
        </Button>
      </div>
    </form>
  )
}
