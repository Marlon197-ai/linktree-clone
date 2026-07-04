# Guidelines

Architektur-Entscheidungen, die vom Naheliegenden abweichen oder Alternativen ausgeschlossen haben. Format: Kontext / Entscheidung / Warum / Alternativen.

---

## 001 — Stack-Entscheidung

**Kontext:** Kurs-/Demo-Projekt für Einsteiger ins Agentic Coding, Fokus auf schnellen End-to-End-Aufbau ohne Infrastruktur-Overhead, alles auf Free-Tiers.

**Entscheidung:** Next.js 15+ (App Router) + Supabase (Postgres + Auth + RLS) + Vercel + npm, kein separater Backend-Service.

**Warum:** Next.js API Routes/Server Actions decken den nötigen Backend-Bedarf (Auth-Server-Actions, Link-CRUD) vollständig ab — ein separates Backend wäre zusätzliche Komplexität ohne Mehrwert für den Scope. Supabase liefert Auth + Postgres + Row Level Security aus einer Hand, kostenlos, ohne Kreditkarte. Vercel ist die natürliche Deployment-Plattform für Next.js (Hobby-Tier kostenlos für nicht-kommerzielle Projekte).

**Alternativen:**
- Separates Node/Express-Backend — verworfen, unnötige Trennung für diesen Scope.
- Auth0/Clerk statt Supabase Auth — verworfen, würde einen zweiten Anbieter neben der DB einführen; Supabase deckt beides ab.
- Netlify statt Vercel — möglich, aber Vercel hat die engste Next.js-Integration (gleicher Hersteller).

---

## 002 — URL-Struktur der öffentlichen Profile

**Kontext:** Öffentliche Landing-Page pro User. Kickoff-Prompt schlug `/u/<username>` vor; Discovery zeigte den Marktstandard.

**Entscheidung:** Flacher Root-Pfad **`/<username>`** (`app/[username]/page.tsx`), kein `/u/`-Präfix.

**Warum:** Alle Consumer-Tools (Linktree, Beacons, linko.bio) nutzen den flachen Root-Pfad — kürzer, einprägsamer, erwartungskonform. Passt außerdem zur Claim-Seite (Entscheidung 006): ein unbekannter Root-Slug ist direkt ein „freier Name".

**Alternativen:**
- `/u/<username>` (Kickoff-Vorschlag) — verworfen: längere URL, untypisch. Vorteil (sauberer Namespace) wird durch eine Reserved-Slug-Blacklist (Entscheidung 003) aufgefangen.
- Subdomain `username.app.com` — verworfen: Paid-/Enterprise-Muster, im Free-Tier zu komplex.

---

## 003 — Username-Claim im Sign-Up + Reserved Slugs

**Kontext:** Username = öffentliche URL. Muss eindeutig sein und darf nicht mit App-Routen kollidieren (wegen Root-Pfad, Entscheidung 002).

**Entscheidung:** Username wird **direkt im Sign-Up-Form** abgefragt (E-Mail + Passwort + Username in einem Schritt), Eindeutigkeit über DB-`unique`-Constraint. Eine **Reserved-Slug-Blacklist** verhindert Kollisionen: `admin, root, api, auth, login, logout, signup, signin, dashboard, settings, account, profile, u, app, www, static, public, assets, favicon.ico` + Next.js-intern (`_next`).

**Warum:** Jeder User hat sofort einen Username → kein „leeres" Profil, kein Forced-Onboarding-Redirect nötig, eine Flow-Stufe weniger. Blacklist ist nötig, weil bei Root-Pfad ein Username sonst eine echte App-Route überschreiben könnte.

**Alternativen:**
- Separater Onboarding-Screen nach Sign-Up — verworfen: ein Klick/Screen mehr, User kann kurzzeitig ohne Username existieren (bräuchte Redirect-Sonderlogik).

---

## 004 — Drag-and-Drop mit dnd-kit

