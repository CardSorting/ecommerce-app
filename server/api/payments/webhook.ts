import { createClient } from '@vercel/postgres'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '')

export default defineEventHandler(async (event) => {
  const client = globalThis.$db
  const body = await readRawBody(event)
  const sig = getHeader(event, 'stripe-signature')

  try {
    if (!body || !sig) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing body or signature'
      })
    }

    // Verify webhook signature
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || ''
    const stripeEvent = stripe.webhooks.constructEvent(body, sig, endpointSecret)

    if (stripeEvent.type === 'checkout.session.completed') {
      const session = stripeEvent.data.object

      // Get user ID from metadata
      const userId = session.metadata?.userId
      if (!userId) {
        console.error('No user ID in session metadata')
        return { received: true }
      }

      // Get cart items and create order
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
        console.error('No cart items found for user:', userId)
        return { received: true }
      }

      // Calculate total
      const total = cartItems.reduce((sum: number, item: any) =>
        sum + (parseFloat(item.price) * item.quantity), 0
      )

      // Create order
      const { rows: newOrder } = await client.query(
        `INSERT INTO orders (user_id, total, status, created_at) VALUES ($1, $2, 'paid', NOW()) RETURNING id`,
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

      console.log(`Order ${orderId} created successfully for user ${userId}`)
    }

    return { received: true }

  } catch (error) {
    console.error('Webhook error:', error)
    throw createError({
      statusCode: 400,
      statusMessage: 'Webhook error'
    })
  }
})
