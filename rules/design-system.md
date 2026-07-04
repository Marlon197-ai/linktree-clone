# Design-System

Ziel-Niveau: Bento.me, Cal.com, Linear, Raycast, Vercel, Arc Browser, Framer.
Nicht: Default-Bootstrap, Default-shadcn-Demo, generische Link-Listen.

## Harte Regeln
- **Dark Mode von Anfang an** — nicht als Nachgedanke nachgerüstet.
- **Keine flachen Farben** — immer Gradients, Abstufungen, Layering.
- **Keine harten `#000`/`#fff`** — abgestufte Neutrals (z. B. `zinc-950` statt `black`).
- **Hover- und Focus-State auf jedem interaktiven Element** — kein Element ohne sichtbares Feedback.
- **Smooth Transitions** — mindestens 150ms, `ease-out`.
- **`rounded-2xl` als Default** — keine rechteckigen Cards.
- **Weiche, mehrschichtige Shadows** — nicht die shadcn-Default-Schatten unverändert übernehmen.

## Theming-Architektur (zweistufig)
1. **Ebene 1 — globale Design-Tokens**: aus [tweakcn.com](https://tweakcn.com) visuell gebaut, als CSS-Variablen in `src/app/globals.css` exportiert (`--background`, `--foreground`, `--radius`, `--shadow-*` etc.). Single Source of Truth, statisch.
2. **Ebene 2 — per-User-Accent**: nur `--accent` wird pro Public-Page (`/u/<username>`) dynamisch überschrieben, als CSS-Variable auf `<html>` oder Layout-Wrapper. Alles andere bleibt statisch aus tweakcn.

## Sicherheit bei Accent-Color
- Validierung als 6-stelliger Hex-String: `/^#[0-9a-f]{6}$/i`.
- Niemals als raw CSS, Style-String oder Inline-Expression akzeptieren.
- Rendering nur als CSS-Variable (`--accent: #rrggbb`), nicht als Style-Injektion.
- Validation **client-side** (Form) UND **server-side** (Server Action / vor DB-Insert).
