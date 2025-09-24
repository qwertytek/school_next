// Polyfill ReadableStream for Node test environment
if (typeof global.ReadableStream === 'undefined') {
  try {
    global.ReadableStream = require('stream').Readable;
  } catch {}
}
// Set dummy Stripe secret key for tests
process.env.STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || 'sk_test_dummy';
// Polyfill for fetch in Node test environment (Stripe SDK)
if (typeof global.fetch === 'undefined') {
  // Use cross-fetch for CJS/ESM compatibility
  global.fetch = require('cross-fetch');
}
// Polyfill for Next.js API route Request in Node test environment
global.Request = function() {};
import '@testing-library/jest-dom'

// Mock NextAuth
jest.mock('next-auth/next', () => ({
  getServerSession: jest.fn(),
}))

// Mock Prisma
jest.mock('@/lib/db', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    course: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  },
}))

// Mock environment variables
process.env.NEXTAUTH_SECRET = 'test-secret'
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test'

// Polyfills for Node test environment
global.TextEncoder = require('util').TextEncoder;
global.TextDecoder = require('util').TextDecoder;
global.Response = class {
  static json(data, init) {
    return { data, ...init };
  }
};