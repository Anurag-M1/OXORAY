'use client'

import { useState, useEffect } from 'react'
import { Conversation, Message } from '@/data/mockConversations'

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations/')
      if (res.ok) {
        const data = await res.json()
        setConversations(data)
      }
    } catch (e) {
      console.error('Error fetching conversations:', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchConversations()
  }, [])

  const getConversation = (conversationId: string) => {
    return conversations.find(c => c.id === conversationId)
  }

  const addMessage = async (conversationId: string, message: Message) => {
    const conv = conversations.find(c => c.id === conversationId)
    if (!conv) return

    try {
      const res = await fetch(`/api/conversations/${conv.leadId}/send/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message.text })
      })
      if (res.ok) {
        const data = await res.json()
        const serverMsg = data.message || message
        setConversations(prev => prev.map(c =>
          c.id === conversationId
            ? {
                ...c,
                messages: [...c.messages, serverMsg],
                lastMessage: serverMsg.text,
                lastMessageTime: serverMsg.timestamp,
              }
            : c
        ))
      }
    } catch (e) {
      console.error('Error sending message:', e)
      // Optimistic local update even if API fails
      setConversations(prev => prev.map(c =>
        c.id === conversationId
          ? {
              ...c,
              messages: [...c.messages, message],
              lastMessage: message.text,
              lastMessageTime: message.timestamp,
              unreadCount: message.sender === 'lead' ? c.unreadCount + 1 : c.unreadCount,
            }
          : c
      ))
    }
  }

  const markAsRead = (conversationId: string) => {
    setConversations(prev => prev.map(c =>
      c.id === conversationId ? { ...c, unreadCount: 0 } : c
    ))
  }

  const setManualOverride = (conversationId: string, override: boolean) => {
    setConversations(prev => prev.map(c =>
      c.id === conversationId ? { ...c, manualOverride: override } : c
    ))
  }

  return {
    conversations,
    isLoading,
    getConversation,
    addMessage,
    markAsRead,
    setManualOverride,
    refresh: fetchConversations,
  }
}
