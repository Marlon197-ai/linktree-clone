# 04 — Profil-Verwaltung

## Ziel
Eingeloggte Nutzer können ihre Profil-Basics bearbeiten: Display-Name, Bio und Avatar-URL. Änderungen werden sicher (RLS) in die `profiles`-Tabelle geschrieben und erscheinen später auf der öffentlichen Seite und in der Editor-Preview.

## Abhängigkeiten
- 03 — Geschützter Dashboard-Shell.

## Out of Scope
- Accent-Color → Spec 07.
- Avatar-**Upload** (nur URL-Feld; Supabase Storage ist out of scope).
- Username-Änderung (im MVP nicht vorgesehen).

## Akzeptanzkriterien
- [x] Formular für `display_name`, `bio`, `avatar_url` (alle optional/nullable laut Schema; leer → `null`).
- [x] Speichern via Server Action mit `getUser()`-Gate; Update nur der eigenen Zeile (RLS `auth.uid() = id`, Fremdzugriff getestet: 0 Zeilen).
- [x] `avatar_url` wird als String gespeichert; leere/ungültige URL bricht nicht die Seite (Fallback-Avatar mit Initialen/Icon).
- [x] Bio-Länge begrenzt (max 280), client- (`maxLength` + Zähler) und serverseitig (Validator).
- [x] Erfolgs-/Fehler-Feedback im UI („Gespeichert ✓"); `updated_at` aktualisiert (DB-Trigger, verifiziert).

## Tasks
- [ ] RLS-Policies für `profiles` prüfen/anlegen (SELECT public, UPDATE nur eigene) via Supabase MCP.
- [ ] Server Action `updateProfile` (validiert Felder, schreibt `profiles`).
- [ ] Profil-Form-Komponente (shadcn Input/Textarea/Button, Design-Regeln).
- [ ] Avatar-Vorschau mit Fallback (Platzhalter-Kreis bei fehlender/kaputter URL).
- [ ] `generate_typescript_types` (Supabase MCP) für getippte Row-Typen.

## Validation
- Felder ändern + speichern → Werte in `profiles` (Supabase MCP SELECT).
- Zweiter User kann fremdes Profil **nicht** ändern (RLS-Test via SQL mit anderem `auth.uid()`).
- Ungültige Avatar-URL → Fallback greift, kein Layout-Bruch.
- `get_advisors` (security) → keine RLS-Lücke.

## Relevante Rules/Skills
- `rules/design-system.md`, `rules/code-conventions.md`, `rules/verification.md` (Supabase-Schema-Beispiel).
- Skills: supabase, supabase-postgres-best-practices (RLS), shadcn.

## Status
✅ fertig (verifiziert gemäß `rules/verification.md`)

## Debrief
- **Aufbau:** Server Action `updateProfile` (`src/lib/profile/actions.ts`, `getUser()`-Gate, leere Felder → `null`, `updated_at` per bestehendem Trigger `set_updated_at`). UI: `ProfileForm` (controlled + `useActionState`, Erfolgs-/Fehler-Feedback), `AvatarPreview` (Live-Vorschau, Fallback auf Initialen/`User`-Icon bei fehlender/kaputter URL via `onError`), neue schlanke `Textarea`-UI-Komponente. Validatoren (Bio ≤ 280, Anzeigename ≤ 60) in `src/lib/validation.ts`. Vorerst als Sektion über den Links auf `/dashboard` — Spec 08 integriert das in den Split-View.
- **DB:** Keine Migration nötig — `profiles` hatte bereits public SELECT + owner UPDATE (guidelines 008).
- **Verifiziert:** eigener Update schreibt Werte + bumpt `updated_at`; zweiter User kann fremdes Profil nicht ändern (`0` Zeilen, RLS); Bio-Validator lehnt >280 ab (Node type-stripping); UI (browser-use): Formular vorbelegt, Avatar-Fallback „AA" bei kaputter URL, Speichern → „Gespeichert ✓" + DB-Abgleich.
- **Advisor-Hinweis:** `get_advisors(security)` meldet nur „Leaked Password Protection Disabled" — eine **globale Auth-Empfehlung** (HaveIBeenPwned), **keine RLS-Lücke** und nicht durch dieses Paket verursacht. Optionales Dashboard-Hardening.
- **browser-use-Betrieb:** Die Debug-Chrome-Instanz kann zwischen Aufrufen sterben und der Daemon eine Port-Lock-Datei halten (`WinError 5/10061`) → `browser-use --reload` + Chrome neu starten. Shell-Variablen nicht mit dem `&` der Chrome-Zeile in den Hintergrund schieben (sonst leer im Heredoc).
