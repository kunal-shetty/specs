'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Header } from '@/components/Header'
import { SessionList } from '@/components/SessionList'
import { StreamingOutput } from '@/components/StreamingOutput'
import { ArtifactViewer } from '@/components/ArtifactViewer'
import { PromptInput } from '@/components/PromptInput'
import { NewSessionModal } from '@/components/NewSessionModal'

export default function Page() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { fetchSessions, currentSession } = useAppStore()

  useEffect(() => {
    // Load sessions on mount
    fetchSessions('guest')
  }, [fetchSessions])

  return (
    <div className="flex h-screen flex-col bg-background">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar with sessions */}
        <div className="w-64 flex-shrink-0">
          <SessionList onNewSession={() => setIsModalOpen(true)} />
        </div>

        {/* Main content area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Streaming output */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <StreamingOutput />
            <PromptInput />
          </div>

          {/* Artifact viewer */}
          <div className="w-96 flex-shrink-0">
            <ArtifactViewer />
          </div>
        </div>
      </div>

      {/* New session modal */}
      <NewSessionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}
