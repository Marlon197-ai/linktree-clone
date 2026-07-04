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
⏳ offen

## Debrief
(Wird nach Fertigstellung ausgefüllt.)
