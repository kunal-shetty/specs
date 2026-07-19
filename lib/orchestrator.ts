import { generateText } from 'ai'
import { v4 as uuidv4 } from 'uuid'
import pool from './db'
import { AGENT_PROMPTS } from './agent-prompts'
import {
  Generation,
  AgentOutput,
  Artifact,
  AgentName,
  AgentContext,
} from './types'

const AGENT_SEQUENCE: AgentName[] = [
  'manager',
  'planner',
  'backend',
  'frontend',
  'reviewer',
  'tester',
]

export class Orchestrator {
  private ws: any = null

  constructor(ws?: any) {
    this.ws = ws
  }

  private async broadcast(message: {
    type: string
    data: Record<string, any>
    timestamp: string
  }) {
    if (this.ws) {
      this.ws.send(JSON.stringify(message))
    }
  }

  async executeGeneration(
    generationId: string,
    sessionId: string,
    prompt: string,
    modelId: string = 'gpt-4-turbo'
  ) {
    const context: AgentContext = {
      generation_id: generationId,
      session_id: sessionId,
      previous_outputs: new Map(),
      artifacts: [],
    }

    try {
      // Update generation status
      await pool.query(
        'UPDATE generations SET status = $1 WHERE id = $2',
        ['in_progress', generationId]
      )

      // Execute each agent in sequence
      for (let i = 0; i < AGENT_SEQUENCE.length; i++) {
        const agentName = AGENT_SEQUENCE[i]
        const agentInput = this.prepareAgentInput(
          agentName,
          prompt,
          context
        )

        // Create agent output record
        const outputId = uuidv4()
        await pool.query(
          `INSERT INTO agent_outputs 
           (id, generation_id, agent_name, status, input, sequence_number, started_at)
           VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)`,
          [
            outputId,
            generationId,
            agentName,
            'in_progress',
            JSON.stringify(agentInput),
            i + 1,
          ]
        )

        // Broadcast agent start
        await this.broadcast({
          type: 'agent_start',
          data: {
            agent_name: agentName,
            sequence: i + 1,
            total: AGENT_SEQUENCE.length,
          },
          timestamp: new Date().toISOString(),
        })

        try {
          // Call Claude API via AI SDK
          const result = await generateText({
            model: modelId,
            system: AGENT_PROMPTS[agentName as AgentName],
            prompt: JSON.stringify(agentInput),
            temperature: 0.7,
            maxTokens: 4000,
          })

          // Parse agent output
          let agentOutput: Record<string, any>
          try {
            agentOutput = JSON.parse(result.text)
          } catch (e) {
            // If not JSON, wrap in object
            agentOutput = { raw_output: result.text }
          }

          // Store in context
          context.previous_outputs.set(agentName, agentOutput)

          // Extract and store artifacts
          if (agentOutput.files) {
            for (const file of agentOutput.files) {
              const artifactId = uuidv4()
              const artifactType =
                agentName === 'tester' ? 'test' : 'code'
              
              await pool.query(
                `INSERT INTO artifacts 
                 (id, generation_id, artifact_type, name, content, language)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [
                  artifactId,
                  generationId,
                  artifactType,
                  file.path,
                  file.content,
                  file.language || 'typescript',
                ]
              )

              context.artifacts.push({
                id: artifactId,
                generation_id: generationId,
                artifact_type: artifactType,
                name: file.path,
                content: file.content,
                language: file.language,
                created_at: new Date().toISOString(),
              })
            }
          }

          // Update agent output with results
          await pool.query(
            `UPDATE agent_outputs 
             SET status = $1, output = $2, completed_at = CURRENT_TIMESTAMP
             WHERE id = $3`,
            ['completed', JSON.stringify(agentOutput), outputId]
          )

          // Broadcast agent complete
          await this.broadcast({
            type: 'agent_complete',
            data: {
              agent_name: agentName,
              sequence: i + 1,
              output_summary: this.summarizeOutput(agentOutput),
              artifact_count: agentOutput.files?.length || 0,
            },
            timestamp: new Date().toISOString(),
          })
        } catch (error) {
          // Handle agent failure
          const errorMessage =
            error instanceof Error ? error.message : 'Unknown error'

          await pool.query(
            `UPDATE agent_outputs 
             SET status = $1, error = $2, completed_at = CURRENT_TIMESTAMP
             WHERE id = $3`,
            ['failed', errorMessage, outputId]
          )

          await this.broadcast({
            type: 'error',
            data: {
              agent_name: agentName,
              error: errorMessage,
              recoverable: false,
            },
            timestamp: new Date().toISOString(),
          })

          throw new Error(`Agent ${agentName} failed: ${errorMessage}`)
        }
      }

      // Mark generation as complete
      await pool.query(
        `UPDATE generations 
         SET status = $1, completed_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        ['completed', generationId]
      )

      await this.broadcast({
        type: 'generation_complete',
        data: {
          generation_id: generationId,
          artifact_count: context.artifacts.length,
          duration_ms: Date.now(),
        },
        timestamp: new Date().toISOString(),
      })

      return {
        success: true,
        generation_id: generationId,
        artifacts: context.artifacts,
      }
    } catch (error) {
      // Mark generation as failed
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error'

      await pool.query(
        `UPDATE generations 
         SET status = $1, error = $2, completed_at = CURRENT_TIMESTAMP
         WHERE id = $3`,
        ['failed', errorMessage, generationId]
      )

      await this.broadcast({
        type: 'error',
        data: {
          generation_id: generationId,
          error: errorMessage,
        },
        timestamp: new Date().toISOString(),
      })

      throw error
    }
  }

  private prepareAgentInput(
    agentName: AgentName,
    initialPrompt: string,
    context: AgentContext
  ): Record<string, any> {
    const previousOutputs = Array.from(
      context.previous_outputs.entries()
    ).reduce((acc, [key, val]) => ({ ...acc, [key]: val }), {})

    switch (agentName) {
      case 'manager':
        return {
          user_requirements: initialPrompt,
        }
      case 'planner':
        return previousOutputs['manager'] || {}
      case 'backend':
        return {
          architecture: previousOutputs['planner']?.architecture,
          backend: previousOutputs['planner']?.backend,
          database: previousOutputs['planner']?.database,
          api_endpoints: previousOutputs['planner']?.api_endpoints,
          tech_stack: previousOutputs['manager']?.tech_stack,
        }
      case 'frontend':
        return {
          architecture: previousOutputs['planner']?.architecture,
          frontend: previousOutputs['planner']?.frontend,
          api_endpoints: previousOutputs['planner']?.api_endpoints,
          tech_stack: previousOutputs['manager']?.tech_stack,
        }
      case 'reviewer':
        return {
          backend_files: previousOutputs['backend']?.files,
          frontend_files: previousOutputs['frontend']?.files,
          api_endpoints: previousOutputs['planner']?.api_endpoints,
          requirements: previousOutputs['manager']?.requirements,
        }
      case 'tester':
        return {
          backend_files: previousOutputs['backend']?.files,
          frontend_files: previousOutputs['frontend']?.files,
          api_endpoints: previousOutputs['planner']?.api_endpoints,
          requirements: previousOutputs['manager']?.requirements,
          review_notes: previousOutputs['reviewer'],
        }
      default:
        return {}
    }
  }

  private summarizeOutput(output: Record<string, any>): string {
    if (output.files) {
      return `Generated ${output.files.length} files`
    }
    if (output.approval_status) {
      return `Review: ${output.approval_status}`
    }
    if (output.test_strategy) {
      return `Created test suite with ${
        (output.unit_tests?.length || 0) +
        (output.integration_tests?.length || 0)
      } test files`
    }
    return 'Completed'
  }
}
