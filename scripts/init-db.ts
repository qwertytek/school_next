#!/usr/bin/env tsx

/**
 * Database initialization script
 * This script sets up the database, runs migrations, and seeds initial data
 */

import { execSync } from 'child_process'
import { checkDatabaseHealth, connectDB, disconnectDB } from '../src/lib/db'

async function initializeDatabase() {
  console.log('🚀 Starting database initialization...')
  
  try {
    // Step 1: Check if database is accessible
    console.log('📡 Checking database connection...')
    const healthCheck = await checkDatabaseHealth()
    
    if (!healthCheck.isHealthy) {
      throw new Error(`Database health check failed: ${healthCheck.error}`)
    }
    
    console.log(`✅ Database is healthy (latency: ${healthCheck.latency}ms)`)
    
    // Step 2: Generate Prisma client
    console.log('🔧 Generating Prisma client...')
    execSync('npx prisma generate', { stdio: 'inherit' })
    
    // Step 3: Run migrations
    console.log('🔄 Running database migrations...')
    execSync('npx prisma migrate deploy', { stdio: 'inherit' })
    
    // Step 4: Seed database (optional, only if SEED_DATABASE env var is set)
    if (process.env.SEED_DATABASE === 'true') {
      console.log('🌱 Seeding database with initial data...')
      execSync('npm run db:seed', { stdio: 'inherit' })
    }
    
    console.log('🎉 Database initialization completed successfully!')
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    process.exit(1)
  } finally {
    await disconnectDB()
  }
}

// Handle script execution
if (require.main === module) {
  initializeDatabase()
}