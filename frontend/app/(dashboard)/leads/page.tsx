'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { useLeads } from '@/hooks/useLeads'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

const stageColors: Record<string, string> = {
  discovered: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  viewed: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  engaged: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  replied: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  qualified: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  completed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
}

export default function LeadsPage() {
  const { leads, allLeads, searchQuery, setSearchQuery, selectedStage, setSelectedStage } = useLeads()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Leads</h2>
        <p className="text-muted-foreground">Manage and view all captured leads</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
          <Input
            type="text"
            placeholder="Search leads by name, company, or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass-input bg-glass-bg border-glass-border"
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
        <select
          value={selectedStage}
          onChange={(e) => setSelectedStage(e.target.value as any)}
          className="glass-input px-4 py-2 bg-glass-bg border border-glass-border rounded-lg"
        >
          <option value="all">All Stages</option>
          <option value="discovered">Discovered</option>
          <option value="viewed">Viewed</option>
          <option value="engaged">Engaged</option>
          <option value="replied">Replied</option>
          <option value="qualified">Qualified</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Leads Table */}
      <div className="space-y-2">
        <div className="grid grid-cols-1 gap-3">
          {leads.length > 0 ? (
            leads.map((lead) => (
              <GlassCard key={lead.id} className="p-4 hover:bg-glass-bg-hover transition-colors cursor-pointer group">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <p className="font-semibold truncate group-hover:text-accent transition-colors">{lead.name}</p>
                      <Badge
                        className={cn('border text-xs flex-shrink-0', stageColors[lead.stage])}
                      >
                        {lead.stage}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate mb-1">{lead.title}</p>
                    <p className="text-sm text-muted-foreground truncate">{lead.company}</p>
                  </div>
                  
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-semibold font-mono">{lead.mlScore}%</p>
                      <p className="text-xs text-muted-foreground">{lead.mode === 'auto' ? 'Auto' : 'Manual'}</p>
                    </div>
                    <div className="text-right min-w-fit">
                      <p className="text-xs text-muted-foreground">Added</p>
                      <p className="text-xs font-mono">{lead.dateAdded}</p>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))
          ) : (
            <GlassCard className="p-8 text-center">
              <p className="text-muted-foreground">No leads found</p>
            </GlassCard>
          )}
        </div>
      </div>

      {/* Pagination Info */}
      <div className="flex items-center justify-between text-sm text-muted-foreground pt-4 border-t border-glass-border">
        <p>Showing {leads.length} of {allLeads.length} leads</p>
      </div>
    </div>
  )
}
