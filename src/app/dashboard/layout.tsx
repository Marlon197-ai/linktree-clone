import type { ReactNode } from "react"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"

/**
 * Geschützter Bereich. Gate über `getUser()` (verifiziert das JWT serverseitig —
 * nicht `getSession()`). Ohne gültige Session → Redirect auf /sign-in.
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/sign-in")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle()

  return (
    <div className="flex min-h-svh flex-col">
      <DashboardHeader username={profile?.username ?? null} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
    </div>
  )
}
