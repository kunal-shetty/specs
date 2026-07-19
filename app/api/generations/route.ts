import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import pool from '@/lib/db'
import { APIResponse, Generation } from '@/lib/types'
import { Orchestrator } from '@/lib/orchestrator'

export async function POST(req: NextRequest) {
  try {
    const { session_id, prompt, model_id = 'gpt-4-turbo' } = await req.json()

    if (!session_id || !prompt) {
      return NextResponse.json(
        {
          success: false,
          error: 'session_id and prompt are required',
        } as APIResponse<null>,
        { status: 400 }
      )
    }

    // Verify session exists
    const sessionResult = await pool.query(
      'SELECT * FROM sessions WHERE id = $1',
      [session_id]
    )

    if (sessionResult.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Session not found' } as APIResponse<null>,
        { status: 404 }
      )
    }

    const generationId = uuidv4()

    // Create generation record
    await pool.query(
      `INSERT INTO generations (id, session_id, prompt, status)
       VALUES ($1, $2, $3, $4)`,
      [generationId, session_id, prompt, 'queued']
    )

    const response: APIResponse<{ generation_id: string }> = {
      success: true,
      data: { generation_id: generationId },
    }

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { success: false, error: message } as APIResponse<null>,
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get('session_id')

    if (!sessionId) {
      return NextResponse.json(
        {
          success: false,
          error: 'session_id is required',
        } as APIResponse<null>,
        { status: 400 }
      )
    }

    const result = await pool.query(
      `SELECT * FROM generations 
       WHERE session_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [sessionId]
    )

    const response: APIResponse<Generation[]> = {
      success: true,
      data: result.rows,
    }

    return NextResponse.json(response)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { success: false, error: message } as APIResponse<null>,
      { status: 500 }
    )
  }
}
