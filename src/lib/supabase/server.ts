import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

import type { Database } from '@/lib/database.types'

/**
 * Supabase-Client für den Server (Server Components, Route Handlers, Server Actions).
 * async, weil `cookies()` in Next.js 15+ asynchron ist. Pro Request neu erstellen.
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // Aus einer Server Component aufgerufen — dort können keine Cookies
            // geschrieben werden. Der Session-Refresh läuft ohnehin im Proxy
            // (src/proxy.ts), daher ist das Verschlucken hier unkritisch.
          }
        },
      },
    },
  )
}
