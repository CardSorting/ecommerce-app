import jwt from 'jsonwebtoken'

// JWT secret for token verification
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

interface CartItem {
  id: number
  user_id: number
  product_id: number
  quantity: number
  created_at: string
}

interface Product {
  id: number
  name: string
  price: number
  images?: string
}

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

  if (method === 'GET') {
    // Fetch user's cart
    try {
      const result = await globalThis.$db.query(`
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

      const items = result.rows.map((row: any) => ({
        id: row.id,
        product_id: row.product_id,
        name: row.name,
        price: parseFloat(row.price),
        quantity: row.quantity,
        image: row.images ? JSON.parse(row.images)[0] : null
      }))

      return { items }
    } catch (error) {
      console.error('Error fetching cart:', error)
      throw createError({
        statusCode: 500,
        statusMessage: 'Internal server error'
      })
    }
  }

  if (method === 'POST') {
    // Add item to cart
    const body = await readBody(event)
    const { product_id, quantity = 1 } = body

    if (!product_id || quantity < 1) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid request data'
      })
    }

    try {
      // Check if product exists
      const productResult = await globalThis.$db.query(
        'SELECT id, name, price, images FROM products WHERE id = $1',
        [product_id]
      )

      if (productResult.rows.length === 0) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Product not found'
        })
      }

      const product = productResult.rows[0]

      // Check if item already exists in cart
      const existingItemResult = await globalThis.$db.query(
        'SELECT id, quantity FROM cart WHERE user_id = $1 AND product_id = $2',
        [userId, product_id]
      )

      if (existingItemResult.rows.length > 0) {
        // Update existing item
        const newQuantity = existingItemResult.rows[0].quantity + quantity
        await globalThis.$db.query(
          'UPDATE cart SET quantity = $1 WHERE user_id = $2 AND product_id = $3',
          [newQuantity, userId, product_id]
        )
      } else {
        // Add new item
        await globalThis.$db.query(
          'INSERT INTO cart (user_id, product_id, quantity) VALUES ($1, $2, $3)',
          [userId, product_id, quantity]
        )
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
      console.error('Error adding item to cart:', error)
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
