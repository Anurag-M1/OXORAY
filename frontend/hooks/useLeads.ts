'use client'

import { useState, useMemo, useEffect } from 'react'
import { Lead } from '@/data/mockLeads'

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStage, setSelectedStage] = useState<Lead['stage'] | 'all'>('all')

  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/leads/')
      if (res.ok) {
        const data = await res.json()
        setLeads(data)
      }
    } catch (e) {
      console.error('Error fetching leads:', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLeads()
  }, [])

  const filteredLeads = useMemo(() => {
    let filtered = leads

    if (selectedStage !== 'all') {
      filtered = filtered.filter(l => l.stage === selectedStage)
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(l =>
        l.name.toLowerCase().includes(query) ||
        l.company.toLowerCase().includes(query) ||
        l.title.toLowerCase().includes(query)
      )
    }

    return filtered
  }, [leads, searchQuery, selectedStage])

  const updateLeadStage = async (leadId: string, stage: Lead['stage']) => {
    try {
      const res = await fetch(`/api/leads/${leadId}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage })
      })
      if (res.ok) {
        setLeads(prev => prev.map(l => 
          l.id === leadId ? { ...l, stage } : l
        ))
      }
    } catch (e) {
      console.error('Error updating lead stage:', e)
    }
  }

  const updateLeadScore = async (leadId: string, score: number) => {
    try {
      const res = await fetch(`/api/leads/${leadId}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mlScore: score })
      })
      if (res.ok) {
        setLeads(prev => prev.map(l => 
          l.id === leadId ? { ...l, mlScore: score } : l
        ))
      }
    } catch (e) {
      console.error('Error updating lead score:', e)
    }
  }

  const leadsByStage = useMemo(() => {
    return {
      discovered: leads.filter(l => l.stage === 'discovered'),
      viewed: leads.filter(l => l.stage === 'viewed'),
      engaged: leads.filter(l => l.stage === 'engaged'),
      replied: leads.filter(l => l.stage === 'replied'),
      qualified: leads.filter(l => l.stage === 'qualified'),
      completed: leads.filter(l => l.stage === 'completed'),
    }
  }, [leads])

  return {
    leads: filteredLeads,
    allLeads: leads,
    isLoading,
    searchQuery,
    setSearchQuery,
    selectedStage,
    setSelectedStage,
    leadsByStage,
    updateLeadStage,
    updateLeadScore,
    refresh: fetchLeads,
  }
}
