# Database Setup and Management

This document describes the database setup, schema, and management utilities for the Student Platform.

## Overview

The Student Platform uses PostgreSQL as the primary database with Prisma ORM for type-safe database operations. The database includes models for users, courses, lessons, subscriptions, notifications, and authentication.

## Database Schema

### Core Models

- **User**: Manages user accounts with role-based access (STUDENT, TEACHER, ADMIN)
- **Course**: Educational courses created by teachers
- **Lesson**: Individual lessons within courses with content URLs
- **Subscription**: Course subscriptions with Stripe integration
- **Notification**: User notifications system

### Authentication Models (NextAuth.js)

- **Account**: OAuth provider accounts
- **Session**: User sessions
- **VerificationToken**: Email verification tokens

## Environment Setup

1. Copy the environment variables:
```bash
cp .env.example .env
```

2. Update the `DATABASE_URL` in `.env`:
```
DATABASE_URL="postgresql://username:password@localhost:5432/student_platform?schema=public"
```

## Database Commands

### Development

```bash
# Generate Prisma client
npm run db:generate

# Create and apply migration
npm run db:migrate

# Push schema changes (development only)
npm run db:push

# Open Prisma Studio
npm run db:studio

# Seed database with initial data
npm run db:seed

# Reset database (WARNING: deletes all data)
npm run db:reset

# Test database connection
npm run db:test
```

### Production

```bash
# Deploy migrations (production)
npm run db:migrate:deploy

# Initialize database (setup + migrate + optional seed)
npm run db:init
```

## Database Utilities

### Connection Management

```typescript
import { prisma, connectDB, disconnectDB, checkDatabaseHealth } from '@/lib/db'

// Check database health
const health = await checkDatabaseHealth()
console.log(health) // { isHealthy: true, latency: 25 }

// Manual connection management (usually not needed)
await connectDB()
await disconnectDB()
```

### Error Handling

```typescript
import { handleDatabaseError, DatabaseError } from '@/lib/db'

try {
  await prisma.user.create({ data: { email: 'duplicate@example.com' } })
} catch (error) {
  handleDatabaseError(error) // Throws DatabaseError with proper context
}
```

### Pagination

```typescript
import { paginate } from '@/lib/db-utils'

const result = await paginate(prisma.user, {
  page: 1,
  limit: 10,
  where: { role: 'STUDENT' },
  orderBy: { createdAt: 'desc' }
})

console.log(result.data) // User[]
console.log(result.pagination) // { page, limit, total, totalPages, hasNext, hasPrev }
```

### Transactions

```typescript
import { executeInTransaction } from '@/lib/db-utils'

const result = await executeInTransaction(async (tx) => {
  const user = await tx.user.create({ data: { email: 'user@example.com' } })
  const course = await tx.course.create({ 
    data: { title: 'New Course', teacherId: user.id } 
  })
  return { user, course }
})
```

### Search

```typescript
import { createSearchFilter } from '@/lib/db-utils'

const searchFilter = createSearchFilter('javascript', ['title', 'description'])
const courses = await prisma.course.findMany({
  where: searchFilter
})
```

## Migration Management

### Creating Migrations

```bash
# Create a new migration
npx prisma migrate dev --name add_new_field

# Create migration without applying (for review)
npx prisma migrate dev --create-only --name add_new_field
```

### Migration Best Practices

1. **Always review generated migrations** before applying
2. **Test migrations on a copy of production data**
3. **Use descriptive migration names**
4. **Consider data migration scripts for complex changes**

### Example Migration Workflow

```bash
# 1. Modify schema.prisma
# 2. Create migration
npx prisma migrate dev --name add_user_preferences

# 3. Review generated SQL in prisma/migrations/
# 4. Test with sample data
npm run db:test

# 5. Deploy to production
npm run db:migrate:deploy
```

## Seeding

The seed script creates initial data for development:

- Admin user (admin@example.com)
- Teacher user (teacher@example.com)  
- Student user (student@example.com)
- Sample course with lessons

### Custom Seeding

Modify `prisma/seed.ts` to add your own seed data:

```typescript
// Add more users
const users = await prisma.user.createMany({
  data: [
    { email: 'user1@example.com', name: 'User 1', role: 'STUDENT' },
    { email: 'user2@example.com', name: 'User 2', role: 'TEACHER' },
  ]
})
```

## Performance Considerations

### Indexes

The schema includes optimized indexes for:
- User email lookups
- Course-teacher relationships
- Lesson queries by course and published status
- Subscription lookups by user, course, and Stripe IDs
- Notification queries by user and read status

### Connection Pooling

Prisma automatically manages connection pooling. For high-traffic applications, consider:

1. **Connection limits**: Configure `connection_limit` in DATABASE_URL
2. **Pool timeout**: Adjust `pool_timeout` for your use case
3. **Monitoring**: Use `getDatabaseStats()` to monitor active connections

### Query Optimization

```typescript
// Good: Select only needed fields
const users = await prisma.user.findMany({
  select: { id: true, email: true, name: true }
})

// Good: Use pagination for large datasets
const courses = await paginate(prisma.course, { limit: 20 })

// Good: Batch operations
await prisma.user.createMany({ data: users })
```

## Troubleshooting

### Common Issues

1. **Connection refused**: Check if PostgreSQL is running
2. **Migration conflicts**: Reset database or resolve conflicts manually
3. **Schema drift**: Run `npx prisma db pull` to sync schema with database

### Debug Mode

Enable query logging in development:

```typescript
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
})
```

### Health Checks

Use the health check endpoint for monitoring:

```typescript
const health = await checkDatabaseHealth()
if (!health.isHealthy) {
  // Handle database issues
  console.error('Database unhealthy:', health.error)
}
```

## Security

### Best Practices

1. **Use environment variables** for database credentials
2. **Enable SSL** in production (`?sslmode=require`)
3. **Limit database user permissions** to minimum required
4. **Regular backups** and disaster recovery planning
5. **Monitor for suspicious queries** and access patterns

### Row Level Security (Future)

Consider implementing RLS for multi-tenant scenarios:

```sql
-- Example RLS policy (not implemented yet)
CREATE POLICY user_courses ON courses 
  FOR ALL TO authenticated 
  USING (teacher_id = current_user_id());
```