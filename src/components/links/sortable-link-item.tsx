"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical } from "lucide-react"

import type { Link } from "@/lib/links/types"
import { LinkCard } from "@/components/links/link-card"

/**
 * Sortierbare Hülle um eine `LinkCard`: bindet dnd-kit (`useSortable`) an die
 * Zeile, stellt den Drag-Handle (Grip) bereit und reicht die ↑/↓-Aktionen an
 * die Card weiter. `touchAction: none` liegt nur auf dem Handle, damit die Liste
 * daneben auf Touch weiter normal scrollt (kein Scroll-vs-Drag-Konflikt).
 */
export function SortableLinkItem({
  link,
  index,
  total,
  onUpdate,
  onDelete,
  onMove,
}: {
  link: Link
  index: number
  total: number
  onUpdate: (id: string, title: string, url: string) => void
  onDelete: (id: string) => void
  onMove: (from: number, to: number) => void
}) {
  // Optimistisch angelegte Links (temp-…) haben noch keine DB-Zeile → nicht
  // ziehbar, bis der Server sie ersetzt hat.
  const disabled = link.id.startsWith("temp-")

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id, disabled })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const dragHandle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      disabled={disabled}
      aria-label="Zum Sortieren ziehen"
      style={{ touchAction: "none" }}
      className="flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-[min(var(--radius-md),12px)] text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"
    >
      <GripVertical />
    </button>
  )

  return (
    <li ref={setNodeRef} style={style} className={isDragging ? "relative z-10" : undefined}>
      <LinkCard
        link={link}
        onUpdate={onUpdate}
        onDelete={onDelete}
        dragHandle={dragHandle}
        onMoveUp={() => onMove(index, index - 1)}
        onMoveDown={() => onMove(index, index + 1)}
        canMoveUp={index > 0}
        canMoveDown={index < total - 1}
        isDragging={isDragging}
      />
    </li>
  )
}
