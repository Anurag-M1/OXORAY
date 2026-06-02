'use client'

import { useState, useEffect } from 'react'
import { Campaign } from '@/data/mockCampaigns'

export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchCampaigns = async () => {
    try {
      const res = await fetch('/api/campaigns/')
      if (res.ok) {
        const data = await res.json()
        setCampaigns(data)
      }
    } catch (e) {
      console.error('Error fetching campaigns:', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const updateCampaignStatus = async (campaignId: string, status: Campaign['status']) => {
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      if (res.ok) {
        setCampaigns(prev => prev.map(c => 
          c.id === campaignId ? { ...c, status } : c
        ))
      }
    } catch (e) {
      console.error('Error updating campaign status:', e)
    }
  }

  const addCampaign = async (campaign: any) => {
    try {
      const res = await fetch('/api/campaigns/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(campaign)
      })
      if (res.ok) {
        const newCamp = await res.json()
        setCampaigns(prev => [...prev, newCamp])
      }
    } catch (e) {
      console.error('Error adding campaign:', e)
    }
  }

  return {
    campaigns,
    isLoading,
    updateCampaignStatus,
    addCampaign,
    refresh: fetchCampaigns,
  }
}
