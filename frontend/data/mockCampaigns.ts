export interface Campaign {
  id: string
  name: string
  status: 'active' | 'paused' | 'draft' | 'completed'
  messageTemplate: string
  targetCompanies: string[]
  discoveredCount: number
  viewedCount: number
  engagedCount: number
  repliedCount: number
  qualifiedCount: number
  completedCount: number
  conversionRate: number
  startDate: string
  endDate?: string
  mode: 'auto' | 'manual'
}

export const mockCampaigns: Campaign[] = [
  {
    id: 'campaign-001',
    name: 'Enterprise SaaS Outreach Q2',
    status: 'active',
    messageTemplate: 'Hi {firstName}, I noticed you\'re leading product at {company}. Would love to discuss how we\'re helping similar teams...',
    targetCompanies: ['Salesforce', 'HubSpot', 'Slack', 'Figma', 'Stripe'],
    discoveredCount: 342,
    viewedCount: 127,
    engagedCount: 52,
    repliedCount: 23,
    qualifiedCount: 18,
    completedCount: 12,
    conversionRate: 3.5,
    startDate: '2024-04-01',
    mode: 'auto',
  },
  {
    id: 'campaign-002',
    name: 'Fintech Decision Makers',
    status: 'paused',
    messageTemplate: 'Hey {firstName}, came across your profile and your work at {company} resonates with our mission...',
    targetCompanies: ['Stripe', 'Square', 'Wise', 'Checkout.com', 'N26'],
    discoveredCount: 218,
    viewedCount: 89,
    engagedCount: 34,
    repliedCount: 12,
    qualifiedCount: 8,
    completedCount: 3,
    conversionRate: 1.4,
    startDate: '2024-03-15',
    mode: 'manual',
  },
  {
    id: 'campaign-003',
    name: 'Director Level Tech Roles',
    status: 'draft',
    messageTemplate: 'Hi {firstName}, saw your leadership experience at {company}. We\'re building something special...',
    targetCompanies: [],
    discoveredCount: 0,
    viewedCount: 0,
    engagedCount: 0,
    repliedCount: 0,
    qualifiedCount: 0,
    completedCount: 0,
    conversionRate: 0,
    startDate: '2024-05-01',
    mode: 'auto',
  },
]
