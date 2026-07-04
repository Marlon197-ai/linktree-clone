# Code-Conventions

- **Dateinamen**: kebab-case (`link-list.tsx`, `use-links.ts`).
- **Komponenten**: PascalCase (`LinkList`, `AccentColorPicker`).
- **Hooks**: `use-`-Präfix, sowohl Datei als auch Funktion (`use-links.ts` → `useLinks`).
- **Server-Komponenten sind der Default.** `"use client"` nur dort, wo Interaktivität (State, Events, Browser-APIs) wirklich gebraucht wird.
- **TypeScript strict**, keine Ausnahmen im `tsconfig.json`.
- **Kein `any`** — bei unklaren Typen lieber `unknown` + Type-Narrowing oder generierte Supabase-Types verwenden.
- **Kein `@ts-ignore`** — Typfehler beheben statt unterdrücken. Wenn wirklich unumgänglich: `@ts-expect-error` mit Kommentar, der begründet warum.
- **Kein `console.log` in committetem Code** — für Debugging temporär, vor Commit entfernen.
