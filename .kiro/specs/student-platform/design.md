# Design Document

## Overview

The Student Platform is a full-stack learning management system built with Next.js 14+ using the App Router, TypeScript, Prisma ORM with PostgreSQL, and Stripe for payments. The architecture follows a monolithic approach with clear separation of concerns, utilizing server-side rendering, API routes, and background job processing for optimal performance and user experience.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    Client[Next.js Client] --> API[Next.js API Routes]
    API --> Auth[NextAuth.js]
    API --> DB[(PostgreSQL + Prisma)]
    API --> Stripe[Stripe API]
    API --> Queue[BullMQ + Redis]
    Queue --> Jobs[Background Jobs]
    Jobs --> Email[Email Service]
    Jobs --> DB
    Stripe --> Webhook[Stripe Webhooks]
    Webhook --> API
```

### Technology Stack

- **Frontend**: Next.js 14+ App Router, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, NextAuth.js for authentication
- **Database**: PostgreSQL with Prisma ORM
- **Payments**: Stripe Checkout, Stripe Webhooks
- **Background Jobs**: BullMQ with Redis (or Vercel Cron for serverless)
- **Email**: Nodemailer or Resend
- **Testing**: Jest, React Testing Library, Supertest
- **Deployment**: Vercel (recommended) or Docker

### Directory Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   ├── courses/
│   │   ├── notifications/
│   │   └── admin/
│   ├── api/
│   │   ├── auth/
│   │   ├── courses/
│   │   ├── subscriptions/
│   │   ├── notifications/
│   │   ├── webhooks/
│   │   └── recommendations/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   ├── auth/
│   ├── courses/
│   └── notifications/
├── lib/
│   ├── auth.ts
│   ├── db.ts
│   ├── stripe.ts
│   ├── queue.ts
│   └── email.ts
├── types/
└── utils/
```

## Components and Interfaces

### Authentication System

**NextAuth.js Configuration**

- JWT strategy for session management
- Credentials provider for email/password
- OAuth providers (Google, GitHub)
- Custom pages for login/register
- Role-based middleware for route protection

**Key Components:**

- `AuthProvider`: Context provider for authentication state
- `LoginForm`: Credential-based login component
- `RegisterForm`: User registration component
- `ProtectedRoute`: HOC for role-based route protection

### Course Management System

**Course Components:**

- `CourseList`: Display courses with filtering and pagination
- `CourseCard`: Individual course preview with subscription status
- `CourseEditor`: CRUD interface for teachers
- `LessonPlayer`: Video/content player with progress tracking
- `LessonEditor`: Lesson creation and editing interface

**Key Interfaces:**

```typescript
interface Course {
  id: string;
  title: string;
  description: string;
  teacherId: string;
  teacher: User;
  lessons: Lesson[];
  subscriptions: Subscription[];
}

interface Lesson {
  id: string;
  title: string;
  contentUrl: string;
  published: boolean;
  courseId: string;
  course: Course;
}
```

### Subscription and Payment System

**Stripe Integration:**

- Checkout Sessions for subscription initiation
- Customer Portal for subscription management
- Webhook handlers for real-time status updates
- Price and Product management

**Components:**

- `SubscriptionButton`: Initiates Stripe Checkout
- `SubscriptionStatus`: Displays current subscription state
- `BillingPortal`: Link to Stripe Customer Portal

### Notification System

**Notification Components:**

- `NotificationBell`: Header notification indicator
- `NotificationList`: Paginated notification display
- `NotificationItem`: Individual notification component

**Email Integration:**

- Template-based email system
- Transactional email for lesson publications
- Subscription confirmation emails

## Data Models

### Prisma Schema Implementation

The database schema follows the provided Prisma models with these key relationships:

1. **User-Course Relationship**: Many-to-many through Subscriptions
2. **Course-Lesson Relationship**: One-to-many with cascade delete
3. **User-Notification Relationship**: One-to-many for targeted messaging
4. **NextAuth Integration**: Account, Session, and VerificationToken models

### Key Database Considerations

