'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { useCampaigns } from '@/hooks/useCampaigns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Campaign } from '@/data/mockCampaigns'
import {
  MoreHorizontal, Play, Pause, Plus, X, Save, Trash2, Pencil,
  Loader2, Check, Target, Link2, FileText, Rocket, AlertTriangle, Search
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState, useCallback } from 'react'

interface ModalState {
  open: boolean
  mode: 'create' | 'edit'
  campaignId?: string
  name: string
  objective: string
  productDocs: string
  bookingLink: string
  csvFile?: File | null
  keywords: string
}

const emptyModal: ModalState = {
  open: false,
  mode: 'create',
  name: '',
  objective: '',
  productDocs: '',
  bookingLink: '',
  csvFile: null,
  keywords: '',
}

export default function CampaignsPage() {
  const { campaigns, isLoading, updateCampaignStatus, addCampaign, refresh } = useCampaigns()
  const [modal, setModal] = useState<ModalState>(emptyModal)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const openCreate = () => setModal({ ...emptyModal, open: true, mode: 'create' })

  const openEdit = (c: Campaign) => setModal({
    open: true,
    mode: 'edit',
    campaignId: c.id,
    name: c.name,
    objective: c.messageTemplate || '',
    productDocs: '',
    bookingLink: '',
    csvFile: null,
    keywords: '',
  })

  const closeModal = () => setModal(emptyModal)

  const handleSave = useCallback(async () => {
    if (!modal.name.trim()) return
    setSaving(true)
    try {
      let csvData = ''
      if (modal.csvFile) {
        csvData = await modal.csvFile.text()
      }

      if (modal.mode === 'create') {
        await addCampaign({
          name: modal.name,
          messageTemplate: modal.objective,
          product_docs: modal.productDocs,
          booking_link: modal.bookingLink,
          csvData,
          keywords: modal.keywords,
        })
      } else if (modal.campaignId) {
        await fetch(`/api/campaigns/${modal.campaignId}/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: modal.name,
            messageTemplate: modal.objective,
            csvData,
            keywords: modal.keywords,
          }),
        })
        await refresh()
      }
      closeModal()
    } catch (e) {
      console.error('Error saving campaign:', e)
    } finally {
      setSaving(false)
    }
  }, [modal, addCampaign, refresh])

  const handleDelete = useCallback(async (id: string) => {
    setDeleting(true)
    try {
      await fetch(`/api/campaigns/${id}/`, { method: 'DELETE' })
      setDeleteConfirm(null)
      await refresh()
    } catch (e) {
      console.error('Error deleting campaign:', e)
    } finally {
      setDeleting(false)
    }
  }, [refresh])

  const toggleStatus = useCallback(async (c: Campaign) => {
    const next = c.status === 'active' ? 'paused' : 'active'
    await updateCampaignStatus(c.id, next)
  }, [updateCampaignStatus])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
      case 'paused': return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
      case 'completed': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'draft': return 'bg-white/10 text-white/50 border-white/20'
      default: return 'bg-white/10 text-white/50 border-white/20'
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Campaigns</h2>
          <p className="text-muted-foreground">Manage your LinkedIn outreach campaigns</p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-violet-600 hover:bg-violet-500 text-white">
          <Plus size={16} />
          New Campaign
        </Button>
      </div>

      {/* Empty State */}
      {!isLoading && campaigns.length === 0 && (
        <GlassCard className="p-16 text-center">
          <div className="inline-flex p-4 rounded-2xl bg-violet-500/10 mb-6">
            <Rocket size={40} className="text-violet-400" />
          </div>
          <h3 className="text-xl font-semibold mb-3">No campaigns yet</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Create your first outreach campaign to start discovering and connecting with leads on LinkedIn.
          </p>
          <Button onClick={openCreate} className="gap-2 bg-violet-600 hover:bg-violet-500 text-white">
            <Plus size={16} />
            Create Your First Campaign
          </Button>
        </GlassCard>
      )}

      {/* Campaign Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {campaigns.map((campaign) => (
          <GlassCard
            key={campaign.id}
            className="p-6 flex flex-col group hover:border-violet-500/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2">{campaign.name}</h3>
                <Badge className={cn('border', getStatusColor(campaign.status))}>
                  {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                </Badge>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(campaign)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  title="Edit campaign"
                >
                  <Pencil size={14} className="text-muted-foreground" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(campaign.id)}
                  className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                  title="Delete campaign"
                >
                  <Trash2 size={14} className="text-red-400" />
                </button>
              </div>
            </div>

            {campaign.messageTemplate && campaign.messageTemplate !== 'No objective set' && (
              <p className="text-xs text-muted-foreground mb-4 line-clamp-2 italic">
                &ldquo;{campaign.messageTemplate}&rdquo;
              </p>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-4 py-4 border-y border-glass-border">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Discovered</p>
                <p className="text-lg font-semibold">{campaign.discoveredCount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Replied</p>
                <p className="text-lg font-semibold">{campaign.repliedCount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Qualified</p>
                <p className="text-lg font-semibold">{campaign.qualifiedCount}</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted-foreground">Conversion Rate</span>
                <span className="font-semibold">{campaign.conversionRate}%</span>
              </div>
              <div className="h-2 bg-glass-bg rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(campaign.conversionRate * 10, 100)}%` }}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-auto">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-2"
                onClick={() => toggleStatus(campaign)}
              >
                {campaign.status === 'active' ? (
                  <><Pause size={14} /> Pause</>
                ) : (
                  <><Play size={14} /> Resume</>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-2"
                onClick={() => openEdit(campaign)}
              >
                <Pencil size={14} />
                Edit
              </Button>
            </div>

            {/* Delete Confirmation Inline */}
            {deleteConfirm === campaign.id && (
              <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="flex items-center gap-2 text-sm text-red-300">
                  <AlertTriangle size={14} />
                  Delete this campaign?
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteConfirm(null)}
                    className="text-xs h-7 px-2"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleDelete(campaign.id)}
                    disabled={deleting}
                    className="text-xs h-7 px-3 bg-red-600 hover:bg-red-500 text-white"
                  >
                    {deleting ? <Loader2 size={12} className="animate-spin" /> : 'Delete'}
                  </Button>
                </div>
              </div>
            )}
          </GlassCard>
        ))}
      </div>

      {/* Create/Edit Modal Overlay */}
      {modal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

          {/* Modal Card */}
          <div className="relative w-full max-w-lg animate-in fade-in zoom-in-95 duration-200">
            <GlassCard className="p-6 border-violet-500/20 flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="flex items-center justify-between mb-6 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-violet-500/20">
                    <Target size={18} className="text-violet-400" />
                  </div>
                  <h3 className="text-lg font-semibold">
                    {modal.mode === 'create' ? 'Create Campaign' : 'Edit Campaign'}
                  </h3>
                </div>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X size={16} className="text-muted-foreground" />
                </button>
              </div>

              {/* Form */}
              <div className="space-y-4 overflow-y-auto pr-2 shrink min-h-0">
                <div>
                  <label className="block text-sm font-medium mb-2">Campaign Name *</label>
                  <Input
                    type="text"
                    value={modal.name}
                    onChange={(e) => setModal(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Growth Initiative — Series B Pipeline Q3"
                    className="glass-input bg-glass-bg border-glass-border"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium mb-2">
                    <FileText size={14} className="text-violet-400" />
                    Campaign Objective
                  </label>
                  <textarea
                    value={modal.objective}
                    onChange={(e) => setModal(prev => ({ ...prev, objective: e.target.value }))}
                    placeholder="Describe outreach goal, target audience, and key talking points..."
                    rows={3}
                    className="w-full glass-input px-4 py-3 bg-glass-bg border border-glass-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-violet-500/50 overflow-hidden"
                  />
                </div>

                {modal.mode === 'create' && (
                  <>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-medium mb-2">
                        <FileText size={14} className="text-blue-400" />
                        Product Documentation
                      </label>
                      <textarea
                        value={modal.productDocs}
                        onChange={(e) => setModal(prev => ({ ...prev, productDocs: e.target.value }))}
                        placeholder="Paste core product capabilities and value propositions..."
                        rows={3}
                        className="w-full glass-input px-4 py-3 bg-glass-bg border border-glass-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-violet-500/50 overflow-hidden"
                      />
                    </div>
                  </>
                )}
                
                {/* CSV Upload Zone */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium mb-2">
                    <FileText size={14} className="text-blue-400" />
                    Import CSV Leads
                  </label>
                  <label
                    className={cn(
                      "relative flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer group overflow-hidden",
                      modal.csvFile
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : "border-glass-border hover:border-violet-500/40 hover:bg-violet-500/5 bg-glass-bg"
                    )}
                  >
                    <input
                      type="file"
                      accept=".csv"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setModal(prev => ({ ...prev, csvFile: file }));
                      }}
                    />
                    <div className="flex flex-col items-center gap-2 py-4 px-4">
                      {modal.csvFile ? (
                        <>
                          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 animate-in zoom-in-50 duration-300">
                            <Check size={24} />
                          </div>
                          <div className="text-center animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <p className="text-sm font-medium text-emerald-300">{modal.csvFile.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{(modal.csvFile.size / 1024).toFixed(1)} KB • Click to replace</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 group-hover:scale-110 group-hover:bg-violet-500/20 transition-all duration-300">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="17 8 12 3 7 8" />
                              <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                              <span className="text-violet-400 font-medium">Click to upload</span> or drag & drop
                            </p>
                            <p className="text-xs text-muted-foreground/60 mt-0.5">CSV files only • LinkedIn Sales Navigator exports supported</p>
                          </div>
                        </>
                      )}
                    </div>
                  </label>
                </div>
                
                {modal.mode === 'create' && (
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium mb-2">
                      <Search size={14} className="text-violet-400" />
                      Target Search Keywords
                    </label>
                    <Input
                      type="text"
                      value={modal.keywords}
                      onChange={(e) => setModal(prev => ({ ...prev, keywords: e.target.value }))}
                      placeholder="Head of Growth, Director of Sales, VP Engineering"
                      className="glass-input bg-glass-bg border-glass-border"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Comma-separated job titles or keywords for lead discovery.</p>
                  </div>
                )}
                
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-6 pt-4 border-t border-glass-border shrink-0">
                <Button
                  variant="outline"
                  onClick={closeModal}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving || !modal.name.trim()}
                  className="flex-1 gap-2 bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-50"
                >
                  {saving ? (
                    <><Loader2 size={14} className="animate-spin" /> Saving...</>
                  ) : (
                    <><Save size={14} /> {modal.mode === 'create' ? 'Create Campaign' : 'Save Changes'}</>
                  )}
                </Button>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  )
}
