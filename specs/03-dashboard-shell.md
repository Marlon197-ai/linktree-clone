# 03 — Geschützter Dashboard-Shell

## Ziel
Es gibt einen geschützten Bereich (`/dashboard`), den nur eingeloggte Nutzer sehen. Nicht-eingeloggte werden zum Login umgeleitet. Der Shell stellt das Grundgerüst (Header mit Sign-Out, Content-Bereich, Empty-State) bereit, in das die Editor-Features (04–08) eingehängt werden.

## Abhängigkeiten
- 02 — Registrierung & Login.

## Out of Scope
- Konkrete Editor-Inhalte (Profil-Form, Link-Liste, Preview) → Specs 04–08.
- Öffentliche Seite → Spec 09.

## Akzeptanzkriterien
- [x] `/dashboard` ist nur mit gültiger Session erreichbar; Gate via `supabase.auth.getUser()` (nicht `getSession()`).
- [x] Nicht-eingeloggte werden serverseitig auf `/sign-in` umgeleitet (HTTP 307 verifiziert).
- [x] Dashboard-Layout: Header mit App-Name/Logo, „Deine Seite ansehen"-Link (zu `/<username>`, `target=_blank`), Sign-Out-Button.
- [x] Empty-State: frisch registrierter User ohne Links sieht klaren CTA („+ Ersten Link hinzufügen") — Platzhalter (disabled), konkret in 05/08.
- [x] Dark Mode default, Design-Regeln eingehalten (abgestufte Neutrals, weiche Shadows, rounded-2xl) — Visual-Check via browser-use.

## Tasks
- [ ] `app/dashboard/layout.tsx` (Server Component) mit `getUser()`-Gate + Redirect.
- [ ] Profil des Users laden (`profiles` per `id = user.id`) für Header (Username-Link).
- [ ] Header-Komponente mit Sign-Out (Server Action aus Spec 02).
- [ ] Grund-Layout/Container gemäß Design-System; Platzhalter für Editor-Content.
- [ ] Middleware-Matcher prüfen: `/dashboard` geschützt, `/sign-in`/`/sign-up`/`/` offen.

## Validation
- Aufruf `/dashboard` ohne Login → Redirect auf `/sign-in`.
- Aufruf mit Login → Dashboard sichtbar, korrekter Username im Header.
- Sign-Out aus dem Dashboard → Redirect, `/dashboard` danach nicht mehr erreichbar.
- Visual Verification (browser-use, headed): Layout entspricht Design-Regeln, Hover/Focus auf Header-Elementen.

## Relevante Rules/Skills
- `rules/design-system.md`, `rules/code-conventions.md`, `rules/verification.md`.
- Skills: shadcn, supabase. browser-use (Visual Check).

## Status
✅ fertig (verifiziert gemäß `rules/verification.md`)

## Debrief
- **Vollständig verifiziert** (browser-use, headed): `/dashboard` anonym → 307 `/sign-in`; eingeloggt → Dashboard mit korrektem Username im Header, „Deine Seite ansehen" → `/<username>` (`target=_blank`), Empty-State; Sign-Out aus dem Header → Redirect `/`, danach `/dashboard` → `/sign-in`. Layout entspricht den Design-Regeln (Dark Mode, rounded-2xl, weiche Schatten, abgestufte Neutrals).
- **Verifikations-Workaround wegen „Confirm email":** Der Toggle im Dashboard war weiterhin AN (`/auth/v1/settings` → `mailer_autoconfirm: false`), regulärer Sign-Up liefert keine Session und läuft ins Mail-Rate-Limit. Für den Test daher ein bereits bestätigter User direkt per SQL angelegt (`extensions.crypt`/`gen_salt` für den Passwort-Hash, `email_confirmed_at`, passende `auth.identities`-Zeile) → Login via echtes Formular funktionierte. Test-User danach gelöscht. **Für den echten Betrieb muss der Confirm-email-Toggle noch greifen** (Spec-02-Ops-Punkt, weiterhin offen).
- **Proxy-Matcher** unverändert korrekt: `/dashboard` wird vom Session-Refresh erfasst, Schutz sitzt im Layout-Gate; `/`, `/sign-in`, `/sign-up` bleiben offen.
- **Stolperstein:** browser-use programmatischer Submit direkt nach `new_tab` kann vor der Hydration feuern (nativer POST statt Server-Action) — kurz warten bzw. auf ein interaktives Element pollen.
