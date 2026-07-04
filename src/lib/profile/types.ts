import type { Tables } from "@/lib/database.types"

/** Für die Profil-Bearbeitung relevanter Ausschnitt einer Profil-Zeile. */
export type EditableProfile = Pick<
  Tables<"profiles">,
  "display_name" | "bio" | "avatar_url" | "username"
>

/** Vollständiger Editor-Ausschnitt: Profil-Felder + Accent (für den Split-View). */
export type EditorProfile = Pick<
  Tables<"profiles">,
  "display_name" | "bio" | "avatar_url" | "username" | "accent_color"
>
