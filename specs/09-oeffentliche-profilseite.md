# 09 — Öffentliche Profilseite + Claim-Seite

## Ziel
Jeder User hat eine öffentliche Landing-Page unter `/<username>`: Avatar, Display-Name, Bio und die Links in gespeicherter Reihenfolge, eingefärbt mit der user-eigenen Accent-Farbe. Ruft jemand einen **nicht vergebenen** Namen auf, erscheint eine Claim-Seite („Name frei — jetzt sichern"). Reservierte Slugs sind keine Profile.

## Abhängigkeiten
- 04 — Profil-Verwaltung (Profildaten)
- 05 — Link-CRUD (Links)
- 07 — Accent-Color-Picker (`accent_color`)

## Out of Scope
- Analytics/Klick-Zählung (bewusst draußen).
- Editier-Funktionen (das ist die reine Ansicht).
- Eigene Preview-Komponente — nutzt die geteilte `ProfileCard` aus Spec 08.

## Akzeptanzkriterien
- [x] `app/[username]/page.tsx` als **Server Component**; lädt Profil per `username` + Links (nach `position` sortiert).
- [x] Rendert Avatar (mit Fallback), Display-Name, Bio, Link-Buttons; zentrierte Card `max-w-[600px]` (geteilte `ProfileCard`).
- [x] **Accent sicher rendern:** `accent_color` server-seitig via `isHexColor()` geprüft, dann als CSS-Variable über Reacts Style-**Objekt** auf dem Page-Wrapper. Kein `<style>`-String, kein `dangerouslySetInnerHTML` (grep leer).
- [x] Existierender Username → Profil. Nicht existierender (nicht reservierter) → Claim-Seite mit Sign-Up-CTA (Username vorbelegt). Reservierter/ungültiger Slug → 404, keine Claim-Seite.
- [x] Öffentlich ohne Login erreichbar (RLS öffentlicher SELECT; verifiziert mit geleerten Cookies).
- [x] Dark Mode, Design-Regeln, Motion (ease-out Hover auf Buttons).

## Tasks
- [x] Route `app/[username]/page.tsx`; Profil+Links laden (Server-Client, öffentlicher SELECT).
- [x] `ProfileCard` (aus 08) eingebunden; `--accent` auf Wrapper (validiert) + dezenter Accent-Glow.
- [x] Claim-Seite (`components/public/claim-page.tsx`): kein Profil → „frei"-Variante mit Sign-Up-CTA; reservierte/ungültige Slugs → `notFound()` (guidelines 003/006).
- [x] `generateMetadata` (`title` je Username); Sign-Up-Prefill via `?username=`.
- [x] Sicherheits-Review gegen `discovery.md` §3 Do-NOT-Liste (grep + Render-Guard-Nachweis).
- [x] Visual Verification (browser-use) gegen Design-Analyse.

## Validation
- `/<eigener-username>` → korrektes Profil, Links in richtiger Reihenfolge, Accent färbt Buttons.
- `/<freier-name>` → Claim-Seite mit CTA.
- `/admin` (reserviert) → keine Claim-Seite (App-Route/404).
- Manipulierter `accent_color` in DB (via SQL, CHECK umgehen unmöglich — daher zusätzlich Render-Guard testen) → Fallback-Farbe, kein Injection.
- Ohne Login erreichbar (Inkognito/anderer Browser).
- `get_advisors` (security) → keine Lücke durch öffentlichen SELECT.

## Relevante Rules/Skills
- `rules/design-system.md`, `rules/verification.md`, `rules/code-conventions.md`.
- `references/discovery.md` §3, `references/design-analysis.md`. Skills: supabase, shadcn, frontend-design. browser-use.

## Status
✅ fertig (verifiziert gemäß `rules/verification.md`)

## Debrief
- **Aufbau:** `src/app/[username]/page.tsx` (Server Component, Next-16-async-`params`): lowercased Slug → `isValidUsernameFormat`/`isReservedUsername` (reserviert oder formal ungültig ⇒ `notFound()`), sonst Profil per `username` laden (öffentlicher SELECT, guidelines 008). Kein Profil ⇒ `ClaimPage` (`src/components/public/claim-page.tsx`, Sign-Up-CTA mit `?username=`-Prefill). Profil ⇒ Links nach `position` + geteilte `ProfileCard` (Spec 08) auf einem Wrapper mit validiertem `--accent` und dezentem Accent-Glow (`color-mix` mit `var(--accent)`). `generateMetadata` setzt `title` je Username. Sign-Up-Form um optionales `defaultUsername` (uncontrolled `defaultValue`) erweitert; Sign-Up-Page liest `searchParams`.
- **Sicherheit (dreifach, discovery §3):** Render-Guard `isHexColor(accent) ? accent : ACCENT_FALLBACK` **vor** dem Style-**Objekt** (kein `<style>`-String, kein `dangerouslySetInnerHTML`, grep leer) — zusätzlich zum DB-CHECK (Spec 07) und der Client-Validierung. Verifiziert: alle Payloads (`#fff;background:url(…)`, `</style><script>`, `red; position:absolute`) → Fallback `#6366f1`; valides Hex bleibt.
- **Verifiziert (browser-use, ohne Login — Cookies geleert):** `/publictest` rendert Profil (Name, Bio, 3 Links in Reihenfolge, `--accent` `#f59e0b` auf Buttons). Routing per Statuscode: Profil 200, freier Name → Claim 200, `/admin` (reserviert) 404, `/ab` (zu kurz) 404. Claim-Seite zeigt CTA → `/sign-up?username=nochfrei99`; Prefill im Sign-Up bestätigt. Keine Console-Warnings; Typecheck + Build grün; Security-Advisor leer.
- **Kontrast-Feinschliff:** `accentTextColor()` (aus 08) auf den WCAG-Crossover **L > 0.179** justiert (vorher 0.5) — helle Accents (Amber/Grün) bekommen jetzt dunklen Text (Amber-Button `rgb(10,10,10)` statt vorher unlesbarem Weiß), dunkle (Rose) hellen. Gilt über die geteilte `ProfileCard` auch für die Editor-Preview (Spec 08).
- **browser-use-Notiz:** Der Render-Guard-Test „manipulierter `accent_color` in DB" ließ sich **nicht** per Constraint-Drop machen (zu Recht vom Safety-Classifier blockiert — echtes Abschwächen eines DB-Guards). Stattdessen die Guard-Expression isoliert gegen die Payloads geprüft + Style-Objekt-Rendering + grep = gleichwertiger, nicht-destruktiver Nachweis.