- **Indexes**: Add indexes on frequently queried fields (userId, courseId, email)
- **Constraints**: Unique constraints on email, Stripe IDs
- **Cascade Deletes**: Proper cleanup when users or courses are deleted
- **Soft Deletes**: Consider soft deletes for audit trails

## Error Handling

### API Error Handling Strategy

```typescript
// Standardized error response format
interface APIError {
  error: string;
  message: string;
  statusCode: number;
  details?: any;
}

// Error handling middleware
class APIErrorHandler {
  static handle(error: Error, req: Request, res: Response) {
    // Log error details
    // Return standardized error response
    // Handle specific error types (Prisma, Stripe, etc.)
  }
}
```

### Client-Side Error Handling

- React Error Boundaries for component-level errors
- Toast notifications for user-facing errors
- Retry mechanisms for network failures
- Graceful degradation for non-critical features

### Stripe Error Handling

- Webhook signature verification
- Idempotency for webhook processing
- Retry logic for failed webhook events
- Error logging and monitoring

## Testing Strategy

### Unit Testing

- **Models**: Test Prisma model validations and relationships
- **Utilities**: Test helper functions and data transformations
- **Components**: Test React components with React Testing Library
- **API Logic**: Test business logic in isolation

### Integration Testing

- **API Routes**: Test complete request/response cycles with Supertest
- **Database Operations**: Test with test database and fixtures
- **Authentication Flow**: Test login/logout and session management
- **Stripe Integration**: Test with Stripe test mode

### End-to-End Testing

- **User Journeys**: Test complete user workflows
- **Payment Flow**: Test subscription process end-to-end
- **Role-Based Access**: Test permission enforcement
- **Notification Delivery**: Test notification creation and display

### Testing Infrastructure

```typescript
// Test setup example
beforeEach(async () => {
  await resetDatabase();
  await seedTestData();
});

// API testing helper
const testAPI = (method: string, endpoint: string, data?: any) => {
  return request(app)
    [method](endpoint)
    .send(data)
    .set('Authorization', `Bearer ${testToken}`);
};
```

## Background Jobs and Queue System

### BullMQ Implementation

**Job Types:**

- Email delivery jobs
- Stripe webhook processing
- Notification creation
- Data cleanup tasks

**Queue Configuration:**

```typescript
// Job queue setup
const emailQueue = new Queue('email', {
  connection: redisConnection,
  defaultJobOptions: {
    removeOnComplete: 100,
    removeOnFail: 50,
    attempts: 3,
    backoff: 'exponential',
  },
});
```

### Serverless Alternative (Vercel Cron)

For serverless deployment, use Vercel Cron Jobs:

- `/api/cron/process-notifications`
- `/api/cron/cleanup-expired-sessions`
- `/api/cron/sync-stripe-subscriptions`

## Security Considerations

### Authentication Security

- JWT token expiration and refresh
- CSRF protection with NextAuth.js
- Rate limiting on authentication endpoints
- Password hashing with bcrypt

### API Security

- Input validation and sanitization
- SQL injection prevention with Prisma
- XSS protection with proper escaping
- CORS configuration for API routes

### Stripe Security

- Webhook signature verification
- Environment variable protection
- PCI compliance considerations
- Secure handling of payment data

## Performance Optimizations

### Database Optimization

- Connection pooling with Prisma
- Query optimization with proper indexes
- Pagination for large datasets
- Caching frequently accessed data

### Frontend Optimization

- Next.js Image optimization
- Code splitting and lazy loading
- Static generation for public pages
- Client-side caching with SWR or React Query

### Caching Strategy

- Redis caching for session data
- Database query result caching
- CDN caching for static assets
- Browser caching headers

## Deployment and Infrastructure

### Environment Configuration

```typescript
// Environment variables
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
REDIS_URL=...
EMAIL_SERVER_URL=...
```

### Production Considerations

- Database migrations with Prisma
- Environment-specific configurations
- Monitoring and logging setup
- Backup and disaster recovery
- SSL/TLS configuration
