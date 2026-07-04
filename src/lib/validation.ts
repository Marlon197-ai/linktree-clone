/**
 * Geteilte Validierungslogik (Client-Form UND Server Action nutzen dieselbe Quelle).
 * Die Server-Action-Prüfung ist die eigentliche Sicherheitsgrenze; die DB hat
 * zusätzlich einen CHECK-Constraint (Defense-in-Depth).
 */

/** Username-Format: 3–30 Zeichen, nur Kleinbuchstaben, Ziffern, Unterstrich. */
const USERNAME_RE = /^[a-z0-9_]{3,30}$/

/**
 * Reservierte Slugs: dürfen nicht als Username vergeben werden, weil die
 * öffentliche Profilseite am Root-Pfad `/<username>` liegt (guidelines 002/003)
 * und diese Namen sonst App-Routen kollidieren würden.
 */
export const RESERVED_USERNAMES: ReadonlySet<string> = new Set([
  "admin",
  "root",
  "api",
  "auth",
  "login",
  "logout",
  "signup",
  "signin",
  "dashboard",
  "settings",
  "account",
  "profile",
  "u",
  "app",
  "www",
  "static",
  "public",
  "assets",
  "favicon.ico",
  "_next",
])

/** Reines Format-Prädikat für einen (bereits lowercased) Username. */
export function isValidUsernameFormat(username: string): boolean {
  return USERNAME_RE.test(username)
}

/** `true`, wenn der Slug reserviert ist (kollidiert mit App-Routen, guidelines 003). */
export function isReservedUsername(username: string): boolean {
  return RESERVED_USERNAMES.has(username)
}

/**
 * Prüft einen Username. Gibt eine benutzerfreundliche Fehlermeldung zurück
 * oder `null`, wenn alles in Ordnung ist. Erwartet einen bereits normalisierten
 * (getrimmten, lowercased) Wert.
 */
export function validateUsername(username: string): string | null {
  if (!username) {
    return "Bitte wähle einen Username."
  }
  if (!USERNAME_RE.test(username)) {
    return "Username: 3–30 Zeichen, nur Kleinbuchstaben, Zahlen und _."
  }
  if (RESERVED_USERNAMES.has(username)) {
    return `Der Username „${username}“ ist reserviert. Bitte wähle einen anderen.`
  }
  return null
}

const MAX_LINK_TITLE_LENGTH = 100

/** Prüft den Link-Titel. Gibt eine Fehlermeldung zurück oder `null`. */
export function validateLinkTitle(title: string): string | null {
  if (!title) {
    return "Bitte gib einen Titel ein."
  }
  if (title.length > MAX_LINK_TITLE_LENGTH) {
    return `Der Titel darf höchstens ${MAX_LINK_TITLE_LENGTH} Zeichen lang sein.`
  }
  return null
}

/**
 * Prüft eine Link-URL. Nur `http(s)://` ist erlaubt — `javascript:`, `data:`,
 * `mailto:` etc. werden abgelehnt (Sicherheits-Whitelist). Server-Action und
 * Client-Form nutzen dieselbe Funktion.
 */
export function validateUrl(url: string): string | null {
  if (!url) {
    return "Bitte gib eine URL ein."
  }
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return "Bitte gib eine gültige URL ein (inkl. https://)."
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "Nur Links mit http:// oder https:// sind erlaubt."
  }
  return null
}

/**
 * Accent-Color: ausschließlich 6-stelliges Hex `#rrggbb` (kein Alpha/rgba/hsl/
 * named colors). Die strikte Whitelist mit Ankern macht CSS-Injection strukturell
 * unmöglich (kein `;`, kein `url()`, kein `</style>`) — Whitelist schlägt Escaping
 * (guidelines 005, discovery §3). Dieselbe Regex spiegelt der DB-CHECK-Constraint.
 */
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i

/** Sicherer Fallback-Accent (= DB-Default), falls ein Wert ungültig ist. */
export const ACCENT_FALLBACK = "#6366f1"

/** Type-Guard: `true` nur für einen validen `#rrggbb`-String. */
export function isHexColor(v: unknown): v is string {
  return typeof v === "string" && HEX_COLOR_RE.test(v)
}

/** Prüft die Accent-Color. Gibt eine Fehlermeldung zurück oder `null`. */
export function validateAccentColor(color: string): string | null {
  if (!isHexColor(color)) {
    return "Bitte wähle eine gültige Farbe im Format #rrggbb."
  }
  return null
}

export const MAX_DISPLAY_NAME_LENGTH = 60
export const MAX_BIO_LENGTH = 280

/** Prüft den Anzeigenamen (optional). Gibt eine Fehlermeldung zurück oder `null`. */
export function validateDisplayName(name: string): string | null {
  if (name.length > MAX_DISPLAY_NAME_LENGTH) {
    return `Der Anzeigename darf höchstens ${MAX_DISPLAY_NAME_LENGTH} Zeichen lang sein.`
  }
  return null
}

/** Prüft die Bio (optional). Gibt eine Fehlermeldung zurück oder `null`. */
export function validateBio(bio: string): string | null {
  if (bio.length > MAX_BIO_LENGTH) {
    return `Die Bio darf höchstens ${MAX_BIO_LENGTH} Zeichen lang sein.`
  }
  return null
}
