import { ReactNode } from 'react'
import { GlassCard } from '@/components/ui/glass-card'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  icon?: ReactNode
  trend?: number
  trendLabel?: string
  className?: string
}

export function StatCard({
  title,
  value,
  icon,
  trend,
  trendLabel,
  className,
}: StatCardProps) {
  const isTrendingUp = trend && trend > 0

  return (
    <GlassCard className={cn('p-6', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground mb-2">{title}</p>
          <div className="flex items-baseline gap-3">
            <p className="text-3xl font-semibold font-mono">{value}</p>
            {trend !== undefined && (
              <div
                className={cn(
                  'flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-lg',
                  isTrendingUp ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
                )}
              >
                {isTrendingUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span>{Math.abs(trend)}%</span>
              </div>
            )}
          </div>
          {trendLabel && <p className="text-xs text-muted-foreground mt-2">{trendLabel}</p>}
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-lg bg-glass-bg-hover flex items-center justify-center text-accent flex-shrink-0">
            {icon}
          </div>
        )}
      </div>
    </GlassCard>
  )
}
