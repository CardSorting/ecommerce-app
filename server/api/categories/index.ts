import { createClient } from '@vercel/postgres'

export default defineEventHandler(async (event) => {
  const client = globalThis.$db

  try {
    const { rows: categories } = await client.query(`
      SELECT
        c.*,
        COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id, c.name, c.slug, c.description, c.created_at
      ORDER BY c.name ASC
    `)

    return {
      success: true,
      categories
    }

  } catch (error) {
    console.error('Error fetching categories:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch categories'
    })
  }
})
