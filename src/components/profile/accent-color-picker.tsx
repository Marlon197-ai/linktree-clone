"use client"

import { type CSSProperties, useActionState, useEffect, useState } from "react"

import { updateAccent } from "@/lib/profile/actions"
import { ACCENT_FALLBACK, isHexColor } from "@/lib/validation"
import { usePreview } from "@/components/editor/preview-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/** `#`-Präfix ergänzen und kleinschreiben, damit `abc123` wie `#ABC123` gilt. */
function normalizeHex(raw: string): string {
  const trimmed = raw.trim()
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`
  return withHash.toLowerCase()
}

/**
 * Freier Accent-Color-Picker: nativer `<input type="color">` und ein Hex-Textfeld
 * sind über denselben `color`-State synchronisiert. Der gespeicherte Wert ist
 * immer ein valides `#rrggbb` (isHexColor, guidelines 005) — das Hex-Feld erlaubt
 * Zwischenstände, übernimmt aber nur gültige Eingaben in die Vorschau/den Submit.
 * Die Vorschau bindet die Farbe ausschließlich an die `--accent`-CSS-Variable,
 * nie als roher Style-String (Spec 09 rendert die Public Page genauso).
 */
export function AccentColorPicker({ initialColor }: { initialColor: string }) {
  const [state, formAction, pending] = useActionState(updateAccent, undefined)
  const { setAccent } = usePreview()

  const safeInitial = isHexColor(initialColor) ? initialColor.toLowerCase() : ACCENT_FALLBACK
  const [color, setColor] = useState(safeInitial)
  const [hexInput, setHexInput] = useState(safeInitial)

  const hexInvalid = hexInput.trim() !== "" && !isHexColor(normalizeHex(hexInput))

  // Immer eine gültige Farbe an die Preview publizieren.
  useEffect(() => {
    setAccent(color)
  }, [color, setAccent])

  function handleHexChange(raw: string) {
    setHexInput(raw)
    const normalized = normalizeHex(raw)
    if (isHexColor(normalized)) setColor(normalized)
  }

  function handleColorChange(value: string) {
    const normalized = value.toLowerCase()
    setColor(normalized)
    setHexInput(normalized)
  }

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card/60 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_16px_40px_-24px_rgba(0,0,0,0.6)]"
    >
      <input type="hidden" name="accent_color" value={color} />

      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium text-foreground">Accent-Farbe</h3>
        <p className="text-sm text-muted-foreground">
          Färbt die Buttons und Akzente auf deiner öffentlichen Seite.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="accent-swatch">Farbe</Label>
          <input
            id="accent-swatch"
            type="color"
            value={color}
            onChange={(e) => handleColorChange(e.target.value)}
            aria-label="Accent-Farbe wählen"
            className="h-10 w-16 cursor-pointer rounded-lg border border-border bg-transparent p-1 transition-colors hover:border-border/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="accent-hex">Hex-Wert</Label>
          <Input
            id="accent-hex"
            value={hexInput}
            onChange={(e) => handleHexChange(e.target.value)}
            placeholder="#6366f1"
            spellCheck={false}
            autoCapitalize="none"
            maxLength={7}
            aria-invalid={hexInvalid}
            className="w-32 font-mono"
          />
        </div>

        {/* Vorschau — Farbe ausschließlich als --accent-CSS-Variable. */}
        <div
          style={{ "--accent": color } as CSSProperties}
          className="flex flex-1 flex-col gap-2"
        >
          <span className="text-sm text-muted-foreground">Vorschau</span>
          <div className="flex items-center justify-center rounded-xl border border-border bg-background/50 p-3">
            <span className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white shadow-sm">
              Beispiel-Button
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div aria-live="polite" className="text-sm">
          {hexInvalid ? (
            <span className="text-destructive">Ungültiges Format — erwartet #rrggbb.</span>
          ) : state && "error" in state ? (
            <span className="text-destructive">{state.error}</span>
          ) : state && "success" in state ? (
            <span className="text-muted-foreground">Gespeichert ✓</span>
          ) : null}
        </div>
        <Button
          type="submit"
          size="lg"
          className="h-10 px-4"
          disabled={pending || hexInvalid}
        >
          {pending ? "Speichert…" : "Farbe speichern"}
        </Button>
      </div>
    </form>
  )
}
