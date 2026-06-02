'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { Button } from '@/components/ui/button'
import { useEngineStatus } from '@/hooks/useEngineStatus'
import { Activity, AlertTriangle, CheckCircle2, Clock, Loader2, Play, RefreshCw, Square, Terminal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

function formatUptime(seconds: number) {
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${h}h ${m}m`
}

function stripAnsi(line: string) {
  return line.replace(/\x1B\[[0-9;]*m/g, '')
}

function lineClass(line: string) {
  const text = stripAnsi(line).toLowerCase()
  if (text.includes('error') || text.includes('[err]')) return 'text-red-400'
  if (text.includes('warn') || text.includes('[wrn]')) return 'text-amber-400'
  if (text.includes('running') || text.includes('[inf]') || text.includes('started')) return 'text-emerald-400'
  return 'text-zinc-300'
}

export default function EnginePage() {
  const { status, isLoading, logs, startEngine, stopEngine, fetchLogs, refresh } = useEngineStatus()
  const [busy, setBusy] = useState<'start' | 'stop' | 'restart' | null>(null)
  const [autoScroll, setAutoScroll] = useState(true)
  const logEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchLogs()
    const interval = setInterval(fetchLogs, 5000)
    return () => clearInterval(interval)
  }, [fetchLogs])

  useEffect(() => {
    if (autoScroll) {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [logs, autoScroll])

  const handleStart = async () => {
    setBusy('start')
    try {
      await startEngine()
      setTimeout(fetchLogs, 800)
    } finally {
      setBusy(null)
    }
  }

  const handleStop = async () => {
    setBusy('stop')
    try {
      await stopEngine()
      setTimeout(fetchLogs, 800)
    } finally {
      setBusy(null)
    }
  }

  const handleRestart = async () => {
    setBusy('restart')
    try {
      await stopEngine()
      await new Promise(resolve => setTimeout(resolve, 1800))
      await startEngine()
      setTimeout(fetchLogs, 800)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold mb-2">Engine Control</h2>
          <p className="text-muted-foreground">Start, stop, restart, and inspect the OXORAY engine.</p>
        </div>
        <Button variant="outline" size="sm" onClick={refresh} className="gap-2">
          <RefreshCw size={14} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Status</p>
          <div className="flex items-center gap-3">
            <div className={`size-11 rounded-lg flex items-center justify-center ${status.isRunning ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
              <Activity size={20} />
            </div>
            <div>
              <p className="text-lg font-semibold">{status.isRunning ? 'Running' : 'Stopped'}</p>
              <p className="text-xs text-muted-foreground">{isLoading ? 'Checking...' : 'Engine state'}</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">PID</p>
          <p className="text-3xl font-bold">{status.pid || '-'}</p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Tasks Done</p>
          <p className="flex items-center gap-2 text-3xl font-bold">
            <CheckCircle2 size={20} className="text-emerald-400" />
            {status.messagesProcessed}
          </p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Errors</p>
          <p className="flex items-center gap-2 text-3xl font-bold">
            <AlertTriangle size={20} className={status.errorsCount ? 'text-amber-400' : 'text-white/35'} />
            {status.errorsCount}
          </p>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">Engine Controls</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Last check: {status.lastHealthCheck ? new Date(status.lastHealthCheck).toLocaleTimeString() : '-'}
              {status.uptime > 0 ? ` · Uptime ${formatUptime(status.uptime)}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {status.isRunning ? (
              <Button onClick={handleStop} disabled={busy !== null} className="gap-2 bg-red-600/85 hover:bg-red-500 text-white">
                {busy === 'stop' ? <Loader2 size={16} className="animate-spin" /> : <Square size={16} />}
                Stop Engine
              </Button>
            ) : (
              <Button onClick={handleStart} disabled={busy !== null || isLoading} className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white">
                {busy === 'start' ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                Start Engine
              </Button>
            )}
            <Button onClick={handleRestart} disabled={busy !== null} variant="outline" className="gap-2">
              {busy === 'restart' ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
              Restart
            </Button>
            <Button onClick={fetchLogs} variant="outline" className="gap-2">
              <Terminal size={16} />
              Refresh Logs
            </Button>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-glass-border">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Terminal size={18} />
            Terminal Logs
          </h3>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={event => setAutoScroll(event.target.checked)}
              className="accent-violet-500"
            />
            Auto-scroll
          </label>
        </div>
        <div className="h-[520px] overflow-y-auto bg-zinc-950 p-4 font-mono text-xs leading-relaxed">
          {logs ? (
            logs.split('\n').map((line, index) => (
              <div key={`${index}-${line.slice(0, 12)}`} className={`whitespace-pre-wrap break-words py-0.5 ${lineClass(line)}`}>
                {stripAnsi(line)}
              </div>
            ))
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
              <Clock size={28} className="mb-3 opacity-50" />
              <p>No logs yet. Start the engine to generate terminal output.</p>
            </div>
          )}
          <div ref={logEndRef} />
        </div>
      </GlassCard>
    </div>
  )
}
