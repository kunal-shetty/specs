// Session types
export interface Session {
  id: string
  user_id: string
  title: string
  description?: string
  created_at: string
  updated_at: string
  status: 'active' | 'archived'
}

// Generation types
export interface Generation {
  id: string
  session_id: string
  prompt: string
  status: 'queued' | 'in_progress' | 'completed' | 'failed'
  created_at: string
  completed_at?: string
  error?: string
}

// Agent names
export type AgentName = 'manager' | 'planner' | 'backend' | 'frontend' | 'reviewer' | 'tester'

// Agent output types
export interface AgentOutput {
  id: string
  generation_id: string
  agent_name: AgentName
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  input: string
  output?: Record<string, any>
  error?: string
  started_at?: string
  completed_at?: string
  sequence_number: number
  created_at: string
}

// Artifact types
export interface Artifact {
  id: string
  generation_id: string
  artifact_type: 'code' | 'tree' | 'test' | 'summary'
  name: string
  content: string
  language?: string
  created_at: string
}

// WebSocket message types
export interface WSMessage {
  type: 'agent_start' | 'agent_progress' | 'agent_complete' | 'artifact_created' | 'generation_complete' | 'error'
  data: Record<string, any>
  timestamp: string
}

// Agent execution context
export interface AgentContext {
  generation_id: string
  session_id: string
  previous_outputs: Map<AgentName, Record<string, any>>
  artifacts: Artifact[]
}

// API Response types
export interface APIResponse<T> {
  success: boolean
  data?: T
  error?: string
}
