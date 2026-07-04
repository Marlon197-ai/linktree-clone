# 05 — Link-CRUD

## Ziel
Eingeloggte Nutzer können Links anlegen, bearbeiten und löschen (Felder: Titel + URL). Die Links gehören dem User (RLS) und werden in der `links`-Tabelle gespeichert. Grundlage für Reordering (06) und die öffentliche Anzeige (09).

## Abhängigkeiten
- 03 — Geschützter Dashboard-Shell.

## Out of Scope
- Reihenfolge/Drag-and-Drop → Spec 06 (neue Links bekommen zunächst `position = max/append`).
- Embeds, mailto:/tel:, Icons — nur klassische URL-Links (MVP-Scope).
- Öffentliche Darstellung → Spec 09.

## Akzeptanzkriterien
- [x] Link anlegen (Titel + URL), erscheint sofort in der Liste.
- [x] Link bearbeiten (inline), Löschen mit (Inline-)Bestätigung.
- [x] URL-Validierung: nur `http(s)://…`, client- und serverseitig; Titel nicht leer.
- [x] Alle Operationen als Server Actions mit `getUser()`-Gate; RLS `auth.uid() = user_id` (Fremdzugriff getestet: 0 Zeilen).
- [x] Neuer Link bekommt `position` ans Ende (`max(position)+1` — verifiziert: 0, 1).
- [x] Optimistisches UI-Update (`useOptimistic`), bei Fehler Rollback + Meldung.

## Tasks
- [ ] RLS-Policies für `links` (SELECT public, INSERT/UPDATE/DELETE nur eigene) via Supabase MCP.
- [ ] Server Actions: `createLink`, `updateLink`, `deleteLink`.
- [ ] URL-Validator in `src/lib/validation.ts` (Protokoll-Whitelist http/https).
- [ ] Link-Listen- und Link-Card-Komponenten (shadcn, Design-Regeln, Hover/Focus, rounded-2xl, weiche Shadow).
- [ ] Empty-State „+ Ersten Link hinzufügen" (löst Platzhalter aus 03 ein).

## Validation
- Link anlegen/bearbeiten/löschen → Zustand in `links` korrekt (Supabase MCP SELECT).
- Ungültige URL (`javascript:…`, ohne Protokoll) → abgelehnt.
- Fremder User kann fremde Links nicht ändern/löschen (RLS-Test).
- Visual Verification (browser-use): Liste, Add/Edit/Delete-UX, States.

## Relevante Rules/Skills
- `rules/design-system.md`, `rules/code-conventions.md`, `rules/verification.md` (API-Route/Server-Action-Beispiel).
- Skills: supabase, supabase-postgres-best-practices, shadcn. browser-use.

## Status
✅ fertig (verifiziert gemäß `rules/verification.md`)

## Debrief
- **Aufbau:** Server Actions `createLink`/`updateLink`/`deleteLink` (`src/lib/links/actions.ts`, `getUser()`-Gate, `.eq('user_id', …)` als Defense-in-Depth zur RLS). UI in `src/components/links/`: `LinkManager` (React 19 `useOptimistic` → optimistische Add/Update/Delete, Server-Daten via `revalidatePath` sind Quelle der Wahrheit, Rollback bei Fehler), `AddLinkForm` (controlled, Client-Validierung), `LinkCard` (Inline-Edit + Inline-Löschbestätigung, kein Dialog-Package). URL-/Titel-Validator in `src/lib/validation.ts`.
- **DB:** `links`-SELECT auf public umgestellt (analog profiles, guidelines 008) für die spätere öffentliche Seite; Writes bleiben owner-only.
- **Verifiziert:** RLS — zweiter User kann fremde Links weder ändern (`rowsChanged: 0`) noch löschen (`0`); eigener CRUD ok. URL-Validator (Node type-stripping direkt gegen `validation.ts`): `javascript:`/`mailto:`/`data:`/ohne-Protokoll/leer → abgelehnt, http(s) → ok. UI (browser-use): Add (2 Links, `position` 0/1), Inline-Edit persistiert, Delete mit Bestätigung, ungültige URL zeigt Fehler & legt nichts an — DB-Zustand nach jedem Schritt exakt passend.
- **browser-use-Stolpersteine:** (1) Controlled React-Inputs füllt man nur über den nativen Value-Setter + `input`-Event (direktes `.value=` wird von React ignoriert). (2) CSS-Attribut-Selektoren mit Umlaut (`[aria-label="Löschen"]`) scheiterten über die CDP-Pipeline → index-basierte Selektion nutzen.
