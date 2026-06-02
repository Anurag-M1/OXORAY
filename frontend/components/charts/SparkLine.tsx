'use client'

import { GlassCard } from '@/components/ui/glass-card'

interface DataPoint {
  value: number
  label?: string
}

interface SparkLineProps {
  data: DataPoint[]
  title: string
  color?: string
  height?: number
}

export function SparkLine({
  data,
  title,
  color = '#0A66C2',
  height = 40,
}: SparkLineProps) {
  const minValue = Math.min(...data.map(d => d.value))
  const maxValue = Math.max(...data.map(d => d.value))
  const range = maxValue - minValue || 1

  // Generate SVG path for line chart
  const width = 200
  const padding = 5
  const chartHeight = height

  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * (width - padding * 2) + padding
      const y = chartHeight - ((d.value - minValue) / range) * (chartHeight - padding * 2) - padding
      return `${x},${y}`
    })
    .join(' ')

  return (
    <GlassCard className="p-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4">{title}</h3>
      <svg
        width={width}
        height={chartHeight}
        className="w-full"
        style={{ maxHeight: `${chartHeight}px` }}
        viewBox={`0 0 ${width} ${chartHeight}`}
      >
        {/* Grid lines */}
        <line
          x1={padding}
          y1={chartHeight / 2}
          x2={width - padding}
          y2={chartHeight / 2}
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth="1"
        />

        {/* Line chart */}
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />

        {/* Area under curve */}
        <polyline
          points={`${padding},${chartHeight} ${points} ${width - padding},${chartHeight}`}
          fill={color}
          opacity="0.1"
        />

        {/* Data points */}
        {data.map((d, i) => {
          const x = (i / (data.length - 1)) * (width - padding * 2) + padding
          const y = chartHeight - ((d.value - minValue) / range) * (chartHeight - padding * 2) - padding
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="2"
              fill={color}
            />
          )
        })}
      </svg>
      
      {/* Legend */}
      <div className="mt-3 flex justify-between text-xs text-muted-foreground">
        <span>{data[0]?.label || minValue.toFixed(0)}</span>
        <span>{data[data.length - 1]?.label || maxValue.toFixed(0)}</span>
      </div>
    </GlassCard>
  )
}
