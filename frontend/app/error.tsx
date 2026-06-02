'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RotateCcw } from 'lucide-react'

import { Button } from '@/components/ui/button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <section className="w-full max-w-xl rounded-lg border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-black/30">
        <div className="mb-5 flex size-11 items-center justify-center rounded-md border border-destructive/30 bg-destructive/10 text-destructive">
          <AlertTriangle className="size-5" />
        </div>
        <p className="mb-2 font-mono text-sm text-destructive">Application error</p>
        <h1 className="text-3xl font-semibold text-white">Something broke while loading this screen.</h1>
        <p className="mt-4 text-sm leading-6 text-white/60">
          The Docker stack is still available. Retry this view or return to the
          dashboard to continue managing OXORAY.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button onClick={reset}>
            <RotateCcw className="size-4" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Dashboard</Link>
          </Button>
        </div>
      </section>
    </main>
  )
}
