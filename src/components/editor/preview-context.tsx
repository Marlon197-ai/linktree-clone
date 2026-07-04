"use client"

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { ACCENT_FALLBACK } from "@/lib/validation"

type PreviewProfile = { displayName: string; bio: string; avatarUrl: string }
type PreviewLink = { id: string; title: string; url: string }

type PreviewValue = {
  username: string
  profile: PreviewProfile
  accent: string
  links: PreviewLink[]
  setProfile: (p: PreviewProfile) => void
  setAccent: (c: string) => void
  setLinks: (l: PreviewLink[]) => void
}

/**
 * Default mit No-op-Settern: die Editor-Komponenten können ihren Live-State auch
 * ohne Provider publizieren (dann passiert nichts) — nur die Preview braucht ihn.
 */
const PreviewContext = createContext<PreviewValue>({
  username: "",
  profile: { displayName: "", bio: "", avatarUrl: "" },
  accent: ACCENT_FALLBACK,
  links: [],
  setProfile: () => {},
  setAccent: () => {},
  setLinks: () => {},
})

export type PreviewInitial = {
  username: string
  profile: PreviewProfile
  accent: string
  links: PreviewLink[]
}

/**
 * Hält den geteilten Live-Zustand des Editors (Profil, Accent, Links). Die
 * Editor-Werkzeuge schreiben per Effekt hinein, die Preview liest daraus — so
 * spiegeln sich Änderungen sofort, ohne die (verifizierte) Persistenz-Logik der
 * einzelnen Komponenten anzufassen.
 */
export function PreviewProvider({
  initial,
  children,
}: {
  initial: PreviewInitial
  children: ReactNode
}) {
  const [profile, setProfile] = useState<PreviewProfile>(initial.profile)
  const [accent, setAccent] = useState(initial.accent)
  const [links, setLinks] = useState<PreviewLink[]>(initial.links)

  const value = useMemo<PreviewValue>(
    () => ({
      username: initial.username,
      profile,
      accent,
      links,
      setProfile,
      setAccent,
      setLinks,
    }),
    [initial.username, profile, accent, links],
  )

  return <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>
}

export function usePreview(): PreviewValue {
  return useContext(PreviewContext)
}
