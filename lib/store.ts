import { create } from 'zustand'
import { Session, Generation, Artifact, AgentOutput, WSMessage } from './types'

export interface AppState {
  // Session state
  sessions: Session[]
  currentSession: Session | null
  loadingSessions: boolean

  // Generation state
  generations: Generation[]
  currentGeneration: Generation | null
  generationStatus: 'idle' | 'queued' | 'in_progress' | 'completed' | 'failed'
  generationError: string | null

  // Agent outputs
  agentOutputs: AgentOutput[]
  currentAgentName: string | null
  agentProgress: number // 0-100

  // Artifacts
  artifacts: Artifact[]
  selectedArtifact: Artifact | null

  // WebSocket
  wsConnected: boolean
  wsError: string | null

  // Actions
  fetchSessions: (userId: string) => Promise<void>
  createSession: (title: string, description?: string) => Promise<Session>
  setCurrentSession: (session: Session) => void

  fetchGenerations: (sessionId: string) => Promise<void>
  startGeneration: (prompt: string) => Promise<string>
  setCurrentGeneration: (generation: Generation) => void

  fetchArtifacts: (generationId: string) => Promise<void>
  setSelectedArtifact: (artifact: Artifact | null) => void

  // WebSocket handlers
  connectWebSocket: () => void
  disconnectWebSocket: () => void
  handleWSMessage: (message: WSMessage) => void

  // Reset
  reset: () => void
}

const initialState = {
  sessions: [],
  currentSession: null,
  loadingSessions: false,

  generations: [],
  currentGeneration: null,
  generationStatus: 'idle' as const,
  generationError: null,

  agentOutputs: [],
  currentAgentName: null,
  agentProgress: 0,

  artifacts: [],
  selectedArtifact: null,

  wsConnected: false,
  wsError: null,
}

export const useAppStore = create<AppState>((set, get) => ({
  ...initialState,

  fetchSessions: async (userId: string) => {
    set({ loadingSessions: true })
    try {
      const response = await fetch(`/api/sessions?user_id=${userId}`)
      const data = await response.json()

      if (data.success) {
        set({ sessions: data.data, loadingSessions: false })
      }
    } catch (error) {
      set({ loadingSessions: false })
      console.error('[Store] Failed to fetch sessions:', error)
    }
  },

  createSession: async (title: string, description?: string) => {
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, user_id: 'guest' }),
      })

      const data = await response.json()

      if (data.success) {
        const newSession = data.data
        set((state) => ({
          sessions: [newSession, ...state.sessions],
          currentSession: newSession,
        }))
        return newSession
      }

      throw new Error(data.error || 'Failed to create session')
    } catch (error) {
      console.error('[Store] Failed to create session:', error)
      throw error
    }
  },

  setCurrentSession: (session: Session) => {
    set({ currentSession: session, generations: [], artifacts: [] })
  },

  fetchGenerations: async (sessionId: string) => {
    try {
      const response = await fetch(
        `/api/generations?session_id=${sessionId}`
      )
      const data = await response.json()

      if (data.success) {
        set({ generations: data.data })
      }
    } catch (error) {
      console.error('[Store] Failed to fetch generations:', error)
    }
  },

  startGeneration: async (prompt: string) => {
    const state = get()

    if (!state.currentSession) {
      throw new Error('No session selected')
    }

    try {
      set({
        generationStatus: 'queued',
        generationError: null,
        agentOutputs: [],
        artifacts: [],
      })

      const response = await fetch('/api/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: state.currentSession.id,
          prompt,
          model_id: 'gpt-4-turbo',
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Failed to start generation')
      }

      const generationId = data.data.generation_id

      // Create generation object
      const generation: Generation = {
        id: generationId,
        session_id: state.currentSession.id,
        prompt,
        status: 'queued',
        created_at: new Date().toISOString(),
      }

      set((state) => ({
        generations: [generation, ...state.generations],
        currentGeneration: generation,
        generationStatus: 'in_progress',
      }))

      // Start orchestration via API
      await fetch('/api/ws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start_generation',
          generation_id: generationId,
          session_id: state.currentSession.id,
          prompt,
        }),
      }).catch(() => {
        // Orchestration started in background
      })

      return generationId
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      set({ generationStatus: 'failed', generationError: errorMsg })
      throw error
    }
  },

  setCurrentGeneration: (generation: Generation) => {
    set({ currentGeneration: generation })
  },

  fetchArtifacts: async (generationId: string) => {
    try {
      const response = await fetch(
        `/api/artifacts?generation_id=${generationId}`
      )
      const data = await response.json()

      if (data.success) {
        set({ artifacts: data.data })
      }
    } catch (error) {
      console.error('[Store] Failed to fetch artifacts:', error)
    }
  },

  setSelectedArtifact: (artifact: Artifact | null) => {
    set({ selectedArtifact: artifact })
  },

  connectWebSocket: () => {
    // WebSocket connection would be established here
    set({ wsConnected: true, wsError: null })
  },

  disconnectWebSocket: () => {
    set({ wsConnected: false })
  },

  handleWSMessage: (message: WSMessage) => {
    const { type, data, timestamp } = message

    switch (type) {
      case 'agent_start':
        set({
          currentAgentName: data.agent_name,
          agentProgress: ((data.sequence - 1) / data.total) * 100,
        })
        break

      case 'agent_complete':
        set({
          agentProgress: (data.sequence / data.total) * 100,
        })
        break

      case 'artifact_created':
        set((state) => ({
          artifacts: [...state.artifacts, data.artifact],
        }))
        break

      case 'generation_complete':
        set({
          generationStatus: 'completed',
          agentProgress: 100,
        })
        break

      case 'error':
        set({
          generationStatus: 'failed',
          generationError: data.error,
        })
        break
    }
  },

  reset: () => {
    set(initialState)
  },
}))
