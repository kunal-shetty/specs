'use client'

import { useAppStore } from '@/lib/store'
import { Zap, Settings } from 'lucide-react'

export function Header() {
  const { currentSession } = useAppStore()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 p-1.5">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground">Specs</h1>
            <p className="text-xs text-muted-foreground">
              AI-powered code generation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {currentSession && (
            <div className="text-right">
              <p className="text-xs font-medium text-foreground">
                {currentSession.title}
              </p>
              <p className="text-xs text-muted-foreground">
                Active session
              </p>
            </div>
          )}
          <button className="rounded-lg p-2 hover:bg-muted">
            <Settings className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      </div>
    </header>
  )
}
