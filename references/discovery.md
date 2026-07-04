# Discovery (Phase 1)

Konsolidierte Findings aus 4 parallelen Research-Sub-Agents. Jeder Abschnitt: Kern-Erkenntnisse → konkrete Empfehlung für unser MVP. Offene Entscheidungen sind für die Sparringssession (Phase 2) markiert mit **[→ Sparring]**.

Stand: 2026-07-02. Quellen jeweils am Abschnittsende.

---

## 1. UX-Patterns bei Linktree-Alternativen

**Wichtige Aktualität:** Bento.me wurde von Linktree übernommen und am **13.02.2026 abgeschaltet** (Redirect auf Linktree, Daten gelöscht). Bento bleibt UX-Referenz, ist aber kein Live-Ziel mehr → für die Phase-3-Live-Exploration ersetzen wir es durch ein zusätzliches reales Profil. Analytics, Custom-Domains, Video-Backgrounds sind bei allen Anbietern Paid-Features und ohnehin out of scope.

### URL-Struktur
- Durchgängiger Consumer-Standard: **flacher Pfad am Root** — `linktr.ee/username`, `beacons.ai/username`, `linko.me/username`. Kein `/u/`, kein `/p/`.
- Subdomains/Custom-Domains sind ausschließlich Paid-/Business-Features.
- Username = URL; Linktree lässt den Username nach Sign-Up nicht mehr ändern.
- **Empfehlung:** `/[username]` direkt am Root (`app/[username]/page.tsx`), **kein `/u/`-Präfix**. Reservierte Slugs blacklisten. Username-Änderung im MVP weglassen oder simpel zulassen. **[→ Sparring]** — weicht vom ursprünglichen Kickoff-Plan `/u/<username>` ab.

### Editor-Layout
- **Split-View mit Live-Preview ist De-facto-Standard** (Editor links, Live-Preview rechts, auf Mobile ausklappbar). Preview oft als Phone-Frame-Mockup.
- Beacons = feature-reicher Block-WYSIWYG → für Einsteiger überladen (Anti-Pattern). Bento = Tile-/Bento-Grid → visuell stark, aber hoher Bauaufwand (Grid-Engine, Resize, Collision).
- **Empfehlung:** Split-View + Live-Preview übernehmen (shared React-State → Preview rendert dieselben Daten). Phone-Frame optional als simpler CSS-Rahmen. **Bento-Grid und Beacons-Feature-Fülle bewusst weglassen** — schlichte vertikale Link-Liste.

### Accent-Color / Theming
- Linktree Free-Tier: nur Hintergrundfarbe. Custom-Theme mit granularen Reglern (Text/Button/Header) ist Pro.
- **Empfehlung:** **Preset-Paletten statt freiem Color-Picker** (4–6 kuratierte Swatches). Deckt ~90 % ab, verhindert unlesbare Kontraste, trivial umzusetzen (`accent_color` + CSS-Variable). Getrennte Text-/Button-Farben weglassen. **[→ Sparring]** — Preset-Liste vs. freier Picker.

### Onboarding
- **Linktree fragt Username direkt im Sign-Up ab** (E-Mail + Username + Passwort in einem Schritt), danach kurzer Wizard (Business-Name, Kategorien, Plan) → Editor.
- Empty-State: prominenter „+ Add link"-Button als primärer CTA.
- **Empfehlung:** **Username im Sign-Up** (kein separater Wizard, keine Kategorien/Plan-Screens) → direkt in den Editor. Empty-State: zentrierter „+ Ersten Link hinzufügen"-Button + kurzer Hinweistext. Username-Uniqueness serverseitig (DB-Constraint + freundliche Fehlermeldung). **[→ Sparring]** — Username im Sign-Up-Form vs. separater Onboarding-Screen.

### Link-Verwaltung
- Drag-and-Drop-Reordering ist universeller Standard. Add via „+" → Card mit Titel + URL, Edit inline, Delete pro Card.
- Free-Tools = simple URL-Links; Embeds/Widgets sind das Paid-/Differenzierungs-Feature (großer Scope-Fresser).
- **Empfehlung:** Nur **URL-Links** (Titel + URL, optional `active`-Toggle). Drag-and-Drop-Reordering, Reihenfolge als `position`-Integer-Spalte, gebündeltes Update. **Embeds komplett weglassen.**

**Top-3 für uns:** (1) Split-View Editor + Live-Preview als Herzstück. (2) Username im Sign-Up + flacher Root-Pfad `/[username]` mit reservierten Slugs. (3) Reduzieren, wo die großen Anbieter Paid-Komplexität haben: Preset-Accent statt Picker, nur Titel+URL-Links.

*Quellen:* Linktree Help (Design/Live-Preview, erster Link), Beacons-vs-Linktree-Vergleich (Jotform), Bento-Shutdown (podmu), linko.me, Link-in-Bio-SEO (liinks.co).

