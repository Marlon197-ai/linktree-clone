# Tech-Stack & Commands

## Commands
| Command | Zweck |
|---|---|
| `npm run dev` | Dev-Server starten |
| `npm run build` | Production-Build |
| `npm run typecheck` | TypeScript-Check ohne Build (`tsc --noEmit`) |
| `npx shadcn@latest add <component>` | shadcn/ui-Komponente hinzufügen |
| `supabase gen types typescript --project-id <id> > src/lib/database.types.ts` | Supabase-Types aus dem Schema generieren |
| `browser-use --headed` | Visual Verification Loop / Design-Exploration im echten Browser |

## Environment-Variablen
| Variable | Zweck |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project-URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/publishable Key |

Konvention: `...ANON_KEY` (nicht `...PUBLISHABLE_KEY`) — durchgängig in allen Specs so verwenden. Werte liegen in `.env.local` (via `.gitignore` ausgeschlossen).

## Middleware/Proxy
Next.js 16 hat die `middleware.ts`-Konvention zu **`proxy.ts`** umbenannt (Funktion `proxy`, Node.js-Runtime als Default). Root-Datei liegt unter `src/proxy.ts` (gleiche Ebene wie `src/app`).

## MCPs
- **Supabase MCP** — full-access, project-scoped. Schema-Änderungen, Migrationen, Type-Generierung.
- **Context7 MCP** — aktuelle Docs. Pflicht bei Next.js- und Supabase-APIs statt aus Trainingsdaten abzuleiten (siehe `AGENTS.md`: Next.js-Version hat Breaking Changes gegenüber älteren Trainingsständen).

## Ordner-Struktur
```
src/
├── app/          # App Router: Pages, Layouts, Route Handlers
├── components/   # UI-Komponenten (shadcn + eigene)
├── lib/          # Supabase-Client, Utils, Types, Server Actions
specs/            # Nummerierte Feature-Specs
rules/            # Dieses Verzeichnis
references/       # Discovery- und Design-Research
```
