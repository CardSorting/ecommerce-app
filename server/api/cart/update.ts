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

  if (method === 'PUT') {
    const body = await readBody(event)
    const { product_id, quantity } = body

    if (!product_id || quantity < 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid request data'
      })
    }

    try {
      if (quantity === 0) {
        // Remove item if quantity is 0
        await globalThis.$db.query(
          'DELETE FROM cart WHERE user_id = $1 AND product_id = $2',
          [userId, product_id]
        )
      } else {
        // Update quantity
        const updateResult = await globalThis.$db.query(
          'UPDATE cart SET quantity = $1 WHERE user_id = $2 AND product_id = $3',
          [quantity, userId, product_id]
        )

        if (updateResult.rowCount === 0) {
          throw createError({
            statusCode: 404,
            statusMessage: 'Item not found in cart'
          })
        }
      }

      // Fetch updated cart
      const updatedCartResult = await globalThis.$db.query(`
        SELECT
          c.id,
          c.product_id,
          c.quantity,
          p.name,
          p.price,
          p.images
        FROM cart c
        JOIN products p ON c.product_id = p.id
        WHERE c.user_id = $1
        ORDER BY c.created_at DESC
      `, [userId])

      const items = updatedCartResult.rows.map((row: any) => ({
        id: row.id,
        product_id: row.product_id,
        name: row.name,
        price: parseFloat(row.price),
        quantity: row.quantity,
        image: row.images ? JSON.parse(row.images)[0] : null
      }))

      return { items }
    } catch (error) {
      console.error('Error updating cart item:', error)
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
