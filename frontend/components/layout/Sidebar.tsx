'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Zap,
  TrendingUp,
  Users,
  MessageSquare,
  AlertCircle,
  Clock,
  Settings,
  Terminal,
} from 'lucide-react'
import { useEngineStatus } from '@/hooks/useEngineStatus'
import { cn } from '@/lib/utils'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/', shortLabel: 'D' },
  { icon: Zap, label: 'Campaigns', href: '/campaigns', shortLabel: 'C' },
  { icon: TrendingUp, label: 'Pipeline', href: '/pipeline', shortLabel: 'P' },
  { icon: Users, label: 'Leads', href: '/leads', shortLabel: 'L' },
  { icon: MessageSquare, label: 'Conversations', href: '/conversations', shortLabel: 'M' },
  { icon: Terminal, label: 'Engine Control', href: '/engine', shortLabel: 'G' },
  { icon: AlertCircle, label: 'Rate Limits', href: '/rate-limits', shortLabel: 'R' },
  { icon: Clock, label: 'Activity Log', href: '/activity-log', shortLabel: 'A' },
  { icon: Settings, label: 'Settings', href: '/settings', shortLabel: 'S' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { status } = useEngineStatus()
  
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [adminName, setAdminName] = useState('Admin')
  const [adminEmail, setAdminEmail] = useState('admin@oxoray.com')
  const [isHovered, setIsHovered] = useState(false)

  const effectivelyCollapsed = !isHovered

  useEffect(() => {
    const savedName = localStorage.getItem('admin_name')
    const savedEmail = localStorage.getItem('admin_email')
    if (savedName) setAdminName(savedName)
    if (savedEmail) setAdminEmail(savedEmail)
  }, [])

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/'
    }
    return pathname.startsWith(href)
  }

  return (
    <>
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          'glass fixed left-0 top-0 h-screen flex flex-col border-r border-glass-border transition-all duration-300 z-40 overflow-hidden',
          effectivelyCollapsed ? 'w-16' : 'w-60'
        )}
      >
        {/* Logo / Branding */}
        <div className={cn("flex items-center border-b border-glass-border h-[81px] shrink-0", effectivelyCollapsed ? "justify-center px-2" : "px-4 gap-2")}>
          <div className="flex items-center gap-3 min-w-0 overflow-hidden">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20 shrink-0">
              <span className="text-white font-bold text-base tracking-tight">OX</span>
            </div>
            {!effectivelyCollapsed && (
              <span className="font-semibold text-base bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent truncate animate-in fade-in duration-300">Oxoray</span>
            )}
          </div>
        </div>

        {/* Engine Status */}
        <div className={cn('px-4 py-4 border-b border-glass-border shrink-0 transition-all', effectivelyCollapsed && 'flex justify-center')}>
          <div className={cn('flex items-center gap-2', effectivelyCollapsed && 'flex-col')}>
            <div className="flex items-center gap-2 min-w-0">
              <div className={cn(
                'w-2 h-2 rounded-full animate-pulse shrink-0',
                status.isRunning ? 'bg-success' : 'bg-danger'
              )} />
              {!effectivelyCollapsed && (
                <div className="flex-1 min-w-0 animate-in fade-in duration-300">
                  <p className="text-xs font-medium truncate">Engine</p>
                  <p className="text-xs text-muted-foreground truncate">{status.isRunning ? 'Running' : 'Stopped'}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                  'text-sm font-medium border border-transparent',
                  active
                    ? 'bg-glass-bg-hover border-glass-border-hover text-accent'
                    : 'text-muted-foreground hover:bg-glass-bg hover:border-glass-border hover:text-foreground',
                  effectivelyCollapsed && 'justify-center px-0'
                )}
                title={effectivelyCollapsed ? item.label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!effectivelyCollapsed && <span className="truncate animate-in fade-in duration-300">{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        <div
          className={cn(
            'w-full px-4 py-4 border-t border-glass-border shrink-0 flex items-center gap-3',
            effectivelyCollapsed && 'justify-center'
          )}
        >
          <button
            onClick={() => setIsProfileOpen(true)}
            className="w-8 h-8 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 hover:scale-105 transition-transform"
            title={effectivelyCollapsed ? 'Admin profile' : undefined}
          >
            {adminName.charAt(0).toUpperCase()}
          </button>
          {!effectivelyCollapsed && (
            <div className="flex-1 min-w-0 animate-in fade-in duration-300">
              <button
                onClick={() => setIsProfileOpen(true)}
                className="block w-full text-left"
              >
                <p className="text-xs font-medium truncate text-foreground">{adminName}</p>
                <p className="text-xs text-muted-foreground truncate">{adminEmail}</p>
              </button>
              <a
                href="https://magnence.com"
                target="_blank"
                rel="noreferrer"
                className="mt-2 block text-[10px] uppercase tracking-wider text-muted-foreground/70 hover:text-violet-300 transition-colors"
              >
                Developed by Magnence
              </a>
            </div>
          )}
        </div>
      </aside>

      {/* Admin Profile Modal Overlay */}
      {isProfileOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-zinc-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative max-w-md w-full p-6 rounded-2xl border border-glass-border glass overflow-hidden shadow-2xl flex flex-col gap-5 animate-in zoom-in-95 duration-200">
            {/* Glowing BG accent */}
            <div className="absolute -top-20 -left-20 w-40 h-40 bg-violet-600/10 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-glass-border pb-3">
                <h3 className="text-lg font-semibold bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                  Edit Admin Profile
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-medium uppercase tracking-wider animate-pulse">
                  Update Required
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => {
                      setAdminName(e.target.value)
                      localStorage.setItem('admin_name', e.target.value)
                    }}
                    className="w-full glass-input px-3 py-2 bg-glass-bg border border-glass-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => {
                      setAdminEmail(e.target.value)
                      localStorage.setItem('admin_email', e.target.value)
                    }}
                    className="w-full glass-input px-3 py-2 bg-glass-bg border border-glass-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
                    placeholder="Enter email address"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-glass-border mt-2">
                <button
                  onClick={() => setIsProfileOpen(false)}
                  className="px-4 py-2 rounded-lg border border-glass-border text-xs hover:bg-white/5 transition-colors cursor-pointer text-muted-foreground"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    localStorage.setItem('admin_name', adminName)
                    localStorage.setItem('admin_email', adminEmail)
                    setIsProfileOpen(false)
                  }}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-xs font-semibold shadow-lg shadow-violet-500/10 cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
