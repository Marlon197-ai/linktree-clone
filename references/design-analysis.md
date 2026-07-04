# Design-Analyse (Phase 3)

Live-Exploration via browser-use (headed Chrome, CDP). Analysiert: Linktree-Marketing + 3 echte Linktree-Profile (Spotify, Red Bull, Nike) + Beacons-Marketing. Extrahiert wurden echte CSS-Tokens (`getComputedStyle`) plus visuelle Analyse der Screenshots.

Hinweis: **Bento.me ist seit 13.02.2026 abgeschaltet** (von Linktree übernommen) → als Live-Ziel entfallen, durch ein drittes reales Profil ersetzt.

Screenshots liegen in `references/inspiration/`:
`01-linktree-home.png`, `02-linktree-spotify.png`, `03-linktree-redbull.png`, `04-linktree-nike.png`, `05-beacons-home.png`.

Alle Werte unten sind **gemessen**, nicht geschätzt. RGB → Hex zur besseren Lesbarkeit.

---

## 1. Farbpaletten

### Linktree (Marketing + System)
- **Neutrals statt Schwarz:** Haupttext `rgb(30,35,48)` = **#1E2330** (dunkles Navy, *kein* reines Schwarz) auf Weiß `#FFFFFF`. Bestätigt unsere Regel „keine harten #000/#fff".
- **Accent-Farben (Marke):** Lime `rgb(210,232,35)` = **#D2E823**, Forest-Green `rgb(37,79,26)` = **#254F1A**. Kräftig, sättigungsstark, als Flächen für CTAs.
- Sekundär-Button neutral: `rgb(239,240,236)` = **#EFF0EC** (fast-weißes Warm-Grau).

### Reale Profile — das Kernmuster: neutrale Basis + EINE Accent-Farbe
- **Spotify:** neutrale weiße Card auf hellgrauem Seitenhintergrund; **Buttons in Spotify-Grün ≈ #3BD75F** mit dunklem Text. Der Accent lebt ausschließlich in den Buttons.
- **Nike:** neutrale Basis, Buttons/Text in Schwarz-Weiß — minimalistisch, ein „Accent" = Schwarz.
- **Red Bull:** Vollbild-Foto-Hintergrund + dunkler Gradient-Overlay; **Ghost-Buttons** (transparent, dünner heller Rand, weißer Text).

**→ Für uns:** Genau unser Zwei-Ebenen-Modell in freier Wildbahn bestätigt — **statische neutrale Tokens (aus tweakcn) + genau eine dynamische `--accent` pro User**, die nur die Buttons/Interaktions-Akzente einfärbt. Base-Card, Text, Spacing bleiben stabil. Kein Grund für mehr Farbfreiheit im MVP.

---

## 2. Typography

- **Linktree:** eigene Schrift `linksans` / `"Link Sans Product"` (custom Sans-Serif). H1 riesig & fett: **88px / font-weight 800**. Body 16px.
- **Profile:** Name zentriert, fett (~24–28px, weight 700), darunter optional Bio; Button-Label **16px / weight 400–500**, zentriert.
- **Beacons/Nike:** System-Font-Stack (`-apple-system, BlinkMacSystemFont, "Segoe UI"…`) bzw. Roboto — d.h. Profile setzen auf klare, gut lesbare Sans-Serifs, keine Verspieltheit.

**→ Für uns:** Eine moderne Sans (unser tweakcn-Font, z.B. Geist/Inter-artig). Hierarchie: großer fetter Profilname (zentriert), zurückgenommene Bio, gleichmäßige 16px-Button-Labels mit medium weight. Auf der Marketing-/Landing-Ebene darf ein großer, fetter Display-Titel (Weight 700–800) für „hochwertig" sorgen.

---

## 3. Spacing & Layout

- **Kanonisches Link-in-Bio-Layout:** **zentrierte Ein-Spalten-Card, max-width ≈ 560–600px**, mittig auf dem Viewport, großzügiger Seitenrand.
- **Vertikaler Aufbau (von oben):** Header-Icons (Menü/Share) → Avatar-Kreis (zentriert, ~96px) → Name → (Bio) → gestapelte Vollbreiten-Buttons.
- **Button-Rhythmus:** volle Card-Breite, gleichmäßiger vertikaler Gap (~12–16px), konsistente Button-Höhe (~56–64px) mit reichlich Innenabstand.
- **Mobile-first:** Alles ist für schmale Viewports gebaut; auf Desktop einfach zentrierte schmale Spalte + evtl. „View on mobile"-QR.

**→ Für uns:**
- **Public Page:** zentrierte Spalte `max-w-[600px]`, `px` Seitenrand, Avatar-Kreis + zentrierter Name/Bio, darunter `flex-col gap-3` Vollbreiten-Buttons. `rounded-2xl` als Default (Regel), Button-Höhe großzügig.
- **Editor (Split-View):** links Formular/Liste, rechts genau diese Public-Card als Live-Preview im **Phone-Frame** (`max-w-[380px]`, `rounded-[2.5rem]`, weicher Rahmen).

