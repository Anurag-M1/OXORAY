import Link from 'next/link'
import { ArrowLeft, Gauge, SearchX, Settings, Zap } from 'lucide-react'

import { Button } from '@/components/ui/button'

const links = [
  { href: '/', label: 'Dashboard', icon: Gauge },
  { href: '/campaigns', label: 'Campaigns', icon: Zap },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/80 via-50% to-fuchsia-500/80" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(139,92,246,0.18),transparent_34rem),radial-gradient(circle_at_78%_80%,rgba(217,70,239,0.12),transparent_30rem)]" />

      <section className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-6 py-16">
        <div className="max-w-2xl">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 font-bold text-white shadow-lg shadow-violet-500/20">
              OX
            </div>
            <div>
              <div className="font-semibold text-white">Oxoray</div>
              <div className="text-xs text-white/45">LinkedIn automation admin</div>
            </div>
          </div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white/70 backdrop-blur">
            <SearchX className="size-4 text-violet-300" />
            Route not found
          </div>

          <p className="mb-3 font-mono text-sm text-violet-300">404</p>
          <h1 className="text-4xl font-semibold tracking-normal text-white sm:text-5xl">
            This page is outside the OXORAY workspace.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/60">
            The Docker stack is running, but this address does not match an
            available screen. Use one of the main control surfaces below.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500">
              <Link href="/">
                <ArrowLeft className="size-4" />
                Back to Dashboard
              </Link>
            </Button>
            {links.slice(1).map((item) => (
              <Button key={item.href} asChild variant="outline" size="lg">
                <Link href={item.href}>
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-3 sm:grid-cols-3">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-lg border border-white/10 bg-white/[0.035] p-4 backdrop-blur transition hover:border-violet-400/50 hover:bg-white/[0.06]"
            >
              <item.icon className="mb-4 size-5 text-white/60 transition group-hover:text-violet-300" />
              <div className="font-medium text-white">{item.label}</div>
              <div className="mt-1 text-sm text-white/45">{item.href}</div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
