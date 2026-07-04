import { ACCENT_FALLBACK, isHexColor } from "@/lib/validation"

/**
 * Wählt eine lesbare Textfarbe (heller/dunkler Neutral, kein reines #000/#fff)
 * für Text auf einer Accent-Fläche — anhand der relativen Luminanz (WCAG-sRGB).
 * Eingabe ist ein bereits validierter `#rrggbb`-Wert; der Rückgabewert ist selbst
 * wieder ein Hex-String und damit unbedenklich als CSS-Variable.
 */
export function accentTextColor(hex: string): string {
  const color = isHexColor(hex) ? hex : ACCENT_FALLBACK
  const channels = [1, 3, 5].map((i) => {
    const v = parseInt(color.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
  // WCAG-Crossover: ab L ≈ 0.179 kontrastiert dunkler Text besser als heller.
  return luminance > 0.179 ? "#0a0a0a" : "#fafafa"
}
