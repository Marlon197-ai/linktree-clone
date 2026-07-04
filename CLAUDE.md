@AGENTS.md

# Projekt-Kontext
Linktree-Klon (Link-in-Bio-App): Next.js 15+/React 19 + Supabase (Auth + Postgres + RLS), Deployment auf Vercel, alles im Free Tier.

# Kommunikation
Deutsch. Ton: RPL — respektvoll, pragmatisch, lösungsorientiert. Vor Ausführung kurz erklären, was passiert und warum (Mitbauender ist Einsteiger).

# Wann welche Rule lesen
| Aufgabe | Rule |
|---|---|
| UI/Komponenten bauen oder stylen | rules/design-system.md |
| Dateien/Funktionen benennen, Code schreiben | rules/code-conventions.md |
| Arbeitspaket abschließen | rules/verification.md |
| Command nachschlagen, Ordnerstruktur, MCPs | rules/tech-stack.md |

# Tools
- Supabase MCP (full-access, project-scoped) — DB-Schema, Migrationen, Types
- Context7 MCP — aktuelle Docs statt Trainingsdaten (Pflicht bei Next.js/Supabase-APIs)

# Kernprinzipien
- MVP-Scope strikt einhalten (siehe implementierungsplan.md) — kein Feature-Creep.
- Jede Architekturentscheidung, die vom Naheliegenden abweicht, in guidelines.md dokumentieren.
- Nach jedem Arbeitspaket: rules/verification.md durchlaufen, bevor als ✅ markiert wird.
