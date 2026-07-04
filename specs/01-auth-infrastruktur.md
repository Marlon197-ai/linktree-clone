# 01 — Auth-Infrastruktur (Supabase SSR)

## Ziel
Die technische Grundlage für serverseitige Supabase-Auth in Next.js 15 steht: Browser- und Server-Clients, Session-Refresh via Middleware, Environment-Variablen. Ohne UI — reines Fundament, auf dem alle Auth- und Daten-Features aufbauen.

## Abhängigkeiten
Keine. Erstes Arbeitspaket.

## Out of Scope
- Konkrete Auth-Flows (Sign-Up/Sign-In/Sign-Out) → Spec 02.
- UI/Formulare jeglicher Art.
- Link-/Profil-Datenzugriff → Specs 04/05.

## Akzeptanzkriterien
- [x] `@supabase/ssr` + `@supabase/supabase-js` installiert (NICHT `@supabase/auth-helpers-nextjs`).
- [x] `src/lib/supabase/client.ts` exportiert einen Browser-Client (`createBrowserClient`).
- [x] `src/lib/supabase/server.ts` exportiert einen **async** Server-Client (`await cookies()`, `getAll`/`setAll`, `setAll` in `try/catch`).
- [x] `src/lib/supabase/middleware.ts` mit `updateSession`-Helper (refresht Session, kopiert Cookies korrekt).
- [x] Root-Proxy (`src/proxy.ts`, Next.js 16 = `proxy` statt `middleware`) ruft `updateSession` auf, mit `config.matcher` der statische Assets ausschließt.
- [x] `.env.local` mit `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`; `.env.local` in `.gitignore` (`.env*`).
- [x] `npm run build` + Typecheck grün, keine Runtime-Fehler beim Start.

## Tasks
- [ ] Context7 MCP: aktuellen `@supabase/ssr`-Next.js-15-Guide ziehen (`/supabase/ssr`, `/websites/supabase`) — nicht aus Gedächtnis.
- [ ] `npm install @supabase/ssr @supabase/supabase-js`.
- [ ] `client.ts`, `server.ts`, `middleware.ts` nach aktuellem Muster anlegen (siehe `references/discovery.md` §2).
- [ ] Root-Middleware anlegen; prüfen ob installierte Next.js-Version `middleware.ts` oder `proxy.ts` erwartet.
- [ ] Env-Vars aus Supabase-Dashboard (Project URL + anon/publishable key) in `.env.local`.
- [ ] Env-Konvention in `rules/tech-stack.md` notieren, damit alle Specs identische Namen nutzen.

## Validation
- `npm run build` und `npm run typecheck` grün.
- Temporär in einer Server Component `await supabase.auth.getUser()` aufrufen → kein Fehler, `null` User bei nicht eingeloggt.
- Middleware-Matcher greift nicht auf `_next/static` etc. (kein Fehler beim Laden von Assets).
- Kritisch prüfen: zwischen `createServerClient` und `getUser()` in der Middleware steht **kein** anderer Code.

## Relevante Rules/Skills
- `rules/code-conventions.md` (strict TS, kein `any`), `rules/tech-stack.md`.
- Context7 MCP (Pflicht), Supabase MCP.
- Skill: supabase (SSR-Auth-Guidance).

## Status
✅ fertig (verifiziert gemäß `rules/verification.md`)

## Debrief
- **Next.js 16 = `proxy` statt `middleware`.** Die installierte Version (16.2.9) hat die `middleware`-Konvention deprecatet und zu `proxy` umbenannt (Datei `src/proxy.ts`, exportierte Funktion `proxy`, Node.js-Runtime als Default). Der `updateSession`-Helper bleibt inhaltlich identisch. Bestätigt über `node_modules/next/dist/docs/.../proxy.md` (AGENTS.md-Vorgabe) — nicht aus Gedächtnis abgeleitet.
- **Env-Keys nutzen die kurze Publishable-Key-Form** (`sb_publishable_...`, 46 Zeichen) unter dem Namen `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Konvention in `rules/tech-stack.md` festgehalten.
- **Projekt war bereits gescaffoldet** (Next 16.2.9, React 19.2.4, `@supabase/ssr`/`supabase-js` sowie die `Database`-Types inkl. `links`/`profiles` lagen vor) — es fehlten nur die vier Client-/Proxy-Dateien.
- Runtime-Smoke-Test: `next start` → `GET /` und `GET /favicon.ico` je HTTP 200, keine Fehler im Server-Log. Der Proxy führt `getUser()` bei jedem Request fehlerfrei aus, Matcher blockiert keine Assets.
