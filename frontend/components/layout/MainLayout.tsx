'use client'

import { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { EngineBanner } from './EngineBanner'

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <EngineBanner />
      <Sidebar />
      <main className="transition-all duration-300 pl-16">
        <div className="min-h-screen p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
