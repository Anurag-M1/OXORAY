'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AlertCircle, Save, RefreshCw, Check, Eye, EyeOff, Loader2, Shield, Sparkles } from 'lucide-react'
import { useEffect, useState, useCallback, useRef } from 'react'

interface SettingsData {
  linkedin_email: string
  linkedin_password: string
  linkedin_has_password: boolean
  linkedin_status: string
  llm_provider: string
  ai_model: string
  llm_api_base: string
  llm_api_key: string
  connect_daily_limit: number
  connect_weekly_limit: number
  follow_up_daily_limit: number
}

const defaultSettings: SettingsData = {
  linkedin_email: '',
  linkedin_password: '',
  linkedin_has_password: false,
  linkedin_status: 'Disconnected',
  llm_provider: 'openai',
  ai_model: '',
  llm_api_base: '',
  llm_api_key: '',
  connect_daily_limit: 20,
  connect_weekly_limit: 100,
  follow_up_daily_limit: 25,
}

const LLM_PROVIDERS = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'google', label: 'Google' },
  { value: 'groq', label: 'Groq' },
  { value: 'mistral', label: 'Mistral' },
  { value: 'cohere', label: 'Cohere' },
  { value: 'openai_compatible', label: 'OpenAI-compatible' },
]

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData>(defaultSettings)
  const [isLoading, setIsLoading] = useState(true)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [showKey, setShowKey] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleResetDb = async () => {
    if (!window.confirm("Are you sure you want to reset the database? (Credentials & API keys will be kept safe)")) {
      return
    }

    setIsResetting(true)
    try {
      const res = await fetch('/api/settings/reset-db/', {
        method: 'POST',
      })
      if (res.ok) {
        alert("Database reset successfully! Reloading...")
        window.location.reload()
      } else {
        alert("Failed to reset database.")
      }
    } catch (e) {
      console.error(e)
      alert("An error occurred while resetting the database.")
    } finally {
      setIsResetting(false)
    }
  }

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings/')
      if (res.ok) {
        const data = await res.json()
        setSettings(data)
      }
    } catch (e) {
      console.error('Error fetching settings:', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current)
    }
  }, [])

  const persistSettings = useCallback(async (data: SettingsData) => {
    setSaveStatus('saving')
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current)
    try {
      const payload: Record<string, unknown> = { ...data }
      // Don't send empty password — only send it when user typed something new
      if (!payload.linkedin_password) {
        delete payload.linkedin_password
      }
      delete payload.linkedin_has_password
      delete payload.linkedin_status

      const res = await fetch('/api/settings/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        setSaveStatus('saved')
        savedTimerRef.current = setTimeout(() => setSaveStatus('idle'), 2500)
      } else {
        setSaveStatus('error')
        savedTimerRef.current = setTimeout(() => setSaveStatus('idle'), 4000)
      }
    } catch (e) {
      console.error('Error saving settings:', e)
      setSaveStatus('error')
      savedTimerRef.current = setTimeout(() => setSaveStatus('idle'), 4000)
    }
  }, [])

  const updateField = useCallback((field: keyof SettingsData, value: string | number | boolean) => {
    setSettings(prev => {
      const next = { ...prev, [field]: value }
      // Debounce the save
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => persistSettings(next), 600)
      return next
    })
  }, [persistSettings])

  if (isLoading) {
    return (
      <div className="space-y-8 max-w-3xl">
        <div>
          <h2 className="text-3xl font-bold mb-2">Settings</h2>
          <p className="text-muted-foreground">Loading configuration...</p>
        </div>
        <GlassCard className="p-12 text-center animate-pulse">
          <p className="text-muted-foreground">Loading settings from backend...</p>
        </GlassCard>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Settings</h2>
          <p className="text-muted-foreground">Configure your OXORAY preferences — changes auto-save instantly</p>
        </div>

        {/* Auto-save status indicator */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-500 ${
          saveStatus === 'saving'
            ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
            : saveStatus === 'saved'
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            : saveStatus === 'error'
            ? 'bg-red-500/20 text-red-300 border border-red-500/30'
            : 'bg-white/5 text-white/40 border border-white/10'
        }`}>
          {saveStatus === 'saving' && (
            <>
              <Loader2 size={14} className="animate-spin" />
              Saving...
            </>
          )}
          {saveStatus === 'saved' && (
            <>
              <Check size={14} />
              Saved
            </>
          )}
          {saveStatus === 'error' && (
            <>
              <AlertCircle size={14} />
              Error
            </>
          )}
          {saveStatus === 'idle' && (
            <>
              <Sparkles size={14} />
              Auto-save on
            </>
          )}
        </div>
      </div>

      {/* LinkedIn Account */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-blue-500/20">
            <Shield size={18} className="text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold">LinkedIn Account</h3>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">LinkedIn Email</label>
            <Input
              type="email"
              value={settings.linkedin_email}
              onChange={(e) => updateField('linkedin_email', e.target.value)}
              placeholder="your-email@example.com"
              className="glass-input bg-glass-bg border-glass-border"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              LinkedIn Password
              {settings.linkedin_has_password && !settings.linkedin_password && (
                <span className="ml-2 text-xs text-emerald-400 font-normal">● Saved</span>
              )}
            </label>
            <div className="flex gap-2">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={settings.linkedin_password}
                onChange={(e) => updateField('linkedin_password', e.target.value)}
                placeholder={settings.linkedin_has_password ? '••••••••••••' : 'Enter your LinkedIn password'}
                className="glass-input bg-glass-bg border-glass-border flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPassword(!showPassword)}
                className="text-xs px-3 border-glass-border hover:bg-white/10"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1.5 opacity-60">
              Used for automated LinkedIn login. Stored securely in your local database.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Account Status</label>
            <div className={`flex items-center gap-3 p-3 rounded-lg border ${
              settings.linkedin_status === 'Connected'
                ? 'bg-success/20 border-success/30'
                : 'bg-danger/20 border-danger/30'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                settings.linkedin_status === 'Connected' ? 'bg-success animate-pulse' : 'bg-danger'
              }`} />
              <span className="text-sm font-medium">{settings.linkedin_status}</span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* LLM Configuration */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-violet-500/20">
            <Sparkles size={18} className="text-violet-400" />
          </div>
          <h3 className="text-lg font-semibold">LLM Configuration</h3>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">LLM Provider</label>
            <select
              value={settings.llm_provider}
              onChange={(e) => updateField('llm_provider', e.target.value)}
              className="w-full glass-input px-4 py-2 bg-glass-bg border border-glass-border rounded-lg"
            >
              {LLM_PROVIDERS.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">AI Model</label>
            <Input
              type="text"
              value={settings.ai_model}
              onChange={(e) => updateField('ai_model', e.target.value)}
              placeholder="e.g. gpt-4o, claude-sonnet-4-20250514, gemini-2.5-flash"
              className="glass-input bg-glass-bg border-glass-border"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">API Key</label>
            <div className="flex gap-2">
              <Input
                type={showKey ? 'text' : 'password'}
                value={settings.llm_api_key}
                onChange={(e) => updateField('llm_api_key', e.target.value)}
                placeholder="sk-..."
                className="glass-input bg-glass-bg border-glass-border flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowKey(!showKey)}
                className="text-xs px-3 border-glass-border hover:bg-white/10"
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </Button>
            </div>
          </div>

          {settings.llm_provider === 'openai_compatible' && (
            <div>
              <label className="block text-sm font-medium mb-2">API Base URL</label>
              <Input
                type="text"
                value={settings.llm_api_base}
                onChange={(e) => updateField('llm_api_base', e.target.value)}
                placeholder="https://api.example.com/v1"
                className="glass-input bg-glass-bg border-glass-border"
              />
            </div>
          )}
        </div>
      </GlassCard>

      {/* Rate Limits */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-amber-500/20">
            <RefreshCw size={18} className="text-amber-400" />
          </div>
          <h3 className="text-lg font-semibold">Rate Limits</h3>
        </div>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Daily Connect Limit</label>
              <Input
                type="number"
                value={settings.connect_daily_limit}
                onChange={(e) => updateField('connect_daily_limit', parseInt(e.target.value) || 0)}
                className="glass-input bg-glass-bg border-glass-border"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Weekly Connect Limit</label>
              <Input
                type="number"
                value={settings.connect_weekly_limit}
                onChange={(e) => updateField('connect_weekly_limit', parseInt(e.target.value) || 0)}
                className="glass-input bg-glass-bg border-glass-border"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Daily Follow-up Limit</label>
              <Input
                type="number"
                value={settings.follow_up_daily_limit}
                onChange={(e) => updateField('follow_up_daily_limit', parseInt(e.target.value) || 0)}
                className="glass-input bg-glass-bg border-glass-border"
              />
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Danger Zone */}
      <GlassCard className="p-6 border-red-500/20 bg-red-500/5">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-red-500/20">
            <AlertCircle size={18} className="text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-red-200">Danger Zone</h3>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Resetting the database will delete all Leads, Deals, Action Logs, Chat History, and scheduled Engine Tasks.
            Your <strong>LinkedIn credentials, rate limits, and API keys will be kept completely safe</strong>.
          </p>

          <div className="flex items-center gap-4">
            <Button
              variant="destructive"
              onClick={handleResetDb}
              disabled={isResetting}
              className="bg-red-600 hover:bg-red-500 text-white font-medium px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
            >
              {isResetting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Resetting Database...
                </>
              ) : (
                'Reset Database'
              )}
            </Button>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
