/// <reference types="node" />

import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './server/db/schema/*',
  out: './server/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'REDACTED_SECRET'
  },
  verbose: true,
  strict: true,
})
