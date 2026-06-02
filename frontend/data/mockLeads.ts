export interface Lead {
  id: string
  name: string
  title: string
  company: string
  linkedinUrl: string
  stage: 'discovered' | 'viewed' | 'engaged' | 'replied' | 'qualified' | 'completed'
  mlScore: number
  mode: 'auto' | 'manual'
  dateAdded: string
  lastInteraction: string
  avatar?: string
}

const firstNames = ['Sarah', 'Michael', 'Jennifer', 'David', 'Lisa', 'James', 'Mary', 'Robert', 'Patricia', 'John']
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez']
const titles = ['Product Manager', 'Software Engineer', 'Sales Director', 'Marketing Manager', 'Business Analyst', 'Data Scientist', 'Founder', 'CEO', 'Operations Lead', 'Team Lead']
const companies = ['Acme Corp', 'TechFlow Inc', 'Digital Solutions', 'Cloud Systems', 'AI Innovations', 'Data Labs', 'Web Services Co', 'Mobile Dynamics', 'Enterprise Systems', 'StartUp Labs']
const stages: Array<'discovered' | 'viewed' | 'engaged' | 'replied' | 'qualified' | 'completed'> = ['discovered', 'viewed', 'engaged', 'replied', 'qualified', 'completed']

function generateLeads(count: number): Lead[] {
  const leads: Lead[] = []
  
  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
    const title = titles[Math.floor(Math.random() * titles.length)]
    const company = companies[Math.floor(Math.random() * companies.length)]
    const stage = stages[Math.floor(Math.random() * stages.length)]
    const daysAgo = Math.floor(Math.random() * 90)
    const lastIntDaysAgo = Math.floor(Math.random() * 30)
    
    leads.push({
      id: `lead-${String(i + 1).padStart(4, '0')}`,
      name: `${firstName} ${lastName}`,
      title,
      company,
      linkedinUrl: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}-${i}`,
      stage,
      mlScore: Math.round(Math.random() * 100),
      mode: Math.random() > 0.7 ? 'manual' : 'auto',
      dateAdded: new Date(Date.now() - daysAgo * 86400000).toISOString().split('T')[0],
      lastInteraction: new Date(Date.now() - lastIntDaysAgo * 86400000).toISOString().split('T')[0],
    })
  }
  
  return leads
}

export const mockLeads = generateLeads(847)

// Leads by stage for pipeline view
export const leadsByStage = {
  discovered: mockLeads.filter(l => l.stage === 'discovered'),
  viewed: mockLeads.filter(l => l.stage === 'viewed'),
  engaged: mockLeads.filter(l => l.stage === 'engaged'),
  replied: mockLeads.filter(l => l.stage === 'replied'),
  qualified: mockLeads.filter(l => l.stage === 'qualified'),
  completed: mockLeads.filter(l => l.stage === 'completed'),
}
