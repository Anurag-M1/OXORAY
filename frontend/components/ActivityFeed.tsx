'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { ActivityEntry } from '@/data/mockActivity'
import {
  Eye,
  Send,
  MessageCircle,
  CheckCircle,
  UserPlus,
  Edit,
  Rocket,
  AlertTriangle,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'

interface ActivityFeedProps {
  activities: ActivityEntry[]
  limit?: number
}

const typeConfig: Record<ActivityEntry['type'], { icon: any; color: string; label: string }> = {
  profile_viewed: {
    icon: Eye,
    color: 'text-blue-400',
    label: 'Profile Viewed',
  },
  message_sent: {
    icon: Send,
    color: 'text-accent-linkedin',
    label: 'Message Sent',
  },
  reply_received: {
    icon: MessageCircle,
    color: 'text-success',
    label: 'Reply Received',
  },
  qualified: {
    icon: CheckCircle,
    color: 'text-success',
    label: 'Lead Qualified',
  },
  connection_accepted: {
    icon: UserPlus,
    color: 'text-accent-linkedin',
    label: 'Connection Accepted',
  },
  manual_override: {
    icon: Edit,
    color: 'text-warning',
    label: 'Manual Override',
  },
  campaign_started: {
    icon: Rocket,
    color: 'text-accent-linkedin',
    label: 'Campaign Started',
  },
  rate_limit_hit: {
    icon: AlertTriangle,
    color: 'text-danger',
    label: 'Rate Limit',
  },
}

export function ActivityFeed({ activities, limit = 10 }: ActivityFeedProps) {
  const displayActivities = activities.slice(0, limit)

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {displayActivities.map((activity) => {
          const config = typeConfig[activity.type]
          const Icon = config.icon

          return (
            <div
              key={activity.id}
              className="flex gap-3 pb-3 border-b border-glass-border last:border-0"
            >
              <div className={cn('p-2 rounded-lg bg-glass-bg flex-shrink-0', config.color)}>
                <Icon size={16} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium truncate">{activity.title}</p>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </GlassCard>
  )
}
