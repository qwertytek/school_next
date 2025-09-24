// Query notifications for a user (with optional read filter and pagination)
export async function getUserNotifications({ userId, read, page = 1, limit = 10 }: { userId: string; read?: boolean; page?: number; limit?: number }) {
  const skip = (page - 1) * limit;
  const where: any = { userId };
  if (typeof read === 'boolean') where.read = read;
  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.notification.count({ where }),
  ]);
  return {
    notifications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

// Mark a notification as read
export async function markNotificationAsRead(id: string) {
  return prisma.notification.update({
    where: { id },
    data: { read: true },
  });
}
// Notification creation utility
export async function createNotification({ userId, title, message }: { userId: string; title: string; message: string }) {
  return prisma.notification.create({
    data: { userId, title, message },
  });
}
import { prisma } from './db'
import { Prisma } from '@prisma/client'

// Pagination utilities
export interface PaginationOptions {
  page?: number
  limit?: number
  orderBy?: Record<string, 'asc' | 'desc'>
}

export interface PaginatedResult<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export async function paginate<T>(
  model: any,
  options: PaginationOptions & { where?: any; include?: any } = {}
): Promise<PaginatedResult<T>> {
  const page = Math.max(1, options.page || 1)
  const limit = Math.min(100, Math.max(1, options.limit || 10))
  const skip = (page - 1) * limit

  const [data, total] = await Promise.all([
    model.findMany({
      skip,
      take: limit,
      where: options.where,
      include: options.include,
      orderBy: options.orderBy || { createdAt: 'desc' },
    }),
    model.count({ where: options.where }),
  ])

  const totalPages = Math.ceil(total / limit)

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  }
}

// Search utilities
export function createSearchFilter(searchTerm: string, fields: string[]) {
  if (!searchTerm.trim()) return {}

  return {
    OR: fields.map(field => ({
      [field]: {
        contains: searchTerm,
        mode: 'insensitive' as Prisma.QueryMode,
      },
    })),
  }
}

// Soft delete utilities (if needed in the future)
export async function softDelete(model: any, id: string) {
  return model.update({
    where: { id },
    data: { deletedAt: new Date() },
  })
}

// Bulk operations utilities
export async function bulkCreate<T>(
  model: any,
  data: T[],
  batchSize: number = 100
): Promise<void> {
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize)
    await model.createMany({
      data: batch,
      skipDuplicates: true,
    })
  }
}

// Transaction helpers
export async function executeInTransaction<T>(
  operations: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  return prisma.$transaction(operations, {
    maxWait: 5000, // 5 seconds
    timeout: 10000, // 10 seconds
  })
}

// Database cleanup utilities
export async function cleanupExpiredSessions() {
  const result = await prisma.session.deleteMany({
    where: {
      expires: {
        lt: new Date(),
      },
    },
  })
  
  console.log(`🧹 Cleaned up ${result.count} expired sessions`)
  return result.count
}

export async function cleanupExpiredVerificationTokens() {
  const result = await prisma.verificationToken.deleteMany({
    where: {
      expires: {
        lt: new Date(),
      },
    },
  })
  
  console.log(`🧹 Cleaned up ${result.count} expired verification tokens`)
  return result.count
}

// Data validation utilities
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePassword(password: string): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long')
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter')
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter')
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number')
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  }
}

// Database seeding utilities
export async function seedDatabase() {
  console.log('🌱 Starting database seeding...')
  
  try {
    // Run the seed script
    const { execSync } = require('child_process')
    execSync('npm run db:seed', { stdio: 'inherit' })
    
    console.log('✅ Database seeding completed successfully')
  } catch (error) {
    console.error('❌ Database seeding failed:', error)
    throw error
  }
}

// Migration utilities
export async function runMigrations() {
  console.log('🔄 Running database migrations...')
  
  try {
    const { execSync } = require('child_process')
    execSync('npx prisma migrate deploy', { stdio: 'inherit' })
    
    console.log('✅ Database migrations completed successfully')
  } catch (error) {
    console.error('❌ Database migrations failed:', error)
    throw error
  }
}