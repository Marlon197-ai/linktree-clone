"use client"

import {
  startTransition,
  useEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
} from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type ScreenReaderInstructions,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

import { createLink, deleteLink, reorderLinks, updateLink } from "@/lib/links/actions"
import type { Link } from "@/lib/links/types"
import { usePreview } from "@/components/editor/preview-context"
import { AddLinkForm } from "@/components/links/add-link-form"
import { SortableLinkItem } from "@/components/links/sortable-link-item"

type OptimisticAction =
  | { type: "add"; link: Link }
  | { type: "update"; id: string; title: string; url: string }
  | { type: "delete"; id: string }

function reducer(state: Link[], action: OptimisticAction): Link[] {
  switch (action.type) {
    case "add":
      return [...state, action.link]
    case "update":
      return state.map((l) =>
        l.id === action.id ? { ...l, title: action.title, url: action.url } : l,
      )
    case "delete":
      return state.filter((l) => l.id !== action.id)
  }
}

/** Wartezeit, bevor eine neue Reihenfolge geschrieben wird — bündelt schnelles
 *  Umsortieren zu einem einzigen Write (Free-Tier schonen). */
const PERSIST_DEBOUNCE_MS = 500

const isTemp = (id: string) => id.startsWith("temp-")

const screenReaderInstructions: ScreenReaderInstructions = {
  draggable:
    "Zum Aufnehmen des Links die Leertaste oder Enter drücken. Beim Ziehen mit den Pfeiltasten nach oben oder unten verschieben. Zum Ablegen erneut Leertaste oder Enter drücken, zum Abbrechen Escape.",
}

/**
 * Verwaltet die Link-Liste mit optimistischem UI: Add/Update/Delete laufen über
 * `useOptimistic` (Rollback via revalidierte Server-Daten). Das Reordering legt
 * eine eigene, sofort sichtbare Ordnung (`pendingOrder`) über diese Daten und
 * persistiert sie debounced per Server Action; bei Fehler wird auf die
 * Server-Reihenfolge zurückgerollt.
 */
