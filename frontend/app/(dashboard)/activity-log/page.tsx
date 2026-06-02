'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { ActivityFeed } from '@/components/ActivityFeed'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import { useState, useEffect } from 'react'

const activityTypes = [
  { value: 'all', label: 'All Events' },
  { value: 'message_sent', label: 'Messages Sent' },
  { value: 'reply_received', label: 'Replies Received' },
  { value: 'profile_viewed', label: 'Profiles Viewed' },
  { value: 'connection_accepted', label: 'Connections Accepted' },
  { value: 'qualified', label: 'Leads Qualified' },
  { value: 'campaign_started', label: 'Campaigns Started' },
  { value: 'rate_limit_hit', label: 'Rate Limits' },
]

export default function ActivityLogPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [activities, setActivities] = useState<any[]>([])

  const fetchActivities = async () => {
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
    } catch (e) {
      console.error('Error fetching activities:', e)
    }
  }

  useEffect(() => {
    fetchActivities()
  }, [])

  const filteredActivities = activities.filter((activity) => {
    const matchesSearch = searchQuery === '' || 
      activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesType = selectedType === 'all' || activity.type === selectedType

    return matchesSearch && matchesType
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Activity Log</h2>
        <p className="text-muted-foreground">View all system and campaign activities</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
          <Input
            type="text"
            placeholder="Search activities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass-input bg-glass-bg border-glass-border"
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="glass-input py-2 px-4 bg-glass-bg border border-glass-border rounded-lg min-w-[180px] cursor-pointer"
        >
          {activityTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      {/* Activity Table */}
      <GlassCard className="p-6 overflow-hidden">
        {filteredActivities.length > 0 ? (
          <div className="space-y-3">
            {filteredActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start justify-between gap-4 p-3 rounded-lg hover:bg-glass-bg transition-colors border border-transparent hover:border-glass-border"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-medium truncate">{activity.title}</p>
                    <span className="inline-block text-xs px-2 py-1 bg-glass-bg rounded text-muted-foreground flex-shrink-0">
                      {activity.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
                </div>

                <div className="text-right flex-shrink-0 min-w-fit">
                  <p className="text-xs font-mono text-muted-foreground">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No activities found</p>
          </div>
        )}
      </GlassCard>

      {/* Full Activity Feed */}
      <ActivityFeed activities={activities} limit={activities.length} />
    </div>
  )
}
