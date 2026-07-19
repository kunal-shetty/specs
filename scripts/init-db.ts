import pool from '../lib/db'
import { readFileSync } from 'fs'
import { join } from 'path'

async function initDB() {
  try {
    console.log('Initializing database...')

    const schema = readFileSync(join(__dirname, '../lib/schema.sql'), 'utf-8')
    await pool.query(schema)

    console.log('✓ Database initialized successfully')
    process.exit(0)
  } catch (error) {
    console.error('✗ Failed to initialize database:', error)
    process.exit(1)
  }
}

initDB()
