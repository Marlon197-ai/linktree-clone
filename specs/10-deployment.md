# 10 — Deployment (GitHub + Vercel)

## Ziel
Die App ist öffentlich live: Code liegt in einem GitHub-Repo, Vercel deployt automatisch, Environment-Variablen und Supabase-Auth-Einstellungen sind für Produktion korrekt gesetzt. Sign-Up, Login, Editor und öffentliche Seiten funktionieren auf der Live-URL.

## Abhängigkeiten
- Alle vorherigen Specs (01–09).

## Out of Scope
- Custom Domain (nur Vercel-Default-Domain im MVP).
- CI/CD-Tests, Preview-Environments-Feintuning.
- Monitoring/Analytics.

## Akzeptanzkriterien
- [ ] Git-Repo initialisiert (falls nötig), erster bewusster Commit; `.env.local` **nicht** im Repo (`.gitignore` greift).
- [ ] GitHub-Repo angelegt, Code gepusht.
- [ ] Vercel-Projekt mit dem Repo verbunden, Auto-Deploy auf Push aktiv.
- [ ] Env-Vars in Vercel gesetzt (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- [ ] Supabase Auth: Site-URL + Redirect-URLs auf die Vercel-Domain gesetzt.
- [ ] `npm run build` lokal grün; Vercel-Build erfolgreich.
- [ ] Smoke-Test auf Live-URL: Sign-Up → Editor → Links anlegen/ordnen → Accent → öffentliche Seite `/<username>`.

## Tasks
- [ ] `git init` (falls create-next-app-Repo nicht genutzt), sinnvolle Commits; `.gitignore` prüfen (`.env.local`, `node_modules`).
- [ ] GitHub-Repo via `gh` CLI erstellen + pushen.
- [ ] Vercel-Import (Dashboard oder CLI), Env-Vars eintragen.
- [ ] Supabase Dashboard: Auth-URL-Konfiguration auf Prod-Domain; „Confirm email"-Policy für Prod bewusst entscheiden (an/aus).
- [ ] Live-Smoke-Test + `learning.md`/`changelog.md`-Eintrag.

## Validation
- Push auf `main` → Vercel deployt automatisch, Build grün.
- Live-URL: kompletter Happy Path (Registrierung bis öffentliche Seite) funktioniert.
- `.env.local` ist nicht im Repo (GitHub prüfen).
- Auth-Redirects funktionieren auf der Prod-Domain (kein localhost-Redirect).
- `get_advisors` (security + performance) final grün.

## Relevante Rules/Skills
- `rules/verification.md` (Deployment-Beispiel), `rules/tech-stack.md`.
- Skills: supabase. `gh` CLI für GitHub.

## Status
✅ 2026-07-04

## Debrief
Live unter **https://linktree-clone-blue-ten.vercel.app** (Vercel-Default-Domain, Free Tier). Repo `Marlon197-ai/linktree-clone` (privat), Auto-Deploy über die Vercel-GitHub-App aktiv (Push auf `main` → Prod-Build). Env-Vars (`NEXT_PUBLIC_SUPABASE_URL` + `_ANON_KEY`) in Vercel für Production/Preview/Development gesetzt.

Wichtigste Erkenntnisse:
- **`vercel git connect` scheitert, solange die Vercel-GitHub-App nicht am Repo installiert ist** — der CLI-Fehler klingt nach Zugriffsproblem, ist aber schlicht die fehlende App-Installation. Reihenfolge: erst `github.com/apps/vercel/installations/new` (Repo freigeben), dann `git connect`. Der erste Prod-Deploy lief davon unabhängig via `vercel deploy --prod --yes`.
- **`gh` und Vercel-„Continue with GitHub" sind zwei getrennte Logins** — der Vercel-OAuth über GitHub meldet die lokale `gh`-CLI nicht mit an.
- **„Confirm email" AUS ist Voraussetzung für nutzbaren Sign-Up** — vorher gab jeder echte Sign-Up `429: email rate limit exceeded` (Free-Tier: ~2 Mails/h) und die Bestätigungslinks hätten auf localhost gezeigt. Nach dem Umlegen (`mailer_autoconfirm: true`) live verifiziert: Registrierung → sofort Session → Dashboard, DB-User `confirmed: true`.
- **`.env.local`** bleibt via `.gitignore` draußen (verifiziert: `git ls-files` zeigt keine `.env*`). `vercel link` hängt eigene OIDC-Vars an `.env.local` an — unkritisch, da ignoriert.

Final: `get_advisors` security = nur globale Leaked-Password-Empfehlung (kein RLS-Loch), performance = leer. Verifizierungs-Test-User `signuptest01` nach dem Test gelöscht. **Offen als Ops-Rest:** lokaler Test-User `testuser@example.com` (per SQL angelegt) existiert noch — vor „echtem" Launch löschen. Custom Domain + Leaked-Password-Schutz bewusst out of scope (MVP).
