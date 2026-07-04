# Verification

Disziplin nach **jedem** Arbeitspaket, bevor der Status in `implementierungsplan.md` und in der jeweiligen Spec auf ✅ gesetzt wird:

1. **Akzeptanzkriterien** der Spec einzeln abhaken.
2. **Validation** aus der Spec durchlaufen (siehe Beispiele unten).
3. **Typecheck grün**: `npm run typecheck`.
4. **Spec-Status** in `specs/NN-<feature>.md` auf ✅ setzen.
5. **Eintrag in `changelog.md`** (was wurde gebaut).
6. **Eintrag in `learning.md`**, falls es einen nennenswerten Debrief gibt (Überraschung, Fehlannahme, Learning für später).
7. **Commit** mit aussagekräftiger Message.

## Validation-Beispiele pro Arbeitspaket-Typ

| Typ | Validation |
|---|---|
| Supabase-Schema/Migration | Migration lokal/remote angewendet, `supabase gen types typescript` neu generiert, RLS-Policy mit einem "fremden" User-Token manuell gegengetestet (darf keine fremden Zeilen sehen/ändern). |
| Auth-Flow (Sign-Up/Sign-In/Sign-Out) | Kompletter Flow manuell im Browser durchgespielt, inkl. Fehlerfall (falsches Passwort, doppelte E-Mail). Session übersteht Seiten-Reload. |
| UI-Komponente | Visual Verification Loop via `browser-use --headed`: Dark Mode, Hover/Focus-States, Responsive (Mobile + Desktop) geprüft. |
| API-Route / Server Action | Erfolgsfall + mindestens ein Fehlerfall (ungültige Eingabe) manuell getestet, Server-seitige Validierung bestätigt (nicht nur Client-seitig umgangen). |
| Deployment | Preview-Deployment auf Vercel geöffnet, Env-Vars gesetzt, Production-Build (`npm run build`) läuft ohne Fehler. |
