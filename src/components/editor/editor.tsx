"use client"

import { type ReactNode, useState } from "react"

import { cn } from "@/lib/utils"
import type { EditorProfile } from "@/lib/profile/types"
import type { Link } from "@/lib/links/types"
import { PreviewProvider } from "@/components/editor/preview-context"
import { PreviewCard } from "@/components/editor/preview-card"
import { ProfileForm } from "@/components/profile/profile-form"
import { AccentColorPicker } from "@/components/profile/accent-color-picker"
import { LinkManager } from "@/components/links/link-manager"

type MobileView = "edit" | "preview"

/** Phone-Frame um die Live-Preview: weicher Rahmen, Notch, scrollbarer Inhalt. */
function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[380px]">
      <div className="rounded-[2.5rem] border border-border bg-zinc-950 p-2.5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85),inset_0_0_0_1px_rgba(255,255,255,0.04)]">
        <div className="relative overflow-hidden rounded-[2rem] bg-background">
          <div className="pointer-events-none absolute left-1/2 top-0 z-10 h-6 w-32 -translate-x-1/2 rounded-b-2xl bg-zinc-950" />
          <div className="max-h-[72vh] min-h-[540px] overflow-y-auto overscroll-contain">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Kleiner Abschnitts-Kopf (Titel + Unterzeile). */
function SectionHeader({
  as: Tag,
  title,
  subtitle,
}: {
  as: "h1" | "h2"
  title: string
  subtitle: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <Tag className="text-2xl font-semibold tracking-tight text-foreground">{title}</Tag>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </div>
  )
}

/**
 * Split-View-Editor: links die Werkzeuge (Profil, Accent, Links mit Reordering),
 * rechts die Live-Preview im Phone-Frame — gespeist aus geteiltem State
 * (`PreviewProvider`), sodass jede Änderung sofort erscheint. Auf Mobile kein
 * Nebeneinander, sondern ein Toggle zwischen Bearbeiten und Vorschau.
 */
export function Editor({ profile, links }: { profile: EditorProfile; links: Link[] }) {
  const [view, setView] = useState<MobileView>("edit")

  return (
    <PreviewProvider
      initial={{
        username: profile.username,
        profile: {
          displayName: profile.display_name ?? "",
          bio: profile.bio ?? "",
          avatarUrl: profile.avatar_url ?? "",
        },
        accent: profile.accent_color,
        links: links.map(({ id, title, url }) => ({ id, title, url })),
      }}
    >
      {/* Mobile-Umschalter (nur < lg sichtbar) */}
      <div className="mb-6 flex gap-1 rounded-xl border border-border bg-card/60 p-1 lg:hidden">
        {(["edit", "preview"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            aria-pressed={view === v}
            className={cn(
              "flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ease-out",
              view === v
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {v === "edit" ? "Bearbeiten" : "Vorschau"}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,380px)] lg:items-start">
        {/* Editor-Spalte */}
        <div className={cn("flex flex-col gap-10", view === "preview" && "hidden lg:flex")}>
          <section className="flex flex-col gap-4">
            <SectionHeader
              as="h1"
              title="Profil"
              subtitle="Diese Angaben erscheinen oben auf deiner öffentlichen Seite."
            />
            <ProfileForm profile={profile} />
            <AccentColorPicker initialColor={profile.accent_color} />
          </section>

          <section className="flex flex-col gap-4">
            <SectionHeader
              as="h2"
              title="Deine Links"
              subtitle="Verwalte hier, was auf deiner öffentlichen Seite erscheint."
            />
            <LinkManager initialLinks={links} />
          </section>
        </div>

        {/* Preview-Spalte (klebt beim Scrollen auf Desktop) */}
        <div className={cn("lg:sticky lg:top-8", view === "edit" && "hidden lg:block")}>
          <PhoneFrame>
            <PreviewCard />
          </PhoneFrame>
        </div>
      </div>
    </PreviewProvider>
  )
}
