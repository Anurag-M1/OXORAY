'use client'

import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const pageNames: Record<string, string> = {
  '/': 'Dashboard',
  '/campaigns': 'Campaigns',
  '/pipeline': 'Pipeline',
  '/leads': 'Leads',
  '/conversations': 'Conversations',
  '/ml-insights': 'ML Insights',
  '/engine': 'Engine Control',
  '/rate-limits': 'Rate Limits',
  '/activity-log': 'Activity Log',
  '/settings': 'Settings',
}

export function TopBar({ isCollapsed = false }: { isCollapsed?: boolean }) {
  return null
}
