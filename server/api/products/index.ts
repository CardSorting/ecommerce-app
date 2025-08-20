import { createClient } from '@vercel/postgres'

export default defineEventHandler(async (event) => {
  const client = globalThis.$db

  try {
    const query = getQuery(event)
    const { category, search, limit = 12, offset = 0 } = query

    let sqlQuery = `
      SELECT
        p.*,
        c.name as category_name,
        c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `
    const params = []
    let paramIndex = 1

    if (category && typeof category === 'string') {
      sqlQuery += ` AND c.slug = $${paramIndex}`
      params.push(category)
      paramIndex++
    }

    if (search && typeof search === 'string') {
      sqlQuery += ` AND (p.name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`
      params.push(`%${search}%`)
      paramIndex++
    }

    sqlQuery += ` ORDER BY p.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`
    params.push(parseInt(String(limit)), parseInt(String(offset)))

    const { rows: products } = await client.query(sqlQuery, params)

    // Parse images JSON for each product
    const formattedProducts = products.map((product: any) => ({
      ...product,
      images: product.images ? JSON.parse(product.images) : []
    }))

    return {
      success: true,
      products: formattedProducts
    }

  } catch (error) {
    console.error('Error fetching products:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch products'
    })
  }
})
