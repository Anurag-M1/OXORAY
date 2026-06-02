'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { useConversations } from '@/hooks/useConversations'
import { Badge } from '@/components/ui/badge'
import { useState, useRef, useEffect } from 'react'
import { MessageCircle, Send, RefreshCw } from 'lucide-react'

export default function ConversationsPage() {
  const { conversations, isLoading, addMessage, refresh } = useConversations()
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Select first conversation when loaded
  useEffect(() => {
    if (conversations.length > 0 && !selectedConvId) {
      setSelectedConvId(conversations[0].id)
    }
  }, [conversations, selectedConvId])

  const selectedConv = conversations.find(c => c.id === selectedConvId)

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [selectedConv?.messages])

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    
    return date.toLocaleDateString()
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConvId || sending) return
    
    setSending(true)
    const message = {
      id: `msg-${Date.now()}`,
      sender: 'user' as const,
      text: newMessage,
      timestamp: new Date().toISOString(),
    }
    
    setNewMessage('')
    await addMessage(selectedConvId, message)
    setSending(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold mb-2">Conversations</h2>
          <p className="text-muted-foreground">Loading conversations from backend...</p>
        </div>
        <GlassCard className="p-12 text-center">
          <div className="animate-pulse flex flex-col items-center gap-3">
            <MessageCircle size={48} className="text-muted-foreground" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </GlassCard>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Conversations</h2>
          <p className="text-muted-foreground">
            {conversations.length > 0
              ? `${conversations.length} conversations from LinkedIn`
              : 'No conversations yet — the engine will sync them after connecting with leads'}
          </p>
        </div>
        <button
          onClick={refresh}
          className="p-2 rounded-lg hover:bg-glass-bg transition-colors"
          title="Refresh conversations"
        >
          <RefreshCw size={18} className="text-muted-foreground" />
        </button>
      </div>

      {conversations.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <MessageCircle size={48} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-medium mb-2">No conversations yet</p>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Conversations will appear here once the engine starts connecting with leads and syncing messages from LinkedIn.
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
          {/* Conversation List */}
          <div className="lg:col-span-1">
            <GlassCard className="h-full flex flex-col overflow-hidden">
              <div className="p-4 border-b border-glass-border">
                <h3 className="font-semibold text-sm">Conversations ({conversations.length})</h3>
              </div>
              <div className="flex-1 overflow-y-auto space-y-1 p-2">
                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConvId(conv.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedConvId === conv.id
                        ? 'bg-glass-bg-hover border border-glass-border-hover'
                        : 'hover:bg-glass-bg'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="font-medium text-sm truncate">{conv.leadName}</p>
                      {conv.unreadCount > 0 && (
                        <Badge className="bg-accent-linkedin text-white text-xs">
                          {conv.unreadCount}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{conv.lastMessage}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(conv.lastMessageTime)}</p>
                  </button>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-2">
            {selectedConv ? (
              <GlassCard className="h-full flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-glass-border flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{selectedConv.leadName}</p>
                    <p className="text-xs text-muted-foreground">{selectedConv.leadTitle} at {selectedConv.company}</p>
                  </div>
                  {selectedConv.manualOverride && (
                    <Badge className="bg-warning/20 text-warning border-warning/30">Manual</Badge>
                  )}
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {selectedConv.messages.length > 0 ? (
                    selectedConv.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs px-4 py-2 rounded-lg ${
                            msg.sender === 'user'
                              ? 'bg-accent-linkedin text-white'
                              : 'bg-glass-bg text-foreground'
                          }`}
                        >
                          <p className="text-sm">{msg.text}</p>
                          <p className={`text-xs mt-1 ${
                            msg.sender === 'user' ? 'text-white/70' : 'text-muted-foreground'
                          }`}>
                            {new Date(msg.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                      No messages in this conversation yet
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-glass-border">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={sending}
                      className="flex-1 glass-input bg-glass-bg border-glass-border text-sm px-4 py-2 rounded-lg border"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sending}
                      className="p-2 rounded-lg bg-accent-linkedin hover:bg-accent-linkedin/90 text-white transition-colors disabled:opacity-50"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </GlassCard>
            ) : (
              <GlassCard className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">Select a conversation to view messages</p>
              </GlassCard>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
