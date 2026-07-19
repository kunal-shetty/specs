'use client'

import { useAppStore } from '@/lib/store'
import { Check, Clock, AlertCircle, Zap } from 'lucide-react'
import { ExportButton } from './ExportButton'

const AGENTS = [
  { name: 'manager', label: 'Manager', icon: '📋' },
  { name: 'planner', label: 'Planner', icon: '🗺️' },
  { name: 'backend', label: 'Backend', icon: '⚙️' },
  { name: 'frontend', label: 'Frontend', icon: '🎨' },
  { name: 'reviewer', label: 'Reviewer', icon: '✅' },
  { name: 'tester', label: 'Tester', icon: '🧪' },
]

export function StreamingOutput() {
  const {
    generationStatus,
    generationError,
    currentAgentName,
    agentProgress,
    agentOutputs,
  } = useAppStore()

  if (generationStatus === 'idle') {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-center p-6">
        <Zap className="h-12 w-12 text-muted-foreground/30 mb-4" />
        <h2 className="text-lg font-semibold text-foreground mb-2">
          Ready to generate code
        </h2>
        <p className="text-sm text-muted-foreground max-w-sm">
          Create a new session and enter your project requirements to start code
          generation. The AI will work through 6 sequential agents to build your
          entire codebase.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Agent Pipeline */}
      <div className="border-b border-border p-6">
        <p className="text-xs font-medium text-muted-foreground mb-3">
          GENERATION PIPELINE
        </p>

        <div className="grid grid-cols-6 gap-2">
          {AGENTS.map((agent, idx) => {
            const isActive = currentAgentName === agent.name
            const isCompleted = agentOutputs.some(
              (output) =>
                output.agent_name === agent.name &&
                output.status === 'completed'
            )
            const isFailed = agentOutputs.some(
              (output) =>
                output.agent_name === agent.name && output.status === 'failed'
            )

            return (
              <div
                key={agent.name}
                className={`relative flex flex-col items-center rounded-lg border px-3 py-3 transition ${
                  isActive
                    ? 'border-primary bg-primary/10'
                    : isCompleted
                      ? 'border-green-500/50 bg-green-500/5'
                      : isFailed
                        ? 'border-red-500/50 bg-red-500/5'
                        : 'border-border bg-muted/30'
                }`}
              >
                <span className="text-lg mb-1">{agent.icon}</span>
                <p className="text-xs font-medium text-foreground">
                  {agent.label}
                </p>

                <div className="mt-2">
                  {isActive ? (
                    <Clock className="h-3 w-3 text-primary animate-spin" />
                  ) : isCompleted ? (
                    <Check className="h-3 w-3 text-green-500" />
                  ) : isFailed ? (
                    <AlertCircle className="h-3 w-3 text-red-500" />
                  ) : (
                    <div className="h-3 w-3 rounded-full bg-border" />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-muted-foreground">
              PROGRESS
            </p>
            <p className="text-xs font-semibold text-foreground">
              {Math.round(agentProgress)}%
            </p>
          </div>
          <div className="h-1 w-full rounded-full bg-border overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500"
              style={{ width: `${agentProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Status Messages */}
      {generationStatus === 'failed' && generationError && (
        <div className="border-b border-red-500/30 bg-red-500/10 p-4">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-500">Generation Failed</p>
              <p className="text-xs text-red-500/80 mt-1">{generationError}</p>
            </div>
          </div>
        </div>
      )}

      {generationStatus === 'completed' && (
        <div className="border-b border-green-500/30 bg-green-500/10 p-4">
          <div className="flex gap-3 justify-between items-start">
            <div className="flex gap-3">
              <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-500">
                  Generation Complete
                </p>
                <p className="text-xs text-green-500/80 mt-1">
                  All agents completed successfully. View artifacts below.
                </p>
              </div>
            </div>
            <ExportButton />
          </div>
        </div>
      )}

      {/* Agent Output Details */}
      <div className="flex-1 overflow-y-auto p-6">
        {agentOutputs.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-muted-foreground">
              Waiting for agent outputs...
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {agentOutputs.map((output) => (
              <div
                key={output.id}
                className="rounded-lg border border-border bg-muted/30 p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-foreground capitalize">
                    {output.agent_name}
                  </p>
                  <span
                    className={`text-xs font-medium rounded px-2 py-1 ${
                      output.status === 'completed'
                        ? 'bg-green-500/20 text-green-600'
                        : output.status === 'failed'
                          ? 'bg-red-500/20 text-red-600'
                          : 'bg-blue-500/20 text-blue-600'
                    }`}
                  >
                    {output.status}
                  </span>
                </div>

                {output.output && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {typeof output.output === 'string'
                      ? output.output
                      : JSON.stringify(output.output).slice(0, 100)}
                  </p>
                )}

                {output.error && (
                  <p className="text-xs text-red-500/80 mt-2">{output.error}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
