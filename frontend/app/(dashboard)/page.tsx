'use client'

import { StatCard } from '@/components/StatCard'
import { FunnelChart } from '@/components/charts/FunnelChart'

import { SparkLine } from '@/components/charts/SparkLine'
import { ActivityFeed } from '@/components/ActivityFeed'
import { RateLimitBars } from '@/components/RateLimitBars'
import { GlassCard } from '@/components/ui/glass-card'
import { Button } from '@/components/ui/button'
import { useLeads } from '@/hooks/useLeads'
import { useEngineStatus } from '@/hooks/useEngineStatus'
import { useCampaigns } from '@/hooks/useCampaigns'
import {
  Users, MessageSquare, TrendingUp, Zap,
  Play, Square, Monitor, Wifi, WifiOff, Loader2, Radio
} from 'lucide-react'
import { useState, useCallback, useEffect } from 'react'



function formatUptime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${h}h ${m}m`
}

export default function DashboardPage() {
  const { allLeads } = useLeads()
  const { status, isLoading: engineLoading, startEngine, stopEngine } = useEngineStatus()
  const { campaigns } = useCampaigns()
  const [starting, setStarting] = useState(false)
  const [stopping, setStopping] = useState(false)
  const [activities, setActivities] = useState<any[]>([])
  const [settings, setSettings] = useState<any>(null)

  const fetchDashboardData = useCallback(async () => {
    try {
      const actRes = await fetch('/api/activity-log/')
      if (actRes.ok) {
        const data = await actRes.json()
        const mapped = data.map((item: any) => {
          let type = 'message_sent'
          if (item.action === 'connect') type = 'profile_viewed'
          if (item.action === 'check_pending') type = 'connection_accepted'
          
          return {
            id: item.id,
            type,
            title: `${item.action.toUpperCase()} - ${item.campaign}`,
            description: item.details,
            timestamp: item.timestamp,
          }
        })
        setActivities(mapped)
      }
      
      const setRes = await fetch('/api/settings/')
      if (setRes.ok) {
        const setVal = await setRes.json()
        setSettings(setVal)
      }
    } catch (e) {
      console.error('Error fetching dashboard backend data:', e)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const handleStart = useCallback(async () => {
    setStarting(true)
    try {
      await startEngine()
    } finally {
      setTimeout(() => setStarting(false), 3000)
    }
  }, [startEngine])

  const handleStop = useCallback(async () => {
    setStopping(true)
    try {
      await stopEngine()
    } finally {
      setTimeout(() => setStopping(false), 2000)
    }
  }, [stopEngine])

  // Calculate stats
  const discoveredCount = allLeads.filter(l => l.stage === 'discovered').length
  const viewedCount = allLeads.filter(l => l.stage === 'viewed').length
  const engagedCount = allLeads.filter(l => l.stage === 'engaged').length
  const repliedCount = allLeads.filter(l => l.stage === 'replied').length
  const qualifiedCount = allLeads.filter(l => l.stage === 'qualified').length
  const completedCount = allLeads.filter(l => l.stage === 'completed').length

  const funnelData = [
    { stage: 'Discovered', count: discoveredCount, percentage: 100, color: '#0A66C2' },
    { stage: 'Viewed', count: viewedCount, percentage: Math.round((viewedCount / discoveredCount) * 100) || 0, color: '#0A66C2' },
    { stage: 'Engaged', count: engagedCount, percentage: Math.round((engagedCount / discoveredCount) * 100) || 0, color: '#4F46E5' },
    { stage: 'Replied', count: repliedCount, percentage: Math.round((repliedCount / discoveredCount) * 100) || 0, color: '#22c55e' },
    { stage: 'Qualified', count: qualifiedCount, percentage: Math.round((qualifiedCount / discoveredCount) * 100) || 0, color: '#f59e0b' },
    { stage: 'Completed', count: completedCount, percentage: Math.round((completedCount / discoveredCount) * 100) || 0, color: '#6366f1' },
  ]

  const conversionRate = discoveredCount > 0 ? ((completedCount / discoveredCount) * 100).toFixed(2) : '0.00'

  const vncUrl = typeof window !== 'undefined'
    ? `http://${window.location.hostname}:8000/engine.html`
    : "http://localhost:8000/engine.html"

  // Dynamically compute messages sent in the last 7 days for the sparkline chart
  const getSparklineData = () => {
    if (activities.length === 0) {
      return Array(7).fill({ value: 0 })
    }
    const result = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(today.getDate() - i)
      const dateStr = d.toDateString()
      const count = activities.filter(
        a => a.type === 'message_sent' && new Date(a.timestamp).toDateString() === dateStr
      ).length
      result.push({ value: count })
    }
    return result
  }

  const sparklineData = getSparklineData()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
          <p className="text-muted-foreground">Overview of your automated outreach and engine status</p>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          LIVE ENGINE STREAM
          ═══════════════════════════════════════════════════════════════ */}
      <GlassCard className="p-0 overflow-hidden border-violet-500/20">
        {/* Stream Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-glass-border">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${status.isRunning ? 'bg-emerald-500/20' : 'bg-white/5'}`}>
              <Monitor size={18} className={status.isRunning ? 'text-emerald-400' : 'text-white/40'} />
            </div>
            <div>
              <h3 className="text-lg font-semibold flex items-center gap-2">
                OXORAY Live Engine Stream
                {status.isRunning && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    <Radio size={8} className="animate-pulse" />
                    Live
                  </span>
                )}
              </h3>
              <p className="text-xs text-muted-foreground">
                {status.isRunning
                  ? 'Browser automation is active — streaming live view'
                  : 'Engine is offline — start to begin automation'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {status.isRunning ? (
              <Button
                onClick={handleStop}
                disabled={stopping}
                size="sm"
                className="gap-2 bg-red-600/80 hover:bg-red-500 text-white text-xs"
              >
                {stopping ? <Loader2 size={12} className="animate-spin" /> : <Square size={12} />}
                Stop Engine
              </Button>
            ) : (
              <Button
                onClick={handleStart}
                disabled={starting || engineLoading}
                size="sm"
                className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
              >
                {starting ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}
                Connect
              </Button>
            )}
          </div>
        </div>

        {/* Stream Body */}
        {status.isRunning ? (
          /* LIVE IFRAME */
          <div className="relative">
            <iframe
              src={vncUrl}
              className="w-full border-0 bg-black"
              style={{ height: '480px' }}
              title="OXORAY Engine Stream"
              allow="clipboard-read; clipboard-write"
            />
          </div>
        ) : (
          /* OFFLINE PLACEHOLDER */
          <div
            className="relative flex flex-col items-center justify-center overflow-hidden"
            style={{ height: '360px' }}
          >
            {/* Animated gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-950/40 via-black to-blue-950/40" />
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `radial-gradient(circle at 25% 25%, rgba(139, 92, 246, 0.15) 0%, transparent 50%),
                                  radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.15) 0%, transparent 50%)`,
              }}
            />

            {/* Grid pattern */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                                  linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                backgroundSize: '40px 40px',
              }}
            />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center text-center px-6">
              <div className="mb-6 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <WifiOff size={36} className="text-white/30" />
              </div>
              <h4 className="text-xl font-semibold mb-2 text-white/70">Engine Offline</h4>
              <p className="text-sm text-white/40 mb-8 max-w-sm">
                The LinkedIn automation engine is not running. Connect to start the browser and open the live stream directly.
              </p>

              {/* Glowing Direct Start Button */}
              <button
                onClick={handleStart}
                disabled={starting || engineLoading}
                className="group relative px-10 py-4 rounded-xl font-semibold text-white transition-all duration-300 disabled:opacity-50"
              >
                {/* Glow effect */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 opacity-30 blur-lg group-hover:opacity-50 transition-opacity animate-pulse" />

                <span className="relative flex items-center gap-3 text-base">
                  {starting ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Play size={20} />
                      Connect
                    </>
                  )}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Status Bar */}
        <div className="flex items-center justify-between px-6 py-2.5 bg-black/30 border-t border-glass-border text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              {status.isRunning ? (
                <Wifi size={10} className="text-emerald-400" />
              ) : (
                <WifiOff size={10} className="text-red-400" />
              )}
              {status.isRunning ? 'Connected' : 'Disconnected'}
            </span>
            {status.pid && (
              <span>PID: {status.pid}</span>
            )}
            {status.isRunning && status.uptime > 0 && (
              <span>Uptime: {formatUptime(status.uptime)}</span>
            )}
          </div>
          <span className="text-white/30">Port 8000 · WebSocket</span>
        </div>
      </GlassCard>

      {/* ═══════════════════════════════════════════════════════════════
          DASHBOARD STATS
          ═══════════════════════════════════════════════════════════════ */}

      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Leads"
          value={allLeads.length.toLocaleString()}
          icon={<Users size={20} />}
        />
        <StatCard
          title="Active Campaigns"
          value={campaigns.length.toString()}
          icon={<Zap size={20} />}
        />
        <StatCard
          title="Messages Sent"
          value={(status.messagesProcessed || 0).toLocaleString()}
          icon={<MessageSquare size={20} />}
        />
        <StatCard
          title="Conversion Rate"
          value={`${conversionRate}%`}
          icon={<TrendingUp size={20} />}
        />
      </div>

      {/* Middle Row: Funnel */}
      <div className="grid grid-cols-1 gap-6">
        <FunnelChart
          data={funnelData}
          title="Conversion Funnel"
        />
      </div>

      {/* Bottom Row: Sparklines, Rate Limits, Activity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SparkLine
          data={sparklineData}
          title="Daily Messages (7 days)"
          color="#0A66C2"
        />
        <RateLimitBars
          dailyUsed={activities.filter(a => new Date(a.timestamp).toDateString() === new Date().toDateString()).length}
          dailyLimit={settings?.connect_daily_limit || 20}
          weeklyUsed={activities.length}
          weeklyLimit={settings?.connect_weekly_limit || 100}
        />
        <div className="md:col-span-1">
          <ActivityFeed activities={activities} limit={5} />
        </div>
      </div>

      {/* Bottom: Full Width Activity Feed */}
      <div>
        <ActivityFeed activities={activities} limit={15} />
      </div>
    </div>
  )
}
