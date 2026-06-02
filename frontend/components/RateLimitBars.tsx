import { GlassCard } from '@/components/ui/glass-card'
import { cn } from '@/lib/utils'

interface RateLimitBarsProps {
  dailyUsed: number
  dailyLimit: number
  weeklyUsed: number
  weeklyLimit: number
}

export function RateLimitBars({
  dailyUsed,
  dailyLimit,
  weeklyUsed,
  weeklyLimit,
}: RateLimitBarsProps) {
  const dailyPercent = (dailyUsed / dailyLimit) * 100
  const weeklyPercent = (weeklyUsed / weeklyLimit) * 100

  const getDailyColor = () => {
    if (dailyPercent >= 90) return 'bg-danger'
    if (dailyPercent >= 70) return 'bg-warning'
    return 'bg-success'
  }

  const getWeeklyColor = () => {
    if (weeklyPercent >= 90) return 'bg-danger'
    if (weeklyPercent >= 70) return 'bg-warning'
    return 'bg-success'
  }

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-semibold mb-6">Rate Limits</h3>

      <div className="space-y-6">
        {/* Daily Limit */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Daily Limit</span>
            <span className="text-sm font-mono text-muted-foreground">
              {dailyUsed} / {dailyLimit}
            </span>
          </div>
          <div className="h-2 bg-glass-bg rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all duration-300', getDailyColor())}
              style={{ width: `${Math.min(dailyPercent, 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {dailyLimit - dailyUsed} messages remaining today
          </p>
        </div>

        {/* Weekly Limit */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Weekly Limit</span>
            <span className="text-sm font-mono text-muted-foreground">
              {weeklyUsed} / {weeklyLimit}
            </span>
          </div>
          <div className="h-2 bg-glass-bg rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all duration-300', getWeeklyColor())}
              style={{ width: `${Math.min(weeklyPercent, 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {weeklyLimit - weeklyUsed} messages remaining this week
          </p>
        </div>
      </div>
    </GlassCard>
  )
}
