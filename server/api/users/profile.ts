import { createClient } from '@vercel/postgres'
import jwt from 'jsonwebtoken'

export default defineEventHandler(async (event) => {
  const client = globalThis.$db
  const method = getMethod(event)

  try {
    // Extract user ID from JWT token
    const authHeader = getHeader(event, 'authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized'
      })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as any
    const userId = decoded.userId

    if (method === 'GET') {
      // Get user profile
      const { rows: users } = await client.query(
        'SELECT id, email, name, role, created_at FROM users WHERE id = $1',
        [userId]
      )

      if (users.length === 0) {
        throw createError({
          statusCode: 404,
          statusMessage: 'User not found'
        })
      }

      return {
        success: true,
        user: users[0]
      }
    }

    if (method === 'PUT') {
      // Update user profile
      const body = await readBody(event)
      const { name, email } = body

      if (!name || !email) {
        throw createError({
          statusCode: 400,
          statusMessage: 'Name and email are required'
        })
      }

      // Check if email is already taken by another user
      const { rows: existingUsers } = await client.query(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email, userId]
      )

      if (existingUsers.length > 0) {
        throw createError({
          statusCode: 409,
          statusMessage: 'Email already in use'
        })
      }

      // Update user
      await client.query(
        'UPDATE users SET name = $1, email = $2 WHERE id = $3',
        [name, email, userId]
      )

      return {
        success: true,
        message: 'Profile updated successfully'
      }
    }

  } catch (error) {
    console.error('Error handling user profile:', error)
    throw error
  }
})
