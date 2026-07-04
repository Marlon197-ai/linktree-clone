# Linktree-Klon

Link-in-Bio-App (wie Linktree oder Bento.me): Nutzer registrieren sich, bekommen eine öffentliche Landing-Page unter `/u/<username>`, verwalten Links per Drag-and-Drop und passen eine Accent-Color an. Kurs-/Demo-Projekt für Einsteiger ins Agentic Coding.

## Stack
Next.js 15+ (App Router) · React 19 · TypeScript strict · Tailwind CSS v4 · shadcn/ui · Framer Motion · Supabase (Postgres + Auth + RLS) · Vercel

## Doku-Übersicht
| Datei | Inhalt |
|---|---|
| [CLAUDE.md](./CLAUDE.md) | Router für den Coding-Agenten |
| [implementierungsplan.md](./implementierungsplan.md) | Projektbeschreibung, Arbeitspaket-Tabelle, Status |
| [guidelines.md](./guidelines.md) | Architektur-Entscheidungen (Kontext/Entscheidung/Warum/Alternativen) |
| [backlog.md](./backlog.md) | Ideen-Parkplatz |
| [changelog.md](./changelog.md) | Chronologisches Änderungsprotokoll |
| [learning.md](./learning.md) | Debriefs-Log |
| [rules/](./rules) | Verbindliche Regeln (Design-System, Code-Conventions, Verification, Tech-Stack) |
| [specs/](./specs) | Nummerierte Feature-Specs |
| [references/](./references) | Discovery- und Design-Research |

## Setup
```bash
npm install
npm run dev
```
Öffnet unter [http://localhost:3000](http://localhost:3000).

## Commands
Siehe [rules/tech-stack.md](./rules/tech-stack.md).
