import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { APIResponse, Artifact } from '@/lib/types'

export async function GET(req: NextRequest) {
  try {
    const generationId = req.nextUrl.searchParams.get('generation_id')
    const artifactType = req.nextUrl.searchParams.get('type')

    if (!generationId) {
      return NextResponse.json(
        {
          success: false,
          error: 'generation_id is required',
        } as APIResponse<null>,
        { status: 400 }
      )
    }

    let query = `SELECT * FROM artifacts WHERE generation_id = $1`
    const params: any[] = [generationId]

    if (artifactType) {
      query += ` AND artifact_type = $2`
      params.push(artifactType)
    }

    query += ` ORDER BY created_at ASC`

    const result = await pool.query(query, params)

    const response: APIResponse<Artifact[]> = {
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
