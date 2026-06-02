import { MainLayout } from '@/components/layout/MainLayout'
import { ReactNode } from 'react'

export default function DashboardLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  return (
    <MainLayout>
      {children}
    </MainLayout>
  )
}
