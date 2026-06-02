'use client'

import { GlassCard } from '@/components/ui/glass-card'

interface FunnelData {
  stage: string
  count: number
  percentage: number
  color: string
}

interface FunnelChartProps {
  data: FunnelData[]
  title: string
}

export function FunnelChart({ data, title }: FunnelChartProps) {
  const maxCount = Math.max(...data.map(d => d.count))

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-semibold mb-6">{title}</h3>
      <div className="space-y-4">
        {data.map((item, idx) => {
          const width = (item.count / maxCount) * 100

          return (
            <div key={idx} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{item.stage}</span>
                <span className="text-muted-foreground">{item.count.toLocaleString()}</span>
              </div>
              <div className="h-8 bg-glass-bg rounded-lg overflow-hidden">
                <div
                  className="h-full rounded-lg transition-all duration-500 flex items-center justify-end pr-3"
                  style={{
                    width: `${width}%`,
                    backgroundColor: item.color,
                  }}
                >
                  <span className="text-xs font-semibold text-white">{item.percentage}%</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </GlassCard>
  )
}
