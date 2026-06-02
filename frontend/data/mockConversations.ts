export interface Message {
  id: string
  sender: 'user' | 'lead'
  text: string
  timestamp: string
}

export interface Conversation {
  id: string
  leadId: string
  leadName: string
  leadTitle: string
  company: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
  messages: Message[]
  manualOverride: boolean
}

const sampleMessages = [
  'Hey, interesting approach to this. Tell me more?',
  'This could be useful for our team',
  'Sounds good, when can we chat?',
  'Appreciate the outreach',
  'Not interested right now',
  'Maybe in a few months',
  'Can you send more info?',
  'Our team would be interested',
  'Let me discuss with my manager',
  'This is exactly what we need',
  'Good timing, we were just looking',
  'Not our current priority',
]

export const mockConversations: Conversation[] = [
  {
    id: 'conv-001',
    leadId: 'lead-0123',
    leadName: 'Sarah Chen',
    leadTitle: 'Product Manager',
    company: 'TechFlow Inc',
    lastMessage: 'Can you send over some case studies?',
    lastMessageTime: new Date(Date.now() - 30 * 60000).toISOString(),
    unreadCount: 1,
    manualOverride: false,
    messages: [
      {
        id: 'msg-001',
        sender: 'user',
        text: 'Hi Sarah, I noticed your work on product strategy at TechFlow. Would love to connect.',
        timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
      },
      {
        id: 'msg-002',
        sender: 'lead',
        text: 'Thanks for reaching out! Always interested in new perspectives.',
        timestamp: new Date(Date.now() - 46 * 3600000).toISOString(),
      },
      {
        id: 'msg-003',
        sender: 'user',
        text: 'Great! We help product teams scale their development velocity. Would a quick call work?',
        timestamp: new Date(Date.now() - 44 * 3600000).toISOString(),
      },
      {
        id: 'msg-004',
        sender: 'lead',
        text: 'Can you send over some case studies?',
        timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
      },
    ],
  },
  {
    id: 'conv-002',
    leadId: 'lead-0234',
    leadName: 'Michael Johnson',
    leadTitle: 'Engineering Lead',
    company: 'Cloud Systems',
    lastMessage: 'Sounds good, when can we chat?',
    lastMessageTime: new Date(Date.now() - 2 * 3600000).toISOString(),
    unreadCount: 0,
    manualOverride: false,
    messages: [
      {
        id: 'msg-201',
        sender: 'user',
        text: 'Hi Michael, saw you\'re leading infrastructure at Cloud Systems.',
        timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
      },
      {
        id: 'msg-202',
        sender: 'lead',
        text: 'Sounds good, when can we chat?',
        timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
      },
    ],
  },
  {
    id: 'conv-003',
    leadId: 'lead-0345',
    leadName: 'Jennifer Williams',
    leadTitle: 'VP Sales',
    company: 'Acme Corp',
    lastMessage: 'Not interested right now',
    lastMessageTime: new Date(Date.now() - 12 * 3600000).toISOString(),
    unreadCount: 0,
    manualOverride: true,
    messages: [
      {
        id: 'msg-301',
        sender: 'user',
        text: 'Jennifer, your sales strategy aligns well with our solution.',
        timestamp: new Date(Date.now() - 18 * 3600000).toISOString(),
      },
      {
        id: 'msg-302',
        sender: 'lead',
        text: 'Not interested right now',
        timestamp: new Date(Date.now() - 12 * 3600000).toISOString(),
      },
    ],
  },
  {
    id: 'conv-004',
    leadId: 'lead-0456',
    leadName: 'David Brown',
    leadTitle: 'CEO',
    company: 'Digital Solutions',
    lastMessage: 'This is exactly what we need',
    lastMessageTime: new Date(Date.now() - 4 * 3600000).toISOString(),
    unreadCount: 1,
    manualOverride: false,
    messages: [
      {
        id: 'msg-401',
        sender: 'user',
        text: 'David, love what Digital Solutions is building.',
        timestamp: new Date(Date.now() - 60 * 3600000).toISOString(),
      },
      {
        id: 'msg-402',
        sender: 'lead',
        text: 'Thanks, always looking for innovative solutions.',
        timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
      },
      {
        id: 'msg-403',
        sender: 'user',
        text: 'We\'ve helped similar companies increase efficiency by 40%.',
        timestamp: new Date(Date.now() - 36 * 3600000).toISOString(),
      },
      {
        id: 'msg-404',
        sender: 'lead',
        text: 'This is exactly what we need',
        timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
      },
    ],
  },
  {
    id: 'conv-005',
    leadId: 'lead-0567',
    leadName: 'Lisa Martinez',
    leadTitle: 'Product Director',
    company: 'AI Innovations',
    lastMessage: 'Let me discuss with my manager',
    lastMessageTime: new Date(Date.now() - 6 * 3600000).toISOString(),
    unreadCount: 0,
    manualOverride: false,
    messages: [
      {
        id: 'msg-501',
        sender: 'user',
        text: 'Lisa, your AI product direction is impressive.',
        timestamp: new Date(Date.now() - 72 * 3600000).toISOString(),
      },
      {
        id: 'msg-502',
        sender: 'lead',
        text: 'Thank you! Always evaluating new tools.',
        timestamp: new Date(Date.now() - 60 * 3600000).toISOString(),
      },
      {
        id: 'msg-503',
        sender: 'user',
        text: 'Happy to set up a demo with your team.',
        timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
      },
      {
        id: 'msg-504',
        sender: 'lead',
        text: 'Let me discuss with my manager',
        timestamp: new Date(Date.now() - 6 * 3600000).toISOString(),
      },
    ],
  },
]
