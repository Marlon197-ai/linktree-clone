"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import { validateLinkTitle, validateUrl } from "@/lib/validation"

/** Rückgabe der Link-Actions ans optimistische UI. */
export type LinkActionResult = { error: string } | undefined

/** Neuen Link am Ende der Liste anlegen (`position = max + 1`). */
export async function createLink(formData: FormData): Promise<LinkActionResult> {
  const title = String(formData.get("title") ?? "").trim()
  const url = String(formData.get("url") ?? "").trim()

  const titleError = validateLinkTitle(title)
  if (titleError) return { error: titleError }
  const urlError = validateUrl(url)
  if (urlError) return { error: urlError }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Nicht eingeloggt." }

  // Nächste Position: hinter den bestehenden Links des Users.
  const { data: last } = await supabase
    .from("links")
    .select("position")
    .eq("user_id", user.id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle()
  const position = (last?.position ?? -1) + 1

  const { error } = await supabase
    .from("links")
    .insert({ user_id: user.id, title, url, position })
  if (error) return { error: "Link konnte nicht gespeichert werden." }

  revalidatePath("/dashboard")
}

/** Titel/URL eines eigenen Links ändern. */
export async function updateLink(
  id: string,
  title: string,
  url: string,
): Promise<LinkActionResult> {
  const t = title.trim()
  const u = url.trim()

  const titleError = validateLinkTitle(t)
  if (titleError) return { error: titleError }
  const urlError = validateUrl(u)
  if (urlError) return { error: urlError }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Nicht eingeloggt." }

  // `eq('user_id', ...)` zusätzlich zur RLS (Defense-in-Depth).
  const { error } = await supabase
    .from("links")
    .update({ title: t, url: u })
    .eq("id", id)
    .eq("user_id", user.id)
  if (error) return { error: "Änderung fehlgeschlagen." }

  revalidatePath("/dashboard")
}

/**
 * Neue Reihenfolge persistieren: `position` wird aus dem Array-Index abgeleitet
 * (lückenlos, 0-basiert). Ein einziger RPC-Call (`reorder_links`) aktualisiert
 * alle Zeilen in einem UPDATE — RLS greift (SECURITY INVOKER), zusätzlich filtert
 * die Funktion auf `user_id = auth.uid()`. Das UI debounced diese Calls, damit
 * schnelles Umsortieren nicht N einzelne Writes auslöst (Free-Tier schonen).
 */
export async function reorderLinks(orderedIds: string[]): Promise<LinkActionResult> {
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return { error: "Ungültige Reihenfolge." }
  }
  // Nur echte UUIDs zulassen — optimistisch angelegte Links (`temp-…`) haben noch
  // keine DB-Zeile und dürfen nicht in den Batch-Write gelangen.
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!orderedIds.every((id) => typeof id === "string" && UUID.test(id))) {
    return { error: "Ungültige Reihenfolge." }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Nicht eingeloggt." }

  const { error } = await supabase.rpc("reorder_links", { p_ids: orderedIds })
  if (error) return { error: "Reihenfolge konnte nicht gespeichert werden." }

  revalidatePath("/dashboard")
}

/** Einen eigenen Link löschen. */
export async function deleteLink(id: string): Promise<LinkActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Nicht eingeloggt." }

  const { error } = await supabase
    .from("links")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
  if (error) return { error: "Löschen fehlgeschlagen." }

  revalidatePath("/dashboard")
}