**Kontext:** Links per Drag-and-Drop neu ordnen (`position`-Persistenz). Framer Motion (`motion`) ist ohnehin im Stack.

**Entscheidung:** **dnd-kit** (`@dnd-kit/core` + `@dnd-kit/sortable`, stabiles Klassik-Paket — nicht das experimentelle `@dnd-kit/react` v0.x). Ergänzend ↑/↓-Buttons als Keyboard-Fallback.

**Warum:** Nutzer-Entscheidung mit Fokus auf **Accessibility** — dnd-kit bringt Keyboard-Reordering (`KeyboardSensor`) und ARIA-Announcements out-of-the-box, Motion Reorder ist pointer-only. Der Trade-off (+~15–20 kB, mehr Boilerplate) wird für Barrierefreiheit bewusst akzeptiert.

**Alternativen:**
- Motion `Reorder` — technisch ausreichend, 0 kB extra (schon im Stack), aber keine Keyboard-A11y. In der Sparringssession zugunsten dnd-kit verworfen.

---

## 005 — Accent-Color: freier Hex-Picker, dreifach validiert

**Kontext:** Per-User-Accent (Entscheidung Theming). Sicherheit: user-Input, der zu CSS wird → XSS-/CSS-Injection-Risiko.

**Entscheidung:** **Freier Color-Picker**, begrenzt auf 6-stelliges Hex `#rrggbb` (kein Alpha/rgba/hsl/named). Validierung dreifach mit einer geteilten Regex `/^#[0-9a-f]{6}$/i`: Client-Form (UX) → Server Action (Sicherheitsgrenze) → DB-CHECK (`accent_color ~* '^#[0-9a-f]{6}$'`, bereits im Schema). Rendering **ausschließlich** als CSS-Variable über Reacts Style-**Objekt** auf einem Page-Wrapper — nie `<style>`-String, nie `dangerouslySetInnerHTML`.

**Warum:** Nutzer wollte volle Farbfreiheit. Die strikte Hex-Whitelist (mit Ankern `^…$`) macht CSS-Injection strukturell unmöglich (kein `;`, kein `url()`, kein `</style>` möglich) — Whitelist schlägt Escaping. Realer Präzedenzfall: Stored-XSS via CSS-Custom-Property in ApostropheCMS (GHSA-97v6-998m-fp4g).

**Alternativen:**
- Preset-Palette (empfohlen) — sicherer/simpler, aber vom Nutzer zugunsten voller Freiheit verworfen.
- rgba/Alpha erlauben — verworfen: vergrößert die Regex und Angriffsfläche ohne MVP-Mehrwert.

**Nachtrag (Spec 07):** Umgesetzt als `isHexColor()`/`validateAccentColor()`/`ACCENT_FALLBACK` in `lib/validation.ts`, Server Action `updateAccent` (getrennt von `updateProfile`), Client `components/profile/accent-color-picker.tsx` (nativer `<input type="color">` + synchronisiertes Hex-Feld, Submit über verstecktes controlled `accent_color`-Feld → nie clientseitig ungültig). Vorschau/Rendering strikt über `style={{ "--accent": color }}` + `bg-[var(--accent)]` (React-Objekt = Safe Sink) — das gleiche Muster erbt Spec 09 für die Public Page.

---

## 006 — Unbekannter Username → Claim-Seite

**Kontext:** Aufruf von `/<username>` für einen nicht existierenden Namen.

