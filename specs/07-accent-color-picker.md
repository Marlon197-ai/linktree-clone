# 07 — Accent-Color-Picker

## Ziel
Nutzer wählen eine Accent-Farbe über einen freien Color-Picker. Die Farbe (6-stelliges Hex) wird sicher validiert und in `profiles.accent_color` gespeichert; sie färbt später die Buttons/Akzente der öffentlichen Seite und der Editor-Preview.

## Abhängigkeiten
- 04 — Profil-Verwaltung.

## Out of Scope
- Weiteres Theming (Fonts, Backgrounds, Layouts) — nur Accent (MVP-Scope).
- Kontrast-Erzwingung (Nutzer darf frei wählen; Accent färbt nur Akzente).
- Das Anwenden der Farbe auf der Public Page → Spec 09 (rendert `--accent`).

## Akzeptanzkriterien
- [x] Freier Color-Picker + Hex-Eingabefeld; Wert immer im Format `#rrggbb` (kein Alpha/rgba/hsl/named).
- [x] **Dreifache Validierung** mit geteilter Regex `/^#[0-9a-f]{6}$/i`: Client-Form → Server Action → DB-CHECK (bereits im Schema).
- [x] Server Action lehnt ungültige Werte ab (kein Write); bei Ungültig Fallback/Fehlermeldung.
- [x] Vorschau der gewählten Farbe im Editor (Beispiel-Button, gefärbt über `--accent`).
- [x] `isHexColor()` aus `src/lib/validation.ts` in Client + Server verwendet (Single Source of Truth).

## Tasks
- [x] `isHexColor()` in `src/lib/validation.ts` (+ `validateAccentColor`, `ACCENT_FALLBACK`) — geteilt.
- [x] Color-Picker-Komponente (nativ `<input type="color">`) + Hex-Textfeld, synchronisiert.
- [x] Server Action `updateAccent` mit `isHexColor`-Guard vor DB-Update.
- [x] DB-CHECK-Constraint verifiziert (`accent_color ~* '^#[0-9a-f]{6}$'` existiert bereits) — nicht gedoppelt.
- [x] Sicherheits-Review: Farbe wird NIRGENDS als roher CSS-/style-String verwendet (nur als Wert für `--accent`; grep leer).

## Validation
- Gültige Farbe wählen → in `profiles.accent_color` (Supabase MCP SELECT).
- Manuell ungültigen Wert an Server Action senden (`#fff;background:url(x)`) → abgelehnt, kein Write.
- Direktes DB-Insert eines ungültigen Werts → vom CHECK-Constraint blockiert.
- Kein `dangerouslySetInnerHTML`, kein `<style>`-String im Code (grep).

## Relevante Rules/Skills
- `rules/design-system.md`, `rules/code-conventions.md`.
- `references/discovery.md` §3 (sichere Theming-Muster, Do-NOT-Liste). Skills: supabase, shadcn.

## Status
✅ fertig (verifiziert gemäß `rules/verification.md`)

## Debrief
- **Aufbau:** `isHexColor()` + `validateAccentColor()` + `ACCENT_FALLBACK` (`#6366f1`, = DB-Default) in `src/lib/validation.ts` (geteilte Regex `/^#[0-9a-f]{6}$/i`). Server Action `updateAccent` in `src/lib/profile/actions.ts` (getrennt von `updateProfile`, `getUser`-Gate, `isHexColor`-Guard vor dem Write). Client-Komponente `src/components/profile/accent-color-picker.tsx`: nativer `<input type="color">` + Hex-Textfeld über einen `color`-State synchronisiert (`normalizeHex` ergänzt `#` und lowercased; das Hex-Feld erlaubt Zwischenstände, übernimmt aber nur gültige Werte); Submit über ein verstecktes `accent_color`-Feld (`value={color}` → immer valide). In die Profil-Sektion von `/dashboard` eingehängt; `accent_color` zusätzlich im Page-Select geladen.
- **Sicheres Rendern:** Die Vorschau bindet die Farbe **ausschließlich** an die `--accent`-CSS-Variable (`style={{ "--accent": color }}` als React-Objekt → Safe Sink) und konsumiert sie via `bg-[var(--accent)]` — kein roher Style-String, kein `<style>`, kein `dangerouslySetInnerHTML` (grep leer). Genau das Muster, das Spec 09 auf der Public Page nutzen wird (guidelines 005).
- **Verifiziert (browser-use, echter Seed-User):** Picker rendert mit Default `#6366f1` (Vorschau `rgb(99,102,241)`); Hex-Feld `#22c55e` synchronisiert Swatch + Vorschau (`rgb(34,197,94)`) + Hidden; Speichern → `profiles.accent_color = #22c55e` in DB; Reload-persistent. **Dreifach-Validierung:** `isHexColor` lehnt Payload `#fff;background:url(…)`, `</style>`, rgba, named, zu kurz, null ab (14 TS-Cases grün); DB-CHECK blockiert denselben Payload live (`check_violation`, Wert bleibt `#22c55e`). Keine Console-Warnings; Typecheck + Build grün.
- **Test-Notiz:** Der serverseitige Guard lässt sich **nicht** über das UI aushebeln — das versteckte Feld ist controlled (`value={color}`), React setzt einen per DOM überschriebenen Wert vor der Serialisierung zurück (die App sendet clientseitig nie Ungültiges). Server-Rejection daher via Unit-Test (`isHexColor`) + Code-Pfad + Live-DB-CHECK belegt statt per erzwungenem Formular-Submit.
