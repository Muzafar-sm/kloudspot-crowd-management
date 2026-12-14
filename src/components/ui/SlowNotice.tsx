import { Loader2 } from 'lucide-react'

export function SlowNotice({ what }: { what: string }) {
  return (
    <p
      role="status"
      className="mb-4 flex items-center gap-2 rounded-md border border-info-200 bg-info-50 px-3 py-2 text-sm text-info-700"
    >
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      The analytics service is responding slowly. {what} will appear as soon as they're ready.
    </p>
  )
}
