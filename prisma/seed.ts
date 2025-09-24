import { PrismaClient, UserRole } from '@prisma/client'
import bcryptjs from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const defaultPassword = 'password123'
  const hashedPassword = await bcryptjs.hash(defaultPassword, 10)
  console.log('🌱 Seeding database...')

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { password: hashedPassword },
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      role: UserRole.ADMIN,
      emailVerified: new Date(),
      password: hashedPassword,
    },
  })

  // Create teacher user
  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@example.com' },
    update: { password: hashedPassword },
    create: {
      email: 'teacher@example.com',
      name: 'Teacher User',
      role: UserRole.TEACHER,
      emailVerified: new Date(),
      password: hashedPassword,
    },
  })

  // Create student user
  const student = await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: { password: hashedPassword },
    create: {
      email: 'student@example.com',
      name: 'Student User',
      role: UserRole.STUDENT,
      emailVerified: new Date(),
      password: hashedPassword,
    },
  })

  // Create sample course
  const course = await prisma.course.upsert({
    where: { id: 'sample-course-id' },
    update: {},
    create: {
      id: 'sample-course-id',
      title: 'Introduction to Web Development',
      description: 'Learn the basics of HTML, CSS, and JavaScript',
      teacherId: teacher.id,
    },
  })

  // Create sample lessons
  await prisma.lesson.createMany({
    data: [
      {
        title: 'HTML Fundamentals',
        contentUrl: 'https://example.com/lesson1',
        published: true,
        courseId: course.id,
      },
      {
        title: 'CSS Styling',
        contentUrl: 'https://example.com/lesson2',
        published: true,
        courseId: course.id,
      },
      {
        title: 'JavaScript Basics',
        contentUrl: 'https://example.com/lesson3',
        published: false,
        courseId: course.id,
      },
    ],
    skipDuplicates: true,
  })

  // Create sample notification
  await prisma.notification.create({
    data: {
      title: 'Welcome to the Platform!',
      message: 'Thank you for joining our learning platform.',
      userId: student.id,
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log(`👤 Admin: ${admin.email}`)
  console.log(`👨‍🏫 Teacher: ${teacher.email}`)
  console.log(`👨‍🎓 Student: ${student.email}`)
  console.log(`📚 Course: ${course.title}`)
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })