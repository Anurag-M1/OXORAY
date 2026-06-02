'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { StatCard } from '@/components/StatCard'
import { AlertCircle } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function RateLimitsPage() {
  const [settings, setSettings] = useState<any>({
    connect_daily_limit: 20,
    connect_weekly_limit: 100,
    follow_up_daily_limit: 25,
  })
  const [activities, setActivities] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = async () => {
    try {
      const setRes = await fetch('/api/settings/')
      if (setRes.ok) {
        const data = await setRes.json()
        setSettings(data)
      }
      const actRes = await fetch('/api/activity-log/')
      if (actRes.ok) {
        const actData = await actRes.json()
        setActivities(actData)
      }
    } catch (e) {
      console.error('Error fetching rate limits page data:', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Calculate actual execution counts
  const todayStr = new Date().toDateString()
  
  const dailyConnectUsed = activities.filter(
    a => a.action === 'connect' && new Date(a.timestamp).toDateString() === todayStr
  ).length

  const dailyFollowUpUsed = activities.filter(
    a => a.action === 'follow_up' && new Date(a.timestamp).toDateString() === todayStr
  ).length

  const weeklyConnectUsed = activities.filter(a => a.action === 'connect').length

  const dailyConnectLimit = settings.connect_daily_limit || 20
  const weeklyConnectLimit = settings.connect_weekly_limit || 100
  const dailyFollowUpLimit = settings.follow_up_daily_limit || 25

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold mb-2">Rate Limits</h2>
          <p className="text-muted-foreground">Loading configurations...</p>
        </div>
        <GlassCard className="p-12 text-center animate-pulse">
          <p className="text-muted-foreground">Retrieving live rate limits from backend...</p>
        </GlassCard>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-2">Rate Limits</h2>
        <p className="text-muted-foreground">Monitor LinkedIn API limits and current usage stats</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Daily Connect Requests"
          value={`${dailyConnectUsed} / ${dailyConnectLimit}`}
          icon={<AlertCircle size={20} />}
          trendLabel={`${Math.max(0, dailyConnectLimit - dailyConnectUsed)} remaining today`}
        />
        <StatCard
          title="Weekly Connect Requests"
          value={`${weeklyConnectUsed} / ${weeklyConnectLimit}`}
          icon={<AlertCircle size={20} />}
          trendLabel={`${Math.max(0, weeklyConnectLimit - weeklyConnectUsed)} remaining this week`}
        />
        <StatCard
          title="Daily Follow-up Messages"
          value={`${dailyFollowUpUsed} / ${dailyFollowUpLimit}`}
          icon={<AlertCircle size={20} />}
          trendLabel={`${Math.max(0, dailyFollowUpLimit - dailyFollowUpUsed)} remaining today`}
        />
      </div>

      {/* Daily Limit */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">Daily Connection Limit</h3>
            <p className="text-sm text-muted-foreground">LinkedIn allows safe connections per day</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Current Usage</span>
              <span className="text-sm font-mono">{dailyConnectUsed} / {dailyConnectLimit}</span>
            </div>
            <div className="h-3 bg-glass-bg rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (dailyConnectUsed / dailyConnectLimit) * 100)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="bg-glass-bg p-4 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Daily Followups Used</p>
              <p className="text-sm font-semibold">{dailyFollowUpUsed} / {dailyFollowUpLimit}</p>
            </div>
            <div className="bg-glass-bg p-4 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Today's Total Tasks</p>
              <p className="text-sm font-semibold">{dailyConnectUsed + dailyFollowUpUsed} executed</p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Weekly Limit */}
      <GlassCard className="p-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">Weekly Connection Limit</h3>
          <p className="text-sm text-muted-foreground mb-6">Weekly cap for secure profile connections</p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Current Usage</span>
              <span className="text-sm font-mono">{weeklyConnectUsed} / {weeklyConnectLimit}</span>
            </div>
            <div className="h-3 bg-glass-bg rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-accent-linkedin to-accent-linkedin/70 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (weeklyConnectUsed / weeklyConnectLimit) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
