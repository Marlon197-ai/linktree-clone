import { createBrowserClient } from '@supabase/ssr'

import type { Database } from '@/lib/database.types'

/**
 * Supabase-Client für Client Components (läuft im Browser).
 * Synchron; pro Verwendung neu erstellen statt global cachen.
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
