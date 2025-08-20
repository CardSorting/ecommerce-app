import jwt from 'jsonwebtoken'

// JWT secret for token verification
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Helper function to verify JWT token
function verifyToken(authHeader: string | null): number | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  try {
    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return decoded.userId
  } catch (error) {
    console.error('Token verification failed:', error)
    return null
  }
}

export default defineEventHandler(async (event) => {
  const method = event.method
  const authHeader = getHeader(event, 'authorization') || null
  const userId = verifyToken(authHeader)

  if (!userId) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized'
    })
  }

  if (method === 'DELETE') {
    try {
      // Clear all items from user's cart
      await globalThis.$db.query(
        'DELETE FROM cart WHERE user_id = $1',
        [userId]
      )

      return { items: [] }
    } catch (error) {
      console.error('Error clearing cart:', error)
      throw createError({
        statusCode: 500,
        statusMessage: 'Internal server error'
      })
    }
  }

  throw createError({
    statusCode: 405,
    statusMessage: 'Method not allowed'
  })
})
