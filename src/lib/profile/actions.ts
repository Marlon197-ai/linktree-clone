"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import {
  isHexColor,
  validateBio,
  validateDisplayName,
  validateUrl,
} from "@/lib/validation"

/** Rückgabe der Profil-Action ans Formular (via useActionState). */
export type ProfileActionState = { error: string } | { success: true } | undefined

/** Aktualisiert Anzeigename, Bio und Avatar-URL der eigenen Profil-Zeile. */
export async function updateProfile(
  _prev: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const displayName = String(formData.get("display_name") ?? "").trim()
  const bio = String(formData.get("bio") ?? "").trim()
  const avatarUrl = String(formData.get("avatar_url") ?? "").trim()

  const nameError = validateDisplayName(displayName)
  if (nameError) return { error: nameError }
  const bioError = validateBio(bio)
  if (bioError) return { error: bioError }
  if (avatarUrl) {
    const urlError = validateUrl(avatarUrl)
    if (urlError) return { error: `Avatar-URL: ${urlError}` }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Nicht eingeloggt." }

  // Leere Felder als NULL speichern (Schema erlaubt nullable).
  // `updated_at` wird per DB-Trigger `set_updated_at` automatisch gesetzt.
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName || null,
      bio: bio || null,
      avatar_url: avatarUrl || null,
    })
    .eq("id", user.id)
  if (error) return { error: "Speichern fehlgeschlagen. Bitte versuch es erneut." }

  revalidatePath("/dashboard")
  return { success: true }
}

/**
 * Speichert die Accent-Color der eigenen Profil-Zeile. `isHexColor` ist hier die
 * eigentliche Sicherheitsgrenze (Client-Validierung ist nur UX); die DB hat
 * zusätzlich den CHECK-Constraint `accent_color ~* '^#[0-9a-f]{6}$'`.
 */
export async function updateAccent(
  _prev: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const color = String(formData.get("accent_color") ?? "")
    .trim()
    .toLowerCase()

  if (!isHexColor(color)) {
    return { error: "Bitte wähle eine gültige Farbe im Format #rrggbb." }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Nicht eingeloggt." }

  const { error } = await supabase
    .from("profiles")
    .update({ accent_color: color })
    .eq("id", user.id)
  if (error) return { error: "Speichern fehlgeschlagen. Bitte versuch es erneut." }

  revalidatePath("/dashboard")
  return { success: true }
}
