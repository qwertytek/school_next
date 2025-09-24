import { PrismaClient, Prisma } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Enhanced Prisma client configuration
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    errorFormat: 'pretty',
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Database connection utilities
export async function connectDB() {
  try {
    await prisma.$connect()
    console.log('✅ Database connected successfully')
    return true
  } catch (error) {
    console.error('❌ Database connection failed:', error)
    throw new DatabaseError('Failed to connect to database', error)
  }
}

export async function disconnectDB() {
  try {
    await prisma.$disconnect()
    console.log('✅ Database disconnected successfully')
  } catch (error) {
    console.error('❌ Database disconnection failed:', error)
    throw new DatabaseError('Failed to disconnect from database', error)
  }
}

// Enhanced database error handling utilities
export class DatabaseError extends Error {
  public code?: string
  public meta?: any

  constructor(message: string, public originalError?: unknown) {
    super(message)
    this.name = 'DatabaseError'
    
    // Extract Prisma-specific error information
    if (originalError instanceof Prisma.PrismaClientKnownRequestError) {
      this.code = originalError.code
      this.meta = originalError.meta
    }
  }
}

export function handleDatabaseError(error: unknown): never {
  console.error('Database operation failed:', error)
  
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Handle specific Prisma errors
    switch (error.code) {
      case 'P2002':
        throw new DatabaseError('Unique constraint violation', error)
      case 'P2025':
        throw new DatabaseError('Record not found', error)
      case 'P2003':
        throw new DatabaseError('Foreign key constraint violation', error)
      case 'P2016':
        throw new DatabaseError('Query interpretation error', error)
      default:
        throw new DatabaseError(`Database error: ${error.message}`, error)
    }
  }
  
  if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    throw new DatabaseError('Unknown database request error', error)
  }
  
  if (error instanceof Prisma.PrismaClientRustPanicError) {
    throw new DatabaseError('Database engine panic', error)
  }
  
  if (error instanceof Prisma.PrismaClientInitializationError) {
    throw new DatabaseError('Database initialization error', error)
  }
  
  if (error instanceof Prisma.PrismaClientValidationError) {
    throw new DatabaseError('Database validation error', error)
  }
  
  if (error instanceof Error) {
    throw new DatabaseError(error.message, error)
  }
  
  throw new DatabaseError('Unknown database error occurred', error)
}

// Health check utility with detailed diagnostics
export async function checkDatabaseHealth(): Promise<{
  isHealthy: boolean
  latency?: number
  error?: string
}> {
  const startTime = Date.now()
  
  try {
    await prisma.$queryRaw`SELECT 1 as health_check`
    const latency = Date.now() - startTime
    
    return {
      isHealthy: true,
      latency,
    }
  } catch (error) {
    console.error('Database health check failed:', error)
    return {
      isHealthy: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// Connection pool monitoring
export async function getDatabaseStats() {
  try {
    const result = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*) as count FROM pg_stat_activity WHERE state = 'active'
    `
    
    return {
      activeConnections: Number(result[0]?.count || 0),
    }
  } catch (error) {
    console.error('Failed to get database stats:', error)
    return {
      activeConnections: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// Transaction helper with retry logic
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: unknown
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      
      // Don't retry on validation errors or unique constraint violations
      if (error instanceof Prisma.PrismaClientValidationError ||
          (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) {
        throw error
      }
      
      if (attempt === maxRetries) {
        break
      }
      
      console.warn(`Database operation failed (attempt ${attempt}/${maxRetries}), retrying in ${delay}ms...`)
      await new Promise(resolve => setTimeout(resolve, delay))
      delay *= 2 // Exponential backoff
    }
  }
  
  throw lastError
}

// Graceful shutdown handler
export async function gracefulShutdown() {
  console.log('🔄 Shutting down database connections...')
  try {
    await disconnectDB()
    console.log('✅ Database shutdown completed')
  } catch (error) {
    console.error('❌ Error during database shutdown:', error)
  }
}

// Initialize database connection on module load
if (process.env.NODE_ENV !== 'test') {
  connectDB().catch((error) => {
    console.error('Failed to initialize database connection:', error)
  })
}

// Handle process termination
process.on('SIGINT', gracefulShutdown)
process.on('SIGTERM', gracefulShutdown)