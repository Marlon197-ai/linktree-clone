import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

import type { Database } from '@/lib/database.types'

/**
 * Refresht die Supabase-Session bei jedem Request und schreibt die aktualisierten
 * Cookies sowohl an `request` (für Reads im selben Request) als auch an die
 * `response` (für den Browser). Wird aus `src/proxy.ts` aufgerufen.
 *
 * Ohne diesen Refresh laufen Access-Tokens ab, weil Server Components keine
 * Cookies schreiben können → sporadische Logouts.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // WICHTIG: Zwischen createServerClient und getUser() darf KEIN weiterer Code
  // stehen — sonst drohen schwer debugbare Zufalls-Logouts
  // (siehe references/discovery.md §2).
  await supabase.auth.getUser()

  // WICHTIG: supabaseResponse unverändert zurückgeben, sonst gehen die
  // gesetzten Cookies verloren.
  return supabaseResponse
}
