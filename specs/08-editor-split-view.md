# 08 — Editor Split-View + Live-Preview

## Ziel
Das Dashboard wird zum vollwertigen Editor: links die Bearbeitungs-Werkzeuge (Profil-Form, Link-Liste mit Reordering, Accent-Picker), rechts eine live mitlaufende Vorschau der öffentlichen Card im Phone-Frame. Änderungen erscheinen sofort in der Preview, ohne Reload.

## Abhängigkeiten
- 04 — Profil-Verwaltung
- 05 — Link-CRUD
- 06 — Drag-and-Drop-Reordering
- 07 — Accent-Color-Picker

## Out of Scope
- Neue fachliche Funktionen — 08 **integriert** bestehende Bausteine, baut keine neuen CRUD-Logiken.
- Die echte öffentliche Route → Spec 09 (teilt sich aber die Preview-Komponente).

## Akzeptanzkriterien
- [x] Split-View-Layout: links Editor, rechts Preview im Phone-Frame (`max-w-[380px]`, `rounded-[2.5rem]`, weicher Rahmen, sticky).
- [x] Preview rendert dieselbe `ProfileCard`-Komponente wie die Public Page (09), gespeist aus dem aktuellen Editor-State.
- [x] Änderungen an Profil/Links/Accent spiegeln sich **sofort** in der Preview (shared State via `PreviewProvider`).
- [x] Responsive: auf Mobile klappt die Preview per Toggle (Bearbeiten/Vorschau) auf (kein Split nebeneinander).
- [x] Design-Regeln durchgängig (Dark Mode, abgestufte Neutrals, weiche Shadows, 150ms ease-out, Hover/Focus).

## Tasks
- [x] Gemeinsame `ProfileCard`-Komponente extrahiert (nutzt `--accent`, Avatar, Name, Bio, Link-Buttons) — von 08 (Preview) und 09 (Public) geteilt.
- [x] Editor-Seite `app/dashboard/page.tsx` als Split-Layout (`components/editor/editor.tsx`); Editor-State zentral im `PreviewProvider`.
- [x] Phone-Frame-Wrapper (CSS) um die Preview.
- [x] Mobile-Toggle (Edit/Preview) via State.
- [x] Visual Verification Loop (browser-use): Desktop-Split, Live-Update, Mobile-Toggle gegen `references/design-analysis.md`.

## Validation
- Profil-/Link-/Accent-Änderung → Preview aktualisiert sofort, ohne Reload.
- Preview-Card ist pixelgleich zur echten Public Page (09) für denselben Datensatz.
- Mobile-Breakpoint: Toggle funktioniert, kein Layout-Bruch.
- Visual Verification: entspricht Design-Analyse (zentrierte Card, rounded-2xl, weiche Shadows, ease-out).

## Relevante Rules/Skills
- `rules/design-system.md` (zentral), `rules/verification.md` (UI-Komponente-Beispiel), `rules/code-conventions.md`.
- `references/design-analysis.md`. Skills: shadcn, frontend-design. browser-use (Pflicht, Visual Loop).

## Status
✅ fertig (verifiziert gemäß `rules/verification.md`)

## Debrief
- **Aufbau:** Geteilte, server-kompatible `ProfileCard` (`src/components/profile/profile-card.tsx`) — zentrierte Card (Avatar → fetter Name → Bio → gefüllte `--accent`-Buttons `rounded-2xl`, weiche Shadow, 150ms ease-out) gemäß `design-analysis.md`; einzige Client-Insel ist `card-avatar.tsx` (Bild-Fallback). Textfarbe auf den Buttons via `accentTextColor()` (`src/lib/color.ts`, WCAG-Luminanz → heller/dunkler Neutral, kein #000/#fff), gebunden als `--accent-contrast`. Editor-Hülle `src/components/editor/editor.tsx`: Split-Grid (`lg:grid-cols-[minmax(0,1fr)_minmax(340px,380px)]`), Phone-Frame (`rounded-[2.5rem]`, weicher Rahmen, sticky), Mobile-Toggle Bearbeiten/Vorschau. Dashboard-Page lädt Profil+Links und rendert nur noch `<Editor>`.
- **State-Architektur:** Statt die verifizierte Logik der drei Werkzeuge (useOptimistic-CRUD, dnd-kit-Reorder+Debounce, Accent) umzubauen, publiziert jede Komponente ihren Live-State per `useEffect` in einen leichten `PreviewProvider` (`src/components/editor/preview-context.tsx`, Default mit No-op-Settern → Komponenten laufen auch ohne Provider). Die `PreviewCard` liest daraus → einseitiger Fluss Editor→Preview, keine Regression an 04–07. Kein Reload, keine neue CRUD-Logik.
- **Verifiziert (browser-use, echter Seed-User):** Desktop-Split (≥1024px, Grid `580px 380px`) mit gefüllter Phone-Frame-Preview. **Live ohne Reload:** Anzeigename `Marlon Stirner→Marlon S.` sofort in der Card; Accent `#6366f1→#e11d48` färbt Buttons sofort um (`rgb(99,102,241)→rgb(225,29,72)`, Textfarbe `#fafafa`); ↑/↓-Reorder spiegelt sich sofort in der Preview-Reihenfolge. Mobile (390px): Split kollabiert, Toggle schaltet Editor↔Preview (`aria-pressed` korrekt, je nur eine Spalte sichtbar). Keine Console-Warnings; Typecheck + Build grün.
- **browser-use-Notiz:** Arbiträre Tailwind-Klassen mit `[]` (`max-w-[600px]`) taugen **nicht** als CSS-Selektor über die CDP-Heredoc-Pipeline → strukturell ankern (z. B. `nav.parentElement`). Responsive testen: `Emulation.setDeviceMetricsOverride` **nach** `new_tab` setzen (sonst greift es nicht auf der neuen Session).