export function LinkManager({ initialLinks }: { initialLinks: Link[] }) {
  const [links, dispatch] = useOptimistic(initialLinks, reducer)
  const [error, setError] = useState<string | null>(null)
  const { setLinks } = usePreview()
  // Nur gesetzt, solange eine per Drag/Tastatur geänderte Reihenfolge noch nicht
  // vom Server bestätigt wurde. `null` = Server-Reihenfolge gilt.
  const [pendingOrder, setPendingOrder] = useState<string[] | null>(null)
  const persistTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const sensors = useSensors(
    // `distance` verhindert, dass ein simpler Klick/Tap schon als Drag zählt —
    // auf Touch bleibt Scrollen neben dem Handle dadurch möglich.
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  // Anzeige-Reihenfolge: entweder die optimistische Ordnung oder die Server-Daten.
  const displayLinks = useMemo(() => {
    if (!pendingOrder) return links
    const byId = new Map(links.map((l) => [l.id, l]))
    const ordered: Link[] = []
    for (const id of pendingOrder) {
      const link = byId.get(id)
      if (link) {
        ordered.push(link)
        byId.delete(id)
      }
    }
    // Übrige (z. B. zwischenzeitlich hinzugefügte) in Originalreihenfolge anhängen.
    for (const link of links) if (byId.has(link.id)) ordered.push(link)
    return ordered
  }, [links, pendingOrder])

  // Aktuelle Reihenfolge/Inhalte an die Live-Preview publizieren.
  useEffect(() => {
    setLinks(displayLinks.map(({ id, title, url }) => ({ id, title, url })))
  }, [displayLinks, setLinks])

  // Sobald der Server die neue Reihenfolge widerspiegelt, das Overlay auflösen
  // (flackerfrei, weil `displayLinks` dann ohnehin dieselbe Ordnung ergibt).
  useEffect(() => {
    if (!pendingOrder) return
    const serverOrder = links.filter((l) => !isTemp(l.id)).map((l) => l.id)
    const target = pendingOrder.filter((id) => serverOrder.includes(id))
    if (
      serverOrder.length === target.length &&
      serverOrder.every((id, i) => id === target[i])
    ) {
      setPendingOrder(null)
    }
  }, [links, pendingOrder])

  // Timer beim Unmount aufräumen.
  useEffect(() => () => {
    if (persistTimer.current) clearTimeout(persistTimer.current)
  }, [])

  function schedulePersist(orderedRealIds: string[]) {
    if (persistTimer.current) clearTimeout(persistTimer.current)
    persistTimer.current = setTimeout(() => {
      persistTimer.current = null
      startTransition(async () => {
        const result = await reorderLinks(orderedRealIds)
        if (result?.error) {
          setError(result.error)
          setPendingOrder(null) // Rollback auf Server-Reihenfolge
        }
      })
    }, PERSIST_DEBOUNCE_MS)
  }

  function applyOrder(next: Link[]) {
    setError(null)
    const ids = next.map((l) => l.id)
    setPendingOrder(ids) // sofortiges, optimistisches UI-Update
    const realIds = ids.filter((id) => !isTemp(id))
    if (realIds.length > 0) schedulePersist(realIds)
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const ids = displayLinks.map((l) => l.id)
    const oldIndex = ids.indexOf(String(active.id))
    const newIndex = ids.indexOf(String(over.id))
    if (oldIndex < 0 || newIndex < 0) return
    applyOrder(arrayMove(displayLinks, oldIndex, newIndex))
  }

  function handleMove(from: number, to: number) {
    if (to < 0 || to >= displayLinks.length) return
    applyOrder(arrayMove(displayLinks, from, to))
  }

  const titleFor = (id: UniqueIdentifier) =>
    displayLinks.find((l) => l.id === String(id))?.title ?? "Link"
  const positionOf = (id: UniqueIdentifier) =>
    displayLinks.findIndex((l) => l.id === String(id)) + 1

  const announcements: Announcements = {
    onDragStart: ({ active }) => `„${titleFor(active.id)}“ aufgenommen.`,
    onDragOver: ({ active, over }) =>
      over
        ? `„${titleFor(active.id)}“ ist über Position ${positionOf(over.id)} von ${displayLinks.length}.`
        : undefined,
    onDragEnd: ({ active, over }) =>
      over
        ? `„${titleFor(active.id)}“ auf Position ${positionOf(over.id)} von ${displayLinks.length} abgelegt.`
        : "Verschieben abgebrochen.",
    onDragCancel: ({ active }) => `Verschieben von „${titleFor(active.id)}“ abgebrochen.`,
  }

  function handleCreate(title: string, url: string) {
    setError(null)
    startTransition(async () => {
      dispatch({
        type: "add",
        link: { id: `temp-${Date.now()}`, title, url, position: links.length },
      })
      const formData = new FormData()
      formData.set("title", title)
      formData.set("url", url)
      const result = await createLink(formData)
      if (result?.error) setError(result.error)
    })
  }

  function handleUpdate(id: string, title: string, url: string) {
    setError(null)
    startTransition(async () => {
      dispatch({ type: "update", id, title, url })
      const result = await updateLink(id, title, url)
      if (result?.error) setError(result.error)
    })
  }

  function handleDelete(id: string) {
    setError(null)
    startTransition(async () => {
      dispatch({ type: "delete", id })
      const result = await deleteLink(id)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <AddLinkForm onCreate={handleCreate} />

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {displayLinks.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
          Noch keine Links — füg oben deinen ersten hinzu.
        </p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          accessibility={{ announcements, screenReaderInstructions }}
        >
          <SortableContext
            items={displayLinks.map((l) => l.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="flex flex-col gap-3">
              {displayLinks.map((link, index) => (
                <SortableLinkItem
                  key={link.id}
                  link={link}
                  index={index}
                  total={displayLinks.length}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                  onMove={handleMove}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </div>
  )
}
