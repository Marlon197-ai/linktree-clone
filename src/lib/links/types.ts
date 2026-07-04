import type { Tables } from "@/lib/database.types"

/** Für die UI relevanter Ausschnitt einer Link-Zeile. */
export type Link = Pick<Tables<"links">, "id" | "title" | "url" | "position">
