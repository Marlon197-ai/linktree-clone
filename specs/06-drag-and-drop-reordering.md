# 06 — Drag-and-Drop-Reordering

## Ziel
Nutzer können ihre Links per Drag-and-Drop in beliebige Reihenfolge bringen. Die neue Reihenfolge wird als `position` in Supabase persistiert und bestimmt die Anzeige-Reihenfolge auf der öffentlichen Seite. Zusätzlich barrierefreies Reordering per Tastatur und ↑/↓-Buttons.

## Abhängigkeiten
- 05 — Link-CRUD.

## Out of Scope
- Anlegen/Bearbeiten/Löschen von Links (Spec 05).
- Cross-Container-Drag (nur eine vertikale Liste).

## Akzeptanzkriterien
- [x] `@dnd-kit/core` + `@dnd-kit/sortable` installiert (Klassik-Paket, nicht `@dnd-kit/react` v0.x).
- [x] Vertikale Liste per Maus/Touch sortierbar; Touch funktioniert (Sensor mit `activationConstraint` gegen Scroll-Konflikt; Grip-Handle mit `touch-action:none`).
- [x] Keyboard-Reordering (`KeyboardSensor`) + ARIA-Announcements (deutsch); zusätzlich ↑/↓-Buttons pro Link.
- [x] Neue Reihenfolge → `position` aus Array-Index neu abgeleitet, gebündelt nach Supabase geschrieben (Server Action → RPC `reorder_links`, ein `UPDATE`).
- [x] Optimistisches UI-Update; Persist-Calls **debounced/batched** (500 ms; verifiziert: 3 Reorders = 1 Write); bei Fehler Rollback.

## Tasks
- [x] `npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities`.
- [x] React-19-Kompatibilität nach Install verifizieren (Peer-Warnings prüfen → keine).
- [x] `DndContext` + `SortableContext` + `useSortable` in die Link-Liste (05) integrieren; Sensoren (Pointer/Keyboard) konfigurieren.
- [x] Server Action `reorderLinks(orderedIds)` → `position` als Index-basiertes Batch-Update (RPC).
- [x] Debounce/Batching der Persist-Calls.
- [x] ↑/↓-Buttons als Fallback (nutzen dieselbe Persist-Funktion).

## Validation
- Reihenfolge per Drag ändern → `position`-Werte in `links` korrekt lückenlos (Supabase MCP SELECT).
- Reload → Reihenfolge bleibt.
- Touch-Gerät/DevTools-Touch: Drag funktioniert, Scroll nicht blockiert.
- Keyboard: mit Tastatur umsortierbar; ↑/↓-Buttons funktionieren.
- Schnelles Umsortieren feuert nicht N einzelne Writes (debounce greift).

## Relevante Rules/Skills
- `rules/code-conventions.md`, `rules/verification.md`, `rules/design-system.md`.
- `references/discovery.md` §4 (dnd-kit-Muster, Gotchas). Skills: shadcn, supabase. browser-use.

## Status
✅ fertig (verifiziert gemäß `rules/verification.md`)

## Debrief
- **Aufbau:** dnd-kit (`@dnd-kit/core` 6.3.1, `/sortable` 10.0.0, `/utilities` 3.2.2) in die bestehende Link-Liste integriert. `LinkManager` bekam `DndContext` + `SortableContext` (`verticalListSortingStrategy`), `PointerSensor` (`activationConstraint.distance: 8`) + `KeyboardSensor` (`sortableKeyboardCoordinates`) sowie deutsche `announcements`/`screenReaderInstructions`. Neuer Wrapper `sortable-link-item.tsx` (`useSortable`, Grip-Handle mit `touch-action:none`, `disabled` für optimistische temp-Links). `LinkCard` um Drag-Handle-Slot + ↑/↓-Buttons (Keyboard-Fallback) erweitert.
- **State-Architektur:** Reordering läuft **nicht** über `useOptimistic` (dessen State würde in der Debounce-Lücke ohne laufende Transition auf die Server-Daten zurückspringen). Stattdessen ein separates `pendingOrder`-Overlay (`useState<string[]|null>`), das per `useMemo` über die CRUD-Daten sortiert und via `useEffect` aufgelöst wird, sobald der Server dieselbe Reihenfolge liefert (flackerfrei). CRUD (add/update/delete) bleibt unverändert bei `useOptimistic`.
- **Persistenz:** Server Action `reorderLinks(orderedIds)` validiert UUIDs (temp-Links raus) und ruft RPC `reorder_links(p_ids uuid[])` — ein `UPDATE … FROM unnest(p_ids) WITH ORDINALITY` setzt `position = ord-1` lückenlos in einem Statement. `SECURITY INVOKER` + `search_path=''` → RLS greift, keine Advisor-Warnung (bewusst kein `SECURITY DEFINER`, vgl. guidelines 008/learning). Debounce: ein `setTimeout`-Ref (500 ms), von jedem Reorder zurückgesetzt → coalesct N Reorders zu 1 Write.
- **Verifiziert (browser-use, echter SQL-Seed-User):** ↑/↓-Buttons, Keyboard (Space/Pfeil/Space, ARIA-Live meldet „…auf Position X von Y abgelegt") und echter CDP-Maus-Drag ordneten jeweils um → `position` in DB lückenlos und Reload-persistent. Debounce belegt via `fetch`-Patch: 3 schnelle Reorders = genau **1** Server-Action-POST. Keine Console-/Hydration-Warnings, Security-Advisor leer, Typecheck + Build grün.
- **browser-use-Stolpersteine:** (1) dnd-kit-Pointer-Drag lässt sich **nicht** mit synthetischen `PointerEvent`s auslösen — echten CDP-`Input.dispatchMouseEvent`-Drag nutzen (`cdp("Input.dispatchMouseEvent", type=…, x=…, y=…)`, Params als kwargs, `session_id=None`). (2) Zielkoordinaten müssen **innerhalb** der Debug-Chrome-Viewporthöhe liegen (das unterste Item lag bei `y≈942 > innerHeight 917` → Klick ging ins Leere); vorm Drag `getBoundingClientRect` gegen `window.innerHeight` prüfen bzw. `scrollIntoView`.
