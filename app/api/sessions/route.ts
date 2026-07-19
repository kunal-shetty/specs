import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import pool from '@/lib/db'
import { APIResponse, Session } from '@/lib/types'

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get('user_id') || 'guest'

    const result = await pool.query(
      `SELECT * FROM sessions 
       WHERE user_id = $1 AND status = 'active'
       ORDER BY updated_at DESC
       LIMIT 50`,
      [userId]
    )

    const response: APIResponse<Session[]> = {
      success: true,
      data: result.rows,
    }

    return NextResponse.json(response)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const response: APIResponse<null> = {
      success: false,
      error: message,
    }
    return NextResponse.json(response, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { title, description, user_id = 'guest' } = await req.json()

    if (!title) {
      return NextResponse.json(
        { success: false, error: 'Title is required' } as APIResponse<null>,
        { status: 400 }
      )
    }

    const sessionId = uuidv4()
    const result = await pool.query(
      `INSERT INTO sessions (id, user_id, title, description)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [sessionId, user_id, title, description || null]
    )

    const response: APIResponse<Session> = {
      success: true,
      data: result.rows[0],
    }

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    const response: APIResponse<null> = {
      success: false,
      error: message,
    }
    return NextResponse.json(response, { status: 500 })
  }
}
