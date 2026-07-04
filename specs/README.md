# Spec-Template

Jede Feature-Spec liegt unter `specs/NN-<feature>.md`, wobei `NN` eine fortlaufende, zweistellige Nummer ist. Abhängigkeiten bestimmen die Reihenfolge — was andere Features braucht, bekommt eine höhere Nummer.

## Template

```markdown
# NN — <Feature-Name>

## Ziel
Was soll am Ende funktionieren, aus Nutzersicht, in 2–3 Sätzen.

## Abhängigkeiten
Welche anderen Specs (Nummer + Name) müssen vorher fertig sein.

## Out of Scope
Was explizit NICHT Teil dieser Spec ist (Abgrenzung zu Nachbar-Features).

## Akzeptanzkriterien
- [ ] Kriterium 1
- [ ] Kriterium 2

## Tasks
- [ ] Task 1
- [ ] Task 2

## Validation
Wie wird geprüft, dass die Akzeptanzkriterien erfüllt sind (siehe rules/verification.md für Beispiele pro Typ).

## Relevante Rules/Skills
Welche rules/*.md und welche Skills (z. B. shadcn, supabase) für diese Spec relevant sind.

## Status
⏳ offen / 🚧 in Arbeit / ✅ fertig

## Debrief
(Wird nach Fertigstellung ausgefüllt: Überraschungen, Abweichungen vom Plan, Learnings.)
```
