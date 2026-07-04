"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { validateUsername } from "@/lib/validation"

/** Rückgabe der Auth-Actions an das Formular (via useActionState). */
export type AuthState = { error: string } | undefined

const MIN_PASSWORD_LENGTH = 6

/**
 * Registrierung: E-Mail + Passwort + Username in einem Schritt.
 * Das Profil wird per DB-Trigger `handle_new_user` angelegt (siehe guidelines 008).
 */
export async function signUp(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase()

  if (!email) {
    return { error: "Bitte gib eine E-Mail-Adresse ein." }
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      error: `Das Passwort muss mindestens ${MIN_PASSWORD_LENGTH} Zeichen lang sein.`,
    }
  }

  // Username-Format + Reserved-Slugs (geteilt mit der Client-Form).
  const usernameError = validateUsername(username)
  if (usernameError) {
    return { error: usernameError }
  }

  const supabase = await createClient()

  // Freundlicher Vorabcheck: Profile sind öffentlich lesbar (RLS-Policy), daher
  // kann schon der anonyme Client prüfen, ob der Username vergeben ist — so lässt
  // sich "Username vergeben" von anderen Fehlern unterscheiden. Der DB-Trigger +
  // Unique-Constraint bleibt der Backstop bei Race-Conditions.
  const { data: existing, error: checkError } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle()
  if (checkError) {
    return {
      error: "Registrierung momentan nicht möglich. Bitte versuch es später erneut.",
    }
  }
  if (existing) {
    return { error: `Der Username „${username}“ ist bereits vergeben.` }
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username } },
  })

  if (error) {
    return { error: mapSignUpError(error.message) }
  }

  revalidatePath("/", "layout")
  redirect("/dashboard")
}

/** Login mit E-Mail + Passwort. */
export async function signIn(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")

  if (!email || !password) {
    return { error: "Bitte gib E-Mail und Passwort ein." }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    // Bewusst unspezifisch (keine User-Enumeration).
    return { error: "E-Mail oder Passwort ist falsch." }
  }

  revalidatePath("/", "layout")
  redirect("/dashboard")
}

/** Logout: Session beenden und auf die Startseite zurück. */
export async function signOut(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()

  revalidatePath("/", "layout")
  redirect("/")
}

/** Übersetzt bekannte Supabase-Auth-Fehler in freundliche deutsche Meldungen. */
function mapSignUpError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes("rate limit")) {
    return "Gerade sind zu viele Registrierungen unterwegs. Bitte versuch es in ein paar Minuten erneut."
  }
  if (lower.includes("already registered") || lower.includes("already exists")) {
    return "Für diese E-Mail existiert bereits ein Konto. Bitte melde dich an."
  }
  if (lower.includes("password")) {
    return `Das Passwort erfüllt nicht die Anforderungen (mind. ${MIN_PASSWORD_LENGTH} Zeichen).`
  }
  if (lower.includes("email")) {
    return "Bitte gib eine gültige E-Mail-Adresse ein."
  }
  return "Registrierung fehlgeschlagen. Bitte versuch es erneut."
}
