import { createClient } from '@vercel/postgres'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export default defineEventHandler(async (event) => {
  const client = globalThis.$db
  const body = await readBody(event)
  const { email, password, name } = body

  try {
    // Validate input
    if (!email || !password || !name) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Email, password, and name are required'
      })
    }

    // Check if user already exists
    const { rows: existingUsers } = await client.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    )

    if (existingUsers.length > 0) {
      throw createError({
        statusCode: 409,
        statusMessage: 'User already exists'
      })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const { rows: newUser } = await client.query(
      'INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name',
      [email, hashedPassword, name]
    )

    const user = newUser[0]

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    )

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      token
    }

  } catch (error) {
    console.error('Error registering user:', error)
    throw error
  }
})