---

## 4. Motion

- **Gemessene Transition (Linktree-Buttons):** `background-color 0.15s cubic-bezier(0, 0, 0.2, 1)` → **exakt 150ms ease-out**. Deckt sich 1:1 mit unserer Design-Regel (min. 150ms ease-out).
- Interaktion primär über **Hover-/Press-Farbwechsel** der Buttons; dezent, kein Overacting.
- Beacons-Marketing nutzt größere Motion (Scroll-Animationen), aber die *Profile* bleiben ruhig.

**→ Für uns:** `transition-colors duration-150 ease-out` als Basis auf allen interaktiven Elementen; zusätzlich sanftes `hover:` (leichte Aufhellung/Abdunklung des Accents) + `active:scale-[0.98]` für Press-Feedback. Für Reorder/Enter: Framer Motion Layout-Animationen dezent (aber DnD = dnd-kit laut Entscheidung; Motion nur für Micro-Interactions/Enter-Transitions). Keine lauten Effekte auf der Public Page.

---

## 5. Button-Patterns (zwei Grundtypen)

| Typ | Wo gesehen | Style | Wann |
|---|---|---|---|
| **Filled** | Spotify (grün), Linktree-CTAs | Accent als `background`, kontrastreicher Text, `rounded` bis pill | Default für unsere Link-Buttons |
| **Ghost/Outline** | Red Bull (über Bild) | transparent, dünner Rand, heller Text | Alternative bei Bild-Hintergründen (bei uns nicht MVP-relevant) |

- Radien in freier Wildbahn: von `8px` (soft) bis `9999px` (pill). Unsere Regel: **`rounded-2xl` Default** (moderner „soft"-Look, zwischen den Extremen) — bewusst nicht pill, das wirkt gefälliger/premium (Linear/Vercel-Niveau).
- Kein/kaum `box-shadow` bei Linktree-Buttons (flach). **Wir weichen hier bewusst ab** (Design-Regel „weiche mehrschichtige Shadows") → subtile Layer-Shadows für mehr Tiefe, das hebt uns vom flachen Default-Look ab.

**→ Für uns:** Gefüllter Link-Button in `--accent`, `rounded-2xl`, weiche mehrschichtige Shadow, `hover`/`active`-States, 150ms ease-out. Text-Kontrast zum Accent server-/clientseitig nicht erzwungen (Accent ist frei wählbar), aber Default-Presets kontrastsicher gestalten.

---

## 6. Abgrenzung — was wir NICHT übernehmen

- **Kein Foto-Vollbild-Hintergrund** (Red Bull) — out of scope (kein Background-Upload), und Ghost-Buttons brauchen wir dadurch nicht.
- **Keine flachen, schattenlosen Buttons** wie Linktree — wir setzen bewusst auf Tiefe/Layering (unsere Regel).
- **Kein Beacons-artiger Feature-Wust** — schlichte vertikale Liste.
- **Kein Pill-Radius als Default** — `rounded-2xl` wirkt hochwertiger für unseren Ziel-Look (Linear/Raycast/Vercel).

---

## 7. Konkrete Übernahme für unsere Specs

1. **Public Page (`app/[username]`):** zentrierte Card `max-w-[600px]`, Avatar-Kreis + zentrierter fetter Name + Bio, `flex-col gap-3` gefüllte `--accent`-Buttons (`rounded-2xl`, weiche Shadow, 150ms ease-out Hover/Active). Dark Mode als Default (unsere Regel; Linktree-Profile sind hell — wir differenzieren uns hier bewusst premium-dunkel).
2. **Editor:** Split-View — links Link-CRUD + Profil-Form + Accent-Picker, rechts Live-Preview der Public-Card im Phone-Frame. State-driven, kein Reload.
3. **Theming:** neutrale tweakcn-Tokens statisch + eine `--accent` dynamisch (nur Buttons/Akzente). Bestätigt durch Spotify/Nike.
4. **Motion:** `transition-colors duration-150 ease-out` überall; `active:scale-[0.98]`; dezente Enter-Animationen.
5. **Typo:** moderne Sans, großer fetter Profilname, 16px medium Button-Labels.

*Aspirationales Qualitätsniveau fürs App-Chrome (Dashboard/Editor):* Linear, Cal.com, Vercel, Raycast — abgestufte dunkle Neutrals, weiche Layer-Shadows, ruhige Motion. Nicht Gegenstand der Live-Exploration (das sind keine Link-in-Bio-Tools), aber der visuelle Maßstab laut Design-Anforderungen.

---

*Methodik-Notiz:* browser-use läuft hier gegen eine dedizierte Debug-Chrome-Instanz (Port 9222, eigenes Profil). Dieselbe Instanz nutzen wir später in den Build-Loops für die Visual-Verification (3–4 Iterationen/Komponente).
