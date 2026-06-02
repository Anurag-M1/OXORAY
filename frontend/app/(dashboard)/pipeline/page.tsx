'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { useLeads } from '@/hooks/useLeads'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const stages = ['discovered', 'viewed', 'engaged', 'replied', 'qualified', 'completed'] as const

const stageLabels: Record<typeof stages[number], string> = {
  discovered: 'Discovered',
  viewed: 'Viewed',
  engaged: 'Engaged',
  replied: 'Replied',
  qualified: 'Qualified',
  completed: 'Completed',
}

const stageColors: Record<typeof stages[number], string> = {
  discovered: 'from-blue-500 to-blue-600',
  viewed: 'from-indigo-500 to-indigo-600',
  engaged: 'from-purple-500 to-purple-600',
  replied: 'from-pink-500 to-pink-600',
  qualified: 'from-amber-500 to-amber-600',
  completed: 'from-emerald-500 to-emerald-600',
}

export default function PipelinePage() {
  const { allLeads } = useLeads()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Pipeline</h2>
        <p className="text-muted-foreground">Manage leads across your conversion funnel</p>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 pb-8">
        {stages.map((stage) => {
          const stageLeads = allLeads.filter(l => l.stage === stage)

          return (
            <div key={stage} className="space-y-3">
              <div className={cn(
                'px-4 py-2 rounded-lg bg-gradient-to-r text-white font-semibold text-sm',
                `bg-gradient-to-r ${stageColors[stage]}`
              )}>
                {stageLabels[stage]}
                <span className="ml-2 text-sm font-normal opacity-90">({stageLeads.length})</span>
              </div>

              <div className="space-y-2 min-h-[400px]">
                {stageLeads.slice(0, 5).map((lead) => (
                  <GlassCard
                    key={lead.id}
                    className="p-3 cursor-pointer hover:bg-glass-bg-hover transition-colors group"
                    hoverable
                  >
                    <p className="text-sm font-medium truncate group-hover:text-accent transition-colors">{lead.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{lead.title}</p>
                    <p className="text-xs text-muted-foreground truncate mb-2">{lead.company}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        {lead.mlScore}%
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {lead.mode === 'auto' ? '🤖' : '👤'}
                      </span>
                    </div>
                  </GlassCard>
                ))}
                {stageLeads.length > 5 && (
                  <div className="text-center py-2">
                    <p className="text-xs text-muted-foreground">+{stageLeads.length - 5} more</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
