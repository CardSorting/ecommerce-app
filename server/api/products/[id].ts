import { createClient } from '@vercel/postgres'

export default defineEventHandler(async (event) => {
  const client = globalThis.$db
  const { id } = getRouterParams(event)

  try {
    const { rows: products } = await client.query(`
      SELECT
        p.*,
        c.name as category_name,
        c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1
    `, [id])

    if (products.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Product not found'
      })
    }

    const product = products[0]
    const formattedProduct = {
      ...product,
      images: product.images ? JSON.parse(product.images) : []
    }

    return {
      success: true,
      product: formattedProduct
    }

  } catch (error) {
    console.error('Error fetching product:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch product'
    })
  }
})