---

## 2. Supabase Email+Passwort-Auth in Next.js 15 (App Router)

Recherchiert via **Context7 MCP** — Quellen: `/supabase/ssr` (API-Referenz) + `/websites/supabase` (offizielle Docs). Kein Fallback nötig.

**Zwei aktuelle Verschiebungen:**
1. Next.js hat `middleware.ts` in neueren Versionen zu **`proxy.ts`** umbenannt (`export async function proxy`). `middleware.ts` mit `export function middleware` funktioniert weiter — inhaltlich identisch. → Beim Bau gegen die installierte Version prüfen.
2. Docs bewegen sich zu `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` statt `...ANON_KEY`. `ANON_KEY` bleibt gültig. → Eine Konvention wählen und durchziehen.

### Package-Setup
- Nur **`@supabase/ssr` + `@supabase/supabase-js`**. **Nicht** `@supabase/auth-helpers-nextjs` (deprecated).
- **Browser-Client** (`lib/supabase/client.ts`): `createBrowserClient(...)`, synchron — für Client Components.
- **Server-Client** (`lib/supabase/server.ts`): `createServerClient(...)`, **`async`**, `const cookieStore = await cookies()` (in Next.js 15 ist `cookies()` async). Cookie-Interface: **`getAll` / `setAll`** (nicht mehr `get/set/remove`). `setAll` in `try/catch` (Schreibversuch aus Server Components wirft → schlucken; echter Refresh passiert in der Middleware).
- **Fehler:** Client global cachen (verboten — pro Request neu erstellen); `cookies()` ohne `await`; altes `get/set/remove`-Interface.

### Middleware / Proxy (Session-Refresh)
- **Warum:** Server Components können keine Cookies schreiben; ohne Middleware laufen Access-Tokens ab → sporadische Logouts. Middleware refresht Token und schreibt Cookies an `request` (für Reads im selben Request) **und** `response` (für den Browser).
- Helper `updateSession` in `lib/supabase/middleware.ts` + Root `middleware.ts` mit `config.matcher` (statische Assets ausschließen).
- **Kritische Fehler (Docs betonen sie):** (a) **Kein Code zwischen `createServerClient` und `getUser()`** — sonst schwer debugbare Zufalls-Logouts. (b) `supabaseResponse` unverändert zurückgeben (Cookies nicht verlieren).

### Server Actions (Sign-Up / Sign-In / Sign-Out)
- `'use server'`, dann `supabase.auth.signUp` / `signInWithPassword` / `signOut`, danach `revalidatePath('/', 'layout')` + `redirect(...)`.
- Verdrahtung via `formAction={login}` am Button (kein Client-JS nötig).
- **Fehler:** `redirect()` in `try/catch` (wirft intern eine spezielle Exception → wird verschluckt); `revalidatePath` vergessen (veraltete Auth-UI). Bei aktivem „Confirm email" liefert `signUp` **keine Session** bis Bestätigung.

### Cookie-Handling
- **Server Components:** Cookies **lesen** ok, **schreiben** nicht (daher `try/catch`).
- **Route Handlers + Server Actions:** dürfen Cookies **schreiben** → hier greift `setAll` real. Email-Confirm-Callback ist ein Route Handler.
- Dieselbe `createClient()`-Server-Factory in allen drei Kontexten verwenden.

