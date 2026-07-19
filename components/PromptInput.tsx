'use client'

import { useAppStore } from '@/lib/store'
import { Send, Loader } from 'lucide-react'
import { useState } from 'react'

export function PromptInput() {
  const { currentSession, generationStatus, startGeneration } = useAppStore()
  const [prompt, setPrompt] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!prompt.trim() || !currentSession || isLoading) return

    setIsLoading(true)
    try {
      await startGeneration(prompt)
      setPrompt('')
    } catch (error) {
      console.error('Failed to start generation:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const isProcessing = generationStatus === 'in_progress'

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-border bg-background p-4"
    >
      <div className="flex gap-2">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            currentSession
              ? 'Describe your project... (e.g., Build a todo app with React)'
              : 'Create a session first'
          }
          disabled={!currentSession || isLoading || isProcessing}
          rows={3}
          className="flex-1 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={
            !prompt.trim() || !currentSession || isLoading || isProcessing
          }
          className="self-end rounded-lg bg-primary px-3 py-2 text-primary-foreground hover:opacity-90 disabled:opacity-50 transition flex items-center gap-2"
        >
          {isLoading || isProcessing ? (
            <>
              <Loader className="h-4 w-4 animate-spin" />
              <span className="text-xs">Generating...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span className="text-xs">Generate</span>
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-muted-foreground mt-2">
        The AI will generate code across 6 agents: Manager → Planner → Backend →
        Frontend → Reviewer → Tester
      </p>
    </form>
  )
}
