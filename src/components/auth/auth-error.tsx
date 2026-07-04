/** Fehler-Alert unter den Formularfeldern. Rendert nichts ohne Meldung. */
export function AuthError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return (
    <div
      role="alert"
      className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
    >
      {message}
    </div>
  )
}