**Entscheidung:** Statt schlichter 404 eine **Claim-Seite** („Dieser Name ist noch frei — jetzt sichern") mit CTA zum Sign-Up (Username vorbelegt).

**Warum:** Nutzer-Entscheidung — netter Wachstums-Hook. Kostet etwas Extra-Logik (freien vs. vergebenen Slug unterscheiden, reservierte Slugs gesondert behandeln).

**Alternativen:**
- Reine 404-Seite — simpler, aber verschenkt den Akquise-Moment. Verworfen.

---

## 007 — Editor als Split-View mit Live-Preview

**Kontext:** Dashboard zum Link-/Profil-Verwalten.

**Entscheidung:** **Split-View** — links Editor (Link-CRUD, Profil-Form, Accent-Picker), rechts eine live mitlaufende Vorschau der Public-Card im **Phone-Frame**. State-driven (dieselben Daten wie die Public Page), kein Reload. Auf Mobile klappt die Preview per Toggle auf.

**Warum:** De-facto-Standard bei Linktree (Design-Analyse bestätigt), zentrale UX-Erwartung, mit shared React-State günstig zu bauen (Editor-State → Preview-Komponente rendert dieselben Daten wie `/<username>`).

**Alternativen:**
- Toggle Edit/Preview — simpler/mobile-first, aber kein gleichzeitiges Sehen. Verworfen (auf Mobile aber genau dieser Toggle, da kein Nebeneinander passt).
- Nur Editor, Vorschau = echte Profilseite im neuen Tab — am simpelsten, aber unkomfortabel. Verworfen.

**Nachtrag (Spec 08) — Preview-State als einseitiger „Mirror-up" statt Lift:** Die Live-Preview braucht den aktuellen Editor-Zustand, aber die drei Werkzeuge (04/05/06/07) tragen bereits nicht-triviale, verifizierte Logik (React-19 `useOptimistic`-CRUD, dnd-kit-Reorder mit Debounce/`pendingOrder`-Overlay, Accent). Statt diesen State in einen gemeinsamen Store zu **heben** (Risiko: Regression an geprüftem Verhalten), publiziert jede Komponente ihren lokalen Live-State per `useEffect` in einen leichten `PreviewProvider` (`components/editor/preview-context.tsx`); die `PreviewCard` liest ihn. Der Fluss ist **einseitig** (Editor → Preview, read-only) — genau was die Vorschau braucht — und lässt die Komponenten-Interna unangetastet. Der Context hat No-op-Default-Setter, damit die Werkzeuge auch ohne Provider lauffähig bleiben. Die Public-Card ist eine **geteilte** `ProfileCard` (server-kompatibel, Client-Insel nur der Avatar), die Spec 09 mit denselben Daten rendert → Preview = Public Page by construction. Button-Textkontrast via `accentTextColor()` (Luminanz → heller/dunkler Neutral) als `--accent-contrast`, damit der frei wählbare Accent lesbar bleibt (kein erzwungener Kontrast auf der Farbe selbst).

---

## 008 — Profil-Anlage per DB-Trigger + öffentliche Lese-Policy

**Kontext:** Bei der Registrierung (Spec 02) muss zu jedem neuen Auth-User atomar eine `profiles`-Zeile mit eindeutigem Username entstehen. Die RLS-Policy erlaubte anonymen Nutzern zunächst kein SELECT auf fremde Profile → ein Username-Vorabcheck war so nicht möglich.

**Entscheidung:**
1. **DB-Trigger `handle_new_user`** (`SECURITY DEFINER`, `set search_path = ''`) auf `auth.users` legt die `profiles`-Zeile an (Username aus `raw_user_meta_data`). EXECUTE auf die Funktion ist entzogen (nur der Trigger ruft sie). Zusätzlich `profiles_username_format_chk` (CHECK `^[a-z0-9_]{3,30}$`) als Defense-in-Depth.
2. **Öffentliche SELECT-Policy auf `profiles`** (`using (true)` für `anon`+`authenticated`) statt „nur Owner". Profile sind von Natur aus öffentlich (Landing-Page `/<username>`). Der Username-Vorabcheck bei der Registrierung ist damit ein normales `select` — **keine `SECURITY DEFINER`-RPC nötig**, keine Advisor-Warnungen.

**Warum:** Trigger = Atomarität (Auth-User + Profil entstehen zusammen oder gar nicht, kein verwaister User bei Username-Kollision). Öffentliche Lese-Policy = idiomatisches Supabase-Muster, das Spec 09 ohnehin braucht, und vermeidet eine `SECURITY DEFINER`-RPC (die `get_advisors` als „public executable" flaggen würde). Writes bleiben vollständig durch die Owner-Policies (`auth.uid() = id`) geschützt.

**Alternativen:**
- Profil-Insert im Server-Action-Code nach `signUp` — verworfen: bei Username-Kollision entsteht ein verwaister Auth-User, der mit dem anon-Key nicht aufräumbar ist.
- `SECURITY DEFINER`-RPC `username_available()` für den Vorabcheck — zuerst gebaut, dann verworfen: erzeugt Advisor-Warnungen (anon/authenticated dürfen SECURITY-DEFINER-Funktion ausführen). Die öffentliche Lese-Policy löst dasselbe Problem sauberer.

**Preflight (Dashboard, nicht per Code/MCP setzbar):** „Confirm email" muss für die MVP-Demo **deaktiviert** sein (Authentication → Sign In / Providers → Email), sonst liefert `signUp` keine Session und der Free-Tier-Mailversand läuft ins Rate-Limit.

**Nachtrag (Spec 05):** `links` folgt demselben Muster — öffentliche SELECT-Policy (`using (true)`), Writes owner-only (`auth.uid() = user_id`). Links sind Teil der öffentlichen Profilseite.

---

## 009 — Reorder-Persistenz als `SECURITY INVOKER`-RPC (ein Batch-`UPDATE`)

**Kontext:** Beim Drag-and-Drop-Reordering (Spec 06) müssen die `position`-Werte mehrerer `links`-Zeilen auf einmal neu gesetzt werden. Der supabase-js-Client kann pro Call nur eine Zeile gezielt updaten (oder per `upsert`, was aber alle NOT-NULL-Spalten mitschicken müsste).

**Entscheidung:** Postgres-Funktion `reorder_links(p_ids uuid[])` (`SECURITY INVOKER`, `search_path=''`), aufgerufen via `supabase.rpc(...)` in der Server Action `reorderLinks`. Ein einziges Statement leitet die Position aus der Array-Reihenfolge ab: `update public.links set position = t.ord - 1 from unnest(p_ids) with ordinality as t(id, ord) where links.id = t.id and links.user_id = auth.uid()`.

**Warum:** Ein Statement statt N Einzel-Updates (Free-Tier/Latenz), und `WITH ORDINALITY` macht `position` garantiert lückenlos aus dem Index. **`SECURITY INVOKER`** (nicht `DEFINER`!) heißt: die RLS-UPDATE-Policy des Aufrufers greift normal — kein Advisor-Flag (vgl. 008/learning), der explizite `user_id = auth.uid()`-Filter ist zusätzliche Defense-in-Depth. `links.position` hat keinen Unique-Constraint → das gleichzeitige Umsetzen mehrerer Zeilen in einem Statement kollidiert nicht. Die Server Action filtert vorher optimistische `temp-…`-IDs raus und prüft UUID-Format.

**Alternativen:**
- N Einzel-`update().eq('id')`-Calls — verworfen: mehr Roundtrips, kein atomares Statement.
- `upsert([{id, position}])` — verworfen: müsste die NOT-NULL-Spalten (`title`, `url`, `user_id`) mitliefern (sonst INSERT-Pfad-Verletzung), also erst alle Zeilen laden → unnötiger Extra-Roundtrip.

**Debounce:** Persist-Calls werden im Client (`LinkManager`) mit einem einzelnen 500-ms-`setTimeout`-Ref gebündelt (jeder Reorder setzt ihn zurück) → schnelles Umsortieren feuert genau einen Write. Das Reordering nutzt bewusst **nicht** `useOptimistic` (dessen State fiele in der Debounce-Lücke ohne laufende Transition auf die Server-Daten zurück), sondern ein separates `pendingOrder`-Overlay.
