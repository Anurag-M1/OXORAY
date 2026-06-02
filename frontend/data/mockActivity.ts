export interface ActivityEntry {
  id: string
  type: 'profile_viewed' | 'message_sent' | 'reply_received' | 'qualified' | 'connection_accepted' | 'manual_override' | 'campaign_started' | 'rate_limit_hit'
  title: string
  description: string
  leadName?: string
  timestamp: string
  metadata?: Record<string, any>
}

export const mockActivity: ActivityEntry[] = [
  {
    id: 'act-001',
    type: 'reply_received',
    title: 'Reply from Sarah Chen',
    description: 'Sarah Chen replied to your outreach message',
    leadName: 'Sarah Chen',
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
  },
  {
    id: 'act-002',
    type: 'profile_viewed',
    title: 'Profile viewed by Michael Johnson',
    description: 'Michael Johnson viewed your message',
    leadName: 'Michael Johnson',
    timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
  },
  {
    id: 'act-003',
    type: 'message_sent',
    title: 'Message sent to Jennifer Williams',
    description: 'Outreach message sent via Enterprise SaaS campaign',
    leadName: 'Jennifer Williams',
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    metadata: { campaign: 'Enterprise SaaS Outreach Q2' },
  },
  {
    id: 'act-004',
    type: 'connection_accepted',
    title: 'Connection accepted by David Brown',
    description: 'David Brown accepted your connection request',
    leadName: 'David Brown',
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 'act-005',
    type: 'qualified',
    title: 'Lead qualified: Lisa Martinez',
    description: 'Lisa Martinez moved to qualified stage (87% ML confidence)',
    leadName: 'Lisa Martinez',
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    metadata: { mlScore: 87 },
  },
  {
    id: 'act-006',
    type: 'manual_override',
    title: 'Manual override by operator',
    description: 'James Wilson manually moved to engaged stage',
    leadName: 'James Wilson',
    timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
  },
  {
    id: 'act-007',
    type: 'message_sent',
    title: 'Message sent to Mary Garcia',
    description: 'Outreach message sent via Fintech Decision Makers campaign',
    leadName: 'Mary Garcia',
    timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
    metadata: { campaign: 'Fintech Decision Makers' },
  },
  {
    id: 'act-008',
    type: 'campaign_started',
    title: 'Campaign started',
    description: 'Enterprise SaaS Outreach Q2 campaign activated',
    timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
    metadata: { campaign: 'Enterprise SaaS Outreach Q2' },
  },
  {
    id: 'act-009',
    type: 'reply_received',
    title: 'Reply from Robert Anderson',
    description: 'Robert Anderson replied to your outreach message',
    leadName: 'Robert Anderson',
    timestamp: new Date(Date.now() - 28 * 3600000).toISOString(),
  },
  {
    id: 'act-010',
    type: 'profile_viewed',
    title: 'Profile viewed by Patricia Lee',
    description: 'Patricia Lee viewed your message',
    leadName: 'Patricia Lee',
    timestamp: new Date(Date.now() - 32 * 3600000).toISOString(),
  },
  {
    id: 'act-011',
    type: 'rate_limit_hit',
    title: 'Daily rate limit reached',
    description: 'LinkedIn daily message limit reached (100/100). Resuming tomorrow.',
    timestamp: new Date(Date.now() - 36 * 3600000).toISOString(),
  },
  {
    id: 'act-012',
    type: 'qualified',
    title: 'Lead qualified: John Thompson',
    description: 'John Thompson moved to qualified stage (92% ML confidence)',
    leadName: 'John Thompson',
    timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
    metadata: { mlScore: 92 },
  },
  {
    id: 'act-013',
    type: 'message_sent',
    title: 'Message sent to Amanda Foster',
    description: 'Outreach message sent via Enterprise SaaS campaign',
    leadName: 'Amanda Foster',
    timestamp: new Date(Date.now() - 56 * 3600000).toISOString(),
    metadata: { campaign: 'Enterprise SaaS Outreach Q2' },
  },
  {
    id: 'act-014',
    type: 'connection_accepted',
    title: 'Connection accepted by Kevin White',
    description: 'Kevin White accepted your connection request',
    leadName: 'Kevin White',
    timestamp: new Date(Date.now() - 60 * 3600000).toISOString(),
  },
  {
    id: 'act-015',
    type: 'profile_viewed',
    title: 'Profile viewed by Rachel Green',
    description: 'Rachel Green viewed your message',
    leadName: 'Rachel Green',
    timestamp: new Date(Date.now() - 72 * 3600000).toISOString(),
  },
]

// Export sorted by most recent first
export const sortedActivity = [...mockActivity].sort((a, b) =>
  new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
)
