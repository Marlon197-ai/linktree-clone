import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { isValidUsernameFormat } from "@/lib/validation"
import { SignUpForm } from "@/components/auth/sign-up-form"

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ username?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect("/dashboard")
  }

  // Vorbelegung aus der Claim-Seite (`?username=…`), nur wenn formal gültig.
  const { username } = await searchParams
  const prefill =
    username && isValidUsernameFormat(username.toLowerCase())
      ? username.toLowerCase()
      : undefined

  return <SignUpForm defaultUsername={prefill} />
}