### Passwort-Anforderungen
- **Default: min. 6 Zeichen.** Konfigurierbar im Dashboard (Länge, Zeichenklassen, optional „Leaked Password Protection"). Server-seitig zusätzlich validieren; Fehlermeldungen benutzerfreundlich (nicht `redirect('/error')`).

### RLS-Zusammenspiel (kritisch)
- Policies mit `auth.uid() = user_id` (`using` + `with check`). RLS ist die eigentliche Sicherheitsschicht.
- **`getUser()` vs. `getSession()`:** `getUser()` kontaktiert den Auth-Server und **verifiziert** das JWT → **für alle Autorisierungs-Checks**. `getSession()` liest nur ungeprüft aus Cookies → **nie für Authz**. `getClaims()` = moderne, lokal verifizierende Alternative im Middleware-Refresh.

**Empfehlungen:** Nur `@supabase/ssr`; drei Dateien (`client.ts`, `server.ts`, `middleware.ts`) + Root-`middleware.ts` von Anfang an; konsequent `getUser()`; Auth als Server Actions; RLS auf allen User-Tabellen; Env-Var-Konvention früh festlegen; für die MVP-Demo „Confirm email" aus (Preflight-Punkt 2).

*Quellen:* Context7 `/supabase/ssr`, `/websites/supabase` (Next.js Server-Side Auth Guide, Server-Actions-Tutorial, auth-helpers→ssr-Migration).

---

## 3. Sicheres Theming für user-customizable Landing Pages

Unser gesetzter Ansatz (statische Tokens aus tweakcn in `globals.css`; pro User nur eine Accent-Color; Hex-Regex `/^#[0-9a-f]{6}$/i`; nur als CSS-Variable rendern) ist laut Recherche **der Goldstandard**. Zwei präzise Zusatz-Erkenntnisse:

### Speicherung
- **Eine Text-Spalte mit Hex-String**, nicht separate RGB-Integer. Postgres-`CHECK`-Constraint als dritte Verteidigungslinie.
- **Wichtig:** Postgres kennt **kein `/i`-Flag** → case-insensitive über `~*`. Anker `^…$` zwingend.
- `DEFAULT` auf sichere Fallback-Farbe. **Achtung Design-Regel:** kein reines `#000000` als Default (kollidiert mit „keine harten #000/#fff") → abgestufter Neutral-/Accent-Wert.

### Sicheres Rendern (die zentrale Nuance)
- Client-seitig setzt React CSS-Custom-Properties via `element.style.setProperty` → „Safe Sink", kein Ausbruch.
- **Server-seitig (SSR/RSC)** serialisiert React das Style-Objekt zu `style="--accent:VALUE"`. React HTML-escaped Attributwerte, **aber** ein `;` im Wert erzeugt eine **zweite CSS-Deklaration**: `#fff;background:url(https://evil/x.png)` → CSS-Injection (Tracking/Exfiltration, kein Script-XSS). **Genau das verhindert die strikte Hex-Regex** — die gefährlichen Zeichen (`;`, Leerzeichen, `url`, `}`, `<`, `/`) kommen gar nicht durch. Whitelist schlägt Escaping.
- **Realer Vorfall:** Stored-XSS in ApostropheCMS (GHSA-97v6-998m-fp4g) — Farbwert landete als String in einem `<style>`-Block, Payload schloss `</style>` und injizierte HTML.

### Server- vs. Client-Component
- Public-Page bleibt **Server Component** (lädt Profil ohnehin serverseitig, Farbe statisch pro Page). CSS-Variable via React-Style-**Objekt** auf einem **Page-Wrapper** (nicht `<html>`/Root-Layout → sauberer Scope). Kein `"use client"`, kein State.

### Doppelte/dreifache Validierung
1. **Client (Form):** `pattern`/Regex → nur UX-Feedback.
2. **Server Action:** Regex vor DB-Write → **die eigentliche Sicherheitsgrenze**.
3. **DB CHECK-Constraint:** Integritäts-Netz.
4. Optional: erneut beim Rendern (`isHexColor()`, defense in depth).
- Regex **einmal** in `lib/validation.ts` definieren, in Form + Server Action importieren; DB-Constraint spiegelt dieselbe Regel.

### Feature-Umfang
- **Accent-Color reicht fürs MVP** (max. Personalisierungswert bei min. Angriffsfläche). Später risikoarm: Theme-/Font-/Button-Auswahl **nur als feste Enum-Whitelist**. **Bewusst draußen:** freies Custom-CSS, Background-URLs, Font-URLs, rgba/hsl/named colors (erweitern die Angriffsfläche).

**Do-NOT-Liste:** kein Farbwert in `<style>`-Blöcke; kein `dangerouslySetInnerHTML`; kein roher style-String; Regex-Anker nie weglassen; nie nur client-seitig validieren; `--accent` nicht in `background`/`url()`-Kontexten konsumieren; nie CSS durchwinken nur weil es mit `--` beginnt.

**Referenz-Skizze:**
```sql
alter table profiles
  add column accent_color text not null default '#6366f1'  -- abgestufter Default, kein #000
  constraint accent_color_hex_chk check (accent_color ~* '^#[0-9a-f]{6}$');
```
```ts
// lib/validation.ts
const HEX = /^#[0-9a-f]{6}$/i;
export const isHexColor = (v: unknown): v is string => typeof v === 'string' && HEX.test(v);
```
```tsx
// app/[username]/page.tsx (Server Component)
const color = isHexColor(profile.accent_color) ? profile.accent_color : '#6366f1';
return <div style={{ ['--accent' as string]: color }}>…</div>;
```

*Quellen:* GHSA-97v6-998m-fp4g (ApostropheCMS Stored-XSS), OWASP XSS-/CSS-Injection Cheat Sheets, „Beyond XSS: CSS Injection", Postgres-CHECK-Constraints (xata.io), Next.js CSS-in-JS Docs.

---

## 4. Drag-and-Drop-Libraries für React 19

**Hinweis:** `framer-motion` heißt seit Ende 2024 **`motion`** (Import `motion/react`, API identisch). dnd-kit hat zwei Generationen — nur das stabile Klassik-Paket (`@dnd-kit/core` + `/sortable`) ist MVP-tauglich; `@dnd-kit/react` v0.x ist noch experimentell.

| Kriterium | **Motion `Reorder`** | **dnd-kit (Klassik)** |
|---|---|---|
| React 19 (2026) | Frühere Inkompat. gelöst (v11.11+/v12), läuft sauber | Peer `>=16.8`, läuft problemlos |
| Mobile/Touch | Pointer Events, out-of-the-box; Gotcha Scroll-vs-Drag (`touch-action`/Handle) | Braucht explizite Sensor-Config (`activationConstraint`) |
| DX/Einsteiger | **Sehr niedrig** (`Reorder.Group`/`Item`, `values`+`onReorder`) | Mehr Boilerplate (`DndContext`+`SortableContext`+Sensoren+`useSortable`+`arrayMove`) |
| Persist-Integration | **Ideal:** `onReorder` liefert fertig sortiertes Array | `onDragEnd` liefert nur IDs → `arrayMove` selbst |
| Bundle | Bereits im Stack → **0 kB extra** | +~15–20 kB gzip |
| Accessibility | **Schwach:** pointer-only, kein Keyboard/ARIA | **Stark:** `KeyboardSensor`, ARIA-Announcements |

### Empfehlung: **Motion `Reorder`** fürs MVP
- **Null Zusatz-Dependency & 0 kB** (motion ist schon im Stack); dnd-kit wäre ~15–20 kB extra für ein Feature, das Reorder nativ kann.
- **Minimaler Code** passend zu Einsteiger-Kontext + striktem MVP-Scope.
- **`onReorder` passt exakt aufs Persist-Modell** (fertiges Array → `position`-Werte → Supabase).
- Use-Case = Reorders Kernfall: eine vertikale Liste, `axis="y"`, Persistenz. Keine dnd-kit-Stärken (Multi-Container/Cross-List) nötig.
- **Einzige Kröte: Accessibility** (kein Keyboard-Reordering). Pragmatischer Kompromiss: kleine **„↑/↓"-Buttons** pro Link als accessibler Fallback (nutzen dieselbe Persist-Funktion). dnd-kit nur, falls barrierefreies Keyboard-Reordering harte Anforderung wird. **[→ Sparring]** — Motion Reorder (+ ↑/↓-Fallback) bestätigen vs. dnd-kit.

> **Widerspruch zwischen den Reports notiert:** Der UX-Agent (#1) empfahl beiläufig `@dnd-kit`, der dedizierte DnD-Agent (#4) empfiehlt begründet **Motion Reorder**. Da wir Motion ohnehin im Stack haben und der Use-Case simpel ist, folgen wir #4 — final in der Sparringssession bestätigen.

```tsx
'use client'
import { Reorder } from 'motion/react'
import { useState } from 'react'

export function LinkList({ initial }: { initial: Link[] }) {
  const [links, setLinks] = useState(initial)
  async function handleReorder(newOrder: Link[]) {
    setLinks(newOrder)            // optimistisches UI-Update
    await persistOrder(newOrder)  // neue Reihenfolge → Supabase (debouncen!)
  }
  return (
    <Reorder.Group axis="y" values={links} onReorder={handleReorder}>
      {links.map((l) => <Reorder.Item key={l.id} value={l}>{l.label}</Reorder.Item>)}
    </Reorder.Group>
  )
}
// position aus Array-Index neu ableiten, nicht alte Werte verschieben
```

**Gotchas:** `key={id}` **und** `value={obj}` müssen matchen; ganze Objekte als `value` (nicht nur IDs); gezogenes Item braucht `position: relative`; Mobile: `touch-action: pan-y` oder Drag-Handle via `useDragControls`; `position` immer aus neuem Index ableiten; optimistisch updaten + bei Fehler zurückrollen; Persist-Calls **debouncen/batchen** (Free-Tier schonen); Import `motion/react`, nicht `framer-motion`.

*Quellen:* Motion Reorder Docs + React-19-Upgrade-Guide, Issue #2668 (gelöst), dnd-kit Docs/Legacy-Sortable, dnd-kit Issue #1564, npmtrends, pkgpulse DnD-Guide 2026.

---

## Zusammenfassung offener Entscheidungen für die Sparringssession

- URL-Struktur: `/[username]` (Root, empfohlen) vs. Kickoff-Plan `/u/<username>`.
- Username-Claim: im Sign-Up-Form (empfohlen) vs. separater Onboarding-Screen.
- Accent-Color: Preset-Liste (empfohlen) vs. freier Color-Picker.
- Drag-and-Drop: Motion Reorder + ↑/↓-Fallback (empfohlen) vs. dnd-kit.
- Login ohne Username / Public-Page bei unbekanntem Username / reservierte Slugs — offen, in Runde 1/2 klären.
