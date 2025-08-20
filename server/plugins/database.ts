import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import * as schema from '../db/schema/index'

// Type declaration for global database
declare global {
  var $db: {
    drizzle: ReturnType<typeof drizzle>
    query: (sql: string, params?: any[]) => Promise<any>
  }
}

export default defineNitroPlugin(async () => {
  const connectionString = process.env.DATABASE_URL || 'REDACTED_SECRET'

  try {
    // Create postgres client
    const client = postgres(connectionString, { prepare: false })

    // Create drizzle instance
    const db = drizzle(client, { schema })

    // Run migrations
    await migrate(db, { migrationsFolder: 'server/db/migrations' })

    // Insert default categories if they don't exist
    const defaultCategories = [
      { name: 'Electronics', slug: 'electronics', description: 'Electronic devices and gadgets' },
      { name: 'Clothing', slug: 'clothing', description: 'Fashion and apparel' },
      { name: 'Home & Garden', slug: 'home-garden', description: 'Home improvement and garden supplies' },
      { name: 'Books', slug: 'books', description: 'Books and publications' },
      { name: 'Sports', slug: 'sports', description: 'Sports equipment and accessories' }
    ]

    for (const category of defaultCategories) {
      await db.insert(schema.categories).values({
        name: category.name,
        slug: category.slug,
        description: category.description
      }).onConflictDoNothing()
    }

    // Create hybrid database object with both Drizzle and raw query access
    const hybridDb = {
      drizzle: db,
      query: async (sql: string, params?: any[]) => {
        if (params) {
          return client.unsafe(sql, params)
        } else {
          return client.unsafe(sql)
        }
      }
    }

    // Make database available globally
    globalThis.$db = hybridDb

    console.log('PostgreSQL database with Drizzle ORM initialized successfully')

  } catch (error) {
    console.error('Database initialization failed:', error)
    throw error
  }
})
