# 02 — Registrierung & Login

## Ziel
Nutzer können sich mit E-Mail + Passwort + gewünschtem **Username** in einem Schritt registrieren, sich ein- und ausloggen. Beim Sign-Up entsteht automatisch eine `profiles`-Zeile mit eindeutigem Username. Reservierte und bereits vergebene Usernamen werden sauber abgelehnt.

## Abhängigkeiten
- 01 — Auth-Infrastruktur.

## Out of Scope
- Geschützte Bereiche / Route-Protection → Spec 03.
- Profil bearbeiten (Display-Name, Bio, Avatar) → Spec 04.
- OAuth, Magic Link, Passwort-Reset (nicht MVP).

## Akzeptanzkriterien
- [x] Sign-Up-Form mit drei Feldern: E-Mail, Passwort, Username.
- [x] Sign-In-Form mit E-Mail + Passwort.
- [x] Sign-Out funktioniert (Server Action, Session weg, Redirect).
- [x] Auth-Logik als Server Actions (`'use server'`), `revalidatePath('/', 'layout')` + `redirect()`; `redirect()` **nicht** in `try/catch`.
- [x] Username-Validierung: Format (`^[a-z0-9_]{3,30}$`), **Reserved-Slug-Blacklist** (guidelines 003), Eindeutigkeit (DB-`unique` + freundliche Fehlermeldung via öffentlichem Vorabcheck).
- [x] Passwort min. 6 Zeichen (Supabase-Default), serverseitig zusätzlich geprüft.
- [x] Bei erfolgreichem Sign-Up: `profiles`-Zeile mit `id = auth.uid()` + `username` angelegt (per DB-Trigger `handle_new_user`); danach Redirect ins Dashboard. _Sofortige Session hängt am Dashboard-Toggle „Confirm email" — siehe Debrief._
- [x] Fehlerfälle zeigen verständliche Meldungen im Formular (nicht `redirect('/error')`).

## Tasks
- [ ] Reserved-Slug-Liste + Username-Validator in `src/lib/validation.ts` (geteilt Client/Server).
- [ ] Sign-Up Server Action: `supabase.auth.signUp` → bei Erfolg `profiles`-Insert (oder DB-Trigger `on auth.users` prüfen/anlegen). Username-Uniqueness serverseitig vor Insert prüfen.
- [ ] Sign-In / Sign-Out Server Actions.
- [ ] Formular-Komponenten (`app/(auth)/sign-up`, `app/(auth)/sign-in`) mit shadcn Input/Button, Design-Regeln (Dark Mode, rounded-2xl, Hover/Focus).
- [ ] Entscheiden: Profil-Anlage per DB-Trigger (`handle_new_user`) via Supabase MCP-Migration ODER im Server-Action-Code — dokumentieren in guidelines falls Trigger.
- [ ] „Confirm email" im Dashboard aus (Dev) verifizieren, damit Session sofort kommt.

## Validation
- Sign-Up mit neuem User → Session da, `profiles`-Zeile vorhanden (Supabase MCP `execute_sql` SELECT).
- Sign-Up mit reserviertem Username (`admin`) → abgelehnt.
- Sign-Up mit bereits vergebenem Username → freundliche Fehlermeldung, kein 500.
- Sign-In mit falschem Passwort → verständliche Meldung.
- Sign-Out → `getUser()` liefert `null`.
- Supabase MCP `get_advisors` (security) → keine neuen Warnungen.

## Relevante Rules/Skills
- `rules/code-conventions.md`, `rules/design-system.md`, `rules/verification.md` (Auth-Flow-Beispiel).
- Context7 (Server Actions Muster), Supabase MCP (Trigger/Migration), Skills: supabase, shadcn.

## Status
✅ fertig (verifiziert gemäß `rules/verification.md`)

## Debrief
- **Profil-Anlage per DB-Trigger + öffentliche Lese-Policy** (guidelines 008). Zuerst mit einer `SECURITY DEFINER`-RPC `username_available()` gebaut → `get_advisors` flaggte sie als „public executable" (2 Funktionen × anon/authenticated = 4 WARN). Sauber gelöst durch: (a) EXECUTE auf `handle_new_user` entzogen (reine Trigger-Funktion), (b) öffentliche SELECT-Policy auf `profiles` statt RPC — Profile sind ohnehin öffentlich (Spec 09). Danach Advisors **leer**. Der Username-Vorabcheck ist jetzt ein normales `select` als `anon`.
- **Verifiziert** (Skript gegen Supabase): Sign-Up legt User + Profil-Zeile (Trigger, `accent_color`-Default) an; vergebener Username wird vorab erkannt; DB-Unique-Backstop blockt Doppelvergabe; falsches Passwort → Fehler; Sign-Out → kein User mehr. Build + Typecheck grün.
- **Offene Ops-Aufgabe „Confirm email":** Im Test kam nach Sign-Up **keine sofortige Session** (`hasSession: false`) → im Supabase-Dashboard ist „Confirm email" noch aktiv. Der Code ist für beide Fälle korrekt; für die MVP-Demo muss der Toggle unter Authentication → Sign In / Providers → Email **aus** (nicht per Code/MCP setzbar, siehe guidelines 008 Preflight). Bis dahin lädt der Post-Sign-Up-Redirect ins (noch nicht gebaute) Dashboard ohne aktive Session.
- **Temporär:** Die create-next-app-Startseite (`src/app/page.tsx`) wurde durch eine schlanke auth-bewusste Home ersetzt — u. a. um dem Sign-Out (bis Spec 03 kein Dashboard) eine testbare Oberfläche zu geben. Root-Metadaten entboilerplatet.
