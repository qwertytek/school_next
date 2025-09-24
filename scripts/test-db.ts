#!/usr/bin/env tsx

/**
 * Database connection test script
 * This script tests the database connection and basic operations
 */

import { prisma, checkDatabaseHealth, getDatabaseStats } from '../src/lib/db'
import { paginate } from '../src/lib/db-utils'

async function testDatabase() {
  console.log('🧪 Testing database connection and operations...')
  
  try {
    // Test 1: Health check
    console.log('\n1️⃣ Testing database health...')
    const health = await checkDatabaseHealth()
    console.log('Health check result:', health)
    
    // Test 2: Connection stats
    console.log('\n2️⃣ Testing database stats...')
    const stats = await getDatabaseStats()
    console.log('Database stats:', stats)
    
    // Test 3: Basic query
    console.log('\n3️⃣ Testing basic queries...')
    const userCount = await prisma.user.count()
    console.log(`Total users: ${userCount}`)
    
    const courseCount = await prisma.course.count()
    console.log(`Total courses: ${courseCount}`)
    
    const lessonCount = await prisma.lesson.count()
    console.log(`Total lessons: ${lessonCount}`)
    
    // Test 4: Pagination utility
    console.log('\n4️⃣ Testing pagination utility...')
    const paginatedUsers = await paginate(prisma.user, {
      page: 1,
      limit: 5,
      orderBy: { createdAt: 'desc' },
    })
    console.log('Paginated users:', {
      count: paginatedUsers.data.length,
      pagination: paginatedUsers.pagination,
    })
    
    // Test 5: Relations
    console.log('\n5️⃣ Testing relations...')
    const coursesWithLessons = await prisma.course.findMany({
      include: {
        lessons: true,
        teacher: {
          select: { name: true, email: true },
        },
      },
    })
    console.log('Courses with lessons:', coursesWithLessons.map(course => ({
      title: course.title,
      teacher: course.teacher.name,
      lessonCount: course.lessons.length,
    })))
    
    console.log('\n✅ All database tests passed!')
    
  } catch (error) {
    console.error('\n❌ Database test failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

// Handle script execution
if (require.main === module) {
  testDatabase()
}