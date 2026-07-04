import { createClient } from "@/lib/supabase/server"
import { Editor } from "@/components/editor/editor"

/**
 * Dashboard = Editor im Split-View: links die Werkzeuge (Profil, Accent, Links),
 * rechts die Live-Preview. Das Layout ist bereits per `getUser()` (Layout)
 * abgesichert; hier laden wir Profil + Links und übergeben sie an den Editor.
 */
export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return null
  }

  const [{ data: profile }, { data: links }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, bio, avatar_url, username, accent_color")
      .eq("id", user.id)
      .single(),
    supabase
      .from("links")
      .select("id, title, url, position")
      .eq("user_id", user.id)
      .order("position", { ascending: true }),
  ])

  if (!profile) {
    return null
  }

  return <Editor profile={profile} links={links ?? []} />
}
