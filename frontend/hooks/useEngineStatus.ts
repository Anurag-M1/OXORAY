'use client'

import { useEffect, useState, useCallback } from 'react'

interface EngineStatus {
  isRunning: boolean
  pid: number | null
  uptime: number
  messagesProcessed: number
  errorsCount: number
  lastHealthCheck: string
}

const defaultStatus: EngineStatus = {
  isRunning: false,
  pid: null,
  uptime: 0,
  messagesProcessed: 0,
  errorsCount: 0,
  lastHealthCheck: new Date().toISOString(),
}

export function useEngineStatus() {
  const [status, setStatus] = useState<EngineStatus>(defaultStatus)
  const [isLoading, setIsLoading] = useState(true)
  const [logs, setLogs] = useState('')

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/engine/status/')
      if (res.ok) {
        const data = await res.json()
        setStatus(data)
      }
    } catch (e) {
      console.error('Error fetching engine status:', e)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/engine/logs/')
      if (res.ok) {
        const data = await res.json()
        setLogs(data.logs || '')
      }
    } catch (e) {
      console.error('Error fetching engine logs:', e)
    }
  }, [])

  const startEngine = useCallback(async () => {
    try {
      const res = await fetch('/api/engine/start/', { method: 'POST' })
      if (res.ok) {
        await fetchStatus()
      }
    } catch (e) {
      console.error('Error starting engine:', e)
    }
  }, [fetchStatus])

  const stopEngine = useCallback(async () => {
    try {
      const res = await fetch('/api/engine/stop/', { method: 'POST' })
      if (res.ok) {
        await fetchStatus()
      }
    } catch (e) {
      console.error('Error stopping engine:', e)
    }
  }, [fetchStatus])

  useEffect(() => {
    fetchStatus()
    // Poll every 10 seconds
    const interval = setInterval(fetchStatus, 10000)
    return () => clearInterval(interval)
  }, [fetchStatus])

  return {
    status,
    isLoading,
    logs,
    startEngine,
    stopEngine,
    fetchLogs,
    refresh: fetchStatus,
  }
}
