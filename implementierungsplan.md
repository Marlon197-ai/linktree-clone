# Implementierungsplan

## Projektbeschreibung
Linktree-Klon: Link-in-Bio-App (wie Linktree oder Bento.me). Nutzer registrieren sich per E-Mail+Passwort (Username direkt im Sign-Up), bekommen eine öffentliche Landing-Page unter **`/<username>`** (flacher Root-Pfad), verwalten Links per Drag-and-Drop in beliebiger Reihenfolge und passen eine Accent-Color an. MVP-Scope, bewusst minimal (siehe `kickoff_prompt.md` für Scope drin/draußen, `references/discovery.md` + `references/design-analysis.md` für die Recherche, `guidelines.md` für die getroffenen Entscheidungen).

## Arbeitspaket-Tabelle

| # | Feature | Spec | Abhängigkeiten | Status |
|---|---|---|---|---|
| 01 | Auth-Infrastruktur (Supabase SSR) | [specs/01-auth-infrastruktur.md](specs/01-auth-infrastruktur.md) | – | ✅ |
| 02 | Registrierung & Login | [specs/02-registrierung-login.md](specs/02-registrierung-login.md) | 01 | ✅ |
| 03 | Geschützter Dashboard-Shell | [specs/03-dashboard-shell.md](specs/03-dashboard-shell.md) | 02 | ✅ |
| 04 | Profil-Verwaltung | [specs/04-profil-verwaltung.md](specs/04-profil-verwaltung.md) | 03 | ✅ |
| 05 | Link-CRUD | [specs/05-link-crud.md](specs/05-link-crud.md) | 03 | ✅ |
| 06 | Drag-and-Drop-Reordering | [specs/06-drag-and-drop-reordering.md](specs/06-drag-and-drop-reordering.md) | 05 | ✅ |
| 07 | Accent-Color-Picker | [specs/07-accent-color-picker.md](specs/07-accent-color-picker.md) | 04 | ✅ |
| 08 | Editor Split-View + Live-Preview | [specs/08-editor-split-view.md](specs/08-editor-split-view.md) | 04, 05, 06, 07 | ✅ |
| 09 | Öffentliche Profilseite + Claim-Seite | [specs/09-oeffentliche-profilseite.md](specs/09-oeffentliche-profilseite.md) | 04, 05, 07 | ✅ |
| 10 | Deployment (GitHub + Vercel) | [specs/10-deployment.md](specs/10-deployment.md) | alle | ⏳ |

## Status-Legende
- ⏳ offen
- 🚧 in Arbeit
- ✅ fertig (verifiziert gemäß `rules/verification.md`)

## Build-Reihenfolge (Abhängigkeits-Graph)
```
01 → 02 → 03 ┬→ 04 ─┬→ 07 ─┐
             └→ 05 →│ 06 ──┼→ 08 → 09 → 10
                    └───────┘
```
01–03 bilden das Fundament (Backend-Clients, Auth, geschützter Bereich). 04/05 sind die Editor-Bausteine, 06/07 erweitern sie, 08 integriert sie zum Split-View. 09 ist die öffentliche Seite (liest dieselben Daten), 10 bringt alles live.
