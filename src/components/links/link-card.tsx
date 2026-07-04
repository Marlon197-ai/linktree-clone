"use client"

import { type ReactNode, useState } from "react"
import { Check, ChevronDown, ChevronUp, Pencil, Trash2, X } from "lucide-react"

import { validateLinkTitle, validateUrl } from "@/lib/validation"
import type { Link } from "@/lib/links/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/**
 * Einzelne Link-Karte: Anzeige, Inline-Bearbeitung und Löschen mit
 * Inline-Bestätigung (kein modaler Dialog nötig). Reordering wird von außen
 * eingehängt: `dragHandle` ist der Grip mit den dnd-kit-Listenern, die
 * ↑/↓-Buttons sind der barrierefreie Fallback (nutzen dieselbe Persist-Funktion).
 */
export function LinkCard({
  link,
  onUpdate,
  onDelete,
  dragHandle,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  isDragging = false,
}: {
  link: Link
  onUpdate: (id: string, title: string, url: string) => void
  onDelete: (id: string) => void
  dragHandle?: ReactNode
  onMoveUp?: () => void
  onMoveDown?: () => void
  canMoveUp?: boolean
  canMoveDown?: boolean
  isDragging?: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [title, setTitle] = useState(link.title)
  const [url, setUrl] = useState(link.url)
  const [error, setError] = useState<string | null>(null)

  // Optimistisch angelegte Links haben noch keine echte ID → Aktionen sperren,
  // bis der Server sie ersetzt hat.
  const pending = link.id.startsWith("temp-")

  function save() {
    const clientError = validateLinkTitle(title.trim()) ?? validateUrl(url.trim())
    if (clientError) {
      setError(clientError)
      return
    }
    setError(null)
    setEditing(false)
    onUpdate(link.id, title.trim(), url.trim())
  }

  function cancel() {
    setTitle(link.title)
    setUrl(link.url)
    setError(null)
    setEditing(false)
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-[0_16px_40px_-24px_rgba(0,0,0,0.6)]">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} aria-label="Titel" />
        <Input value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" aria-label="URL" />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={cancel}>
            <X />
            Abbrechen
          </Button>
          <Button size="sm" onClick={save}>
            <Check />
            Speichern
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`flex items-center gap-2 rounded-2xl border bg-card p-4 transition-colors ${
        isDragging
          ? "border-ring/60 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]"
          : "border-border shadow-[0_16px_40px_-24px_rgba(0,0,0,0.6)] hover:border-border/80"
      }`}
    >
      {dragHandle}

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{link.title}</p>
        <p className="truncate text-xs text-muted-foreground">{link.url}</p>
      </div>

      {confirming ? (
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-xs text-muted-foreground">Löschen?</span>
          <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
            Abbrechen
          </Button>
          <Button variant="destructive" size="sm" onClick={() => onDelete(link.id)}>
            <Trash2 />
            Löschen
          </Button>
        </div>
      ) : (
        <div className="flex shrink-0 items-center gap-1">
          {(onMoveUp || onMoveDown) && (
            <div className="mr-1 flex items-center">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onMoveUp}
                disabled={pending || !canMoveUp}
                aria-label="Nach oben"
                className="text-muted-foreground hover:text-foreground"
              >
                <ChevronUp />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onMoveDown}
                disabled={pending || !canMoveDown}
                aria-label="Nach unten"
                className="text-muted-foreground hover:text-foreground"
              >
                <ChevronDown />
              </Button>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setEditing(true)}
            disabled={pending}
            aria-label="Bearbeiten"
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setConfirming(true)}
            disabled={pending}
            aria-label="Löschen"
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 />
          </Button>
        </div>
      )}
    </div>
  )
}
