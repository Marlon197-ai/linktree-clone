"use client"

import { type FormEvent, useState } from "react"
import { Plus } from "lucide-react"

import { validateLinkTitle, validateUrl } from "@/lib/validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/**
 * Formular zum Anlegen eines Links. Validiert client-seitig (dieselben
 * Validatoren wie die Server Action) und meldet den fertigen Link nach oben.
 */
export function AddLinkForm({
  onCreate,
}: {
  onCreate: (title: string, url: string) => void
}) {
  const [title, setTitle] = useState("")
  const [url, setUrl] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const clientError = validateLinkTitle(title.trim()) ?? validateUrl(url.trim())
    if (clientError) {
      setError(clientError)
      return
    }
    setError(null)
    onCreate(title.trim(), url.trim())
    setTitle("")
    setUrl("")
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card/60 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_16px_40px_-24px_rgba(0,0,0,0.6)]"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="new-link-title">Titel</Label>
          <Input
            id="new-link-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Mein Portfolio"
            maxLength={100}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="new-link-url">URL</Label>
          <Input
            id="new-link-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            inputMode="url"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" size="lg" className="h-10 px-4">
          <Plus />
          Link hinzufügen
        </Button>
      </div>
    </form>
  )
}
