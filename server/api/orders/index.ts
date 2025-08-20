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
      // Get user's orders
      const { rows: orders } = await client.query(`
        SELECT
          o.*,
          json_agg(
            json_build_object(
              'id', oi.id,
              'product_id', oi.product_id,
              'quantity', oi.quantity,
              'price', oi.price,
              'product_name', p.name,
              'product_images', p.images
            )
          ) as items
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE o.user_id = $1
        GROUP BY o.id
        ORDER BY o.created_at DESC
      `, [userId])

      const formattedOrders = orders.map((order: any) => ({
        ...order,
        items: order.items.filter((item: any) => item.id !== null)
      }))

      return {
        success: true,
        orders: formattedOrders
      }
    }

    if (method === 'POST') {
      // Create new order from cart
      const body = await readBody(event)
      const { shippingAddress, billingAddress } = body

      // Get cart items
      const { rows: cartItems } = await client.query(`
        SELECT
          c.product_id,
          c.quantity,
          p.price,
          p.name
        FROM cart c
        JOIN products p ON c.product_id = p.id
        WHERE c.user_id = $1
      `, [userId])

      if (cartItems.length === 0) {
        throw createError({
          statusCode: 400,
          statusMessage: 'Cart is empty'
        })
      }

      // Calculate total
      const total = cartItems.reduce((sum: number, item: any) =>
        sum + (parseFloat(item.price) * item.quantity), 0
      )

      // Create order
      const { rows: newOrder } = await client.query(
        `INSERT INTO orders (user_id, total, status) VALUES ($1, $2, 'pending') RETURNING id`,
        [userId, total]
      )

      const orderId = newOrder[0].id

      // Create order items
      for (const item of cartItems) {
        await client.query(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
          [orderId, item.product_id, item.quantity, item.price]
        )
      }

      // Clear cart
      await client.query('DELETE FROM cart WHERE user_id = $1', [userId])

      return {
        success: true,
        order: {
          id: orderId,
          total,
          status: 'pending',
          items: cartItems
        }
      }
    }

  } catch (error) {
    console.error('Error handling orders:', error)
    throw error
  }
})
