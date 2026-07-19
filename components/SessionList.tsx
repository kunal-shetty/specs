'use client'

import { useAppStore } from '@/lib/store'
import { Session } from '@/lib/types'
import { FileText, Plus } from 'lucide-react'
import { useState } from 'react'

interface SessionListProps {
  onNewSession: () => void
}

export function SessionList({ onNewSession }: SessionListProps) {
  const {
    sessions,
    currentSession,
    setCurrentSession,
    fetchGenerations,
  } = useAppStore()
  const [loading, setLoading] = useState(false)

  const handleSelectSession = async (session: Session) => {
    setLoading(true)
    setCurrentSession(session)
    await fetchGenerations(session.id)
    setLoading(false)
  }

  return (
    <div className="flex h-screen flex-col border-r border-border bg-card">
      {/* Sessions Header */}
      <div className="border-b border-border px-4 py-3">
        <button
          onClick={onNewSession}
          className="flex w-full items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Session
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto">
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
            <FileText className="h-8 w-8 text-muted-foreground/50 mb-2" />
            <p className="text-xs text-muted-foreground">
              No sessions yet. Create one to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-3">
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => handleSelectSession(session)}
                disabled={loading}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                  currentSession?.id === session.id
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/50'
                } ${loading ? 'opacity-50' : ''}`}
              >
                <p className="truncate font-medium text-xs">
                  {session.title}
                </p>
                {session.description && (
                  <p className="truncate text-xs text-muted-foreground/70">
                    {session.description}
                  </p>
                )}
                <p className="text-xs text-muted-foreground/50 mt-1">
                  {new Date(session.created_at).toLocaleDateString()}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
