import { type NextRequest } from 'next/server'

import { updateSession } from '@/lib/supabase/middleware'

/**
 * Next.js 16 hat die `middleware`-Konvention zu `proxy` umbenannt
 * (Funktion heißt `proxy`, Node.js-Runtime als Default).
 * Hier: Session-Refresh bei jedem Request.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Auf alle Pfade anwenden AUSSER:
     * - _next/static (statische Dateien)
     * - _next/image (Bild-Optimierung)
     * - favicon.ico, sitemap.xml, robots.txt (Metadaten)
     * - Bilddateien (svg/png/jpg/...)
     * Sonst würde die Auth-Logik das Laden von CSS/JS/Bildern blockieren.
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
