import { createClient } from '@vercel/postgres'
import jwt from 'jsonwebtoken'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '')

export default defineEventHandler(async (event) => {
  const client = globalThis.$db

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

    // Get cart items
    const { rows: cartItems } = await client.query(`
      SELECT
        c.product_id,
        c.quantity,
        p.price,
        p.name,
        p.images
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

    // Create line items for Stripe
    const lineItems = cartItems.map((item: any) => {
      const images = item.images ? JSON.parse(item.images) : []
      return {
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
            images: images.length > 0 ? [images[0]] : []
          },
          unit_amount: Math.round(parseFloat(item.price) * 100) // Convert to cents
        },
        quantity: item.quantity
      }
    })

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.NUXT_PUBLIC_SITE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NUXT_PUBLIC_SITE_URL}/checkout/cancel`,
      metadata: {
        userId: userId.toString()
      }
    })

    return {
      success: true,
      sessionId: session.id,
      url: session.url
    }

  } catch (error) {
    console.error('Error creating checkout session:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create checkout session'
    })
  }
})
