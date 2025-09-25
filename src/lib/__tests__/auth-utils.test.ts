import { UserRole } from '@prisma/client';
import {
  hasRole,
  hasAnyRole,
  isAdmin,
  isTeacher,
  isStudent,
  canManageCourses,
  canAccessAdmin,
  hasRoleOrHigher,
  canModifyResource,
  AuthorizationError,
  createAuthResponse,
  requireAuth,
  withAuthorization,
} from '../auth-utils';
import { getServerSession } from 'next-auth/next';

// Mock getServerSession
jest.mock('next-auth/next');
const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>;

import { prisma } from '@/lib/db';

jest.mock('@/lib/db', () => ({
  prisma: {
    subscription: {
      findUnique: jest.fn(),
    },
  },
}));

describe('Auth Utils', () => {
  describe('hasActiveSubscription', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    it('returns true for active subscription with valid period', async () => {
      (prisma.subscription.findUnique as jest.Mock).mockResolvedValue({
        status: 'ACTIVE',
        currentPeriodEnd: new Date(Date.now() + 1000000),
      });
      const { hasActiveSubscription } = await import('../auth-utils');
      const result = await hasActiveSubscription('user1', 'course1');
      expect(result).toBe(true);
    });
    it('returns false for missing subscription', async () => {
      (prisma.subscription.findUnique as jest.Mock).mockResolvedValue(null);
      const { hasActiveSubscription } = await import('../auth-utils');
      const result = await hasActiveSubscription('user1', 'course1');
      expect(result).toBe(false);
    });
    it('returns false for non-active status', async () => {
      (prisma.subscription.findUnique as jest.Mock).mockResolvedValue({
        status: 'CANCELED',
        currentPeriodEnd: new Date(Date.now() + 1000000),
      });
      const { hasActiveSubscription } = await import('../auth-utils');
      const result = await hasActiveSubscription('user1', 'course1');
      expect(result).toBe(false);
    });
    it('returns false for expired period', async () => {
      (prisma.subscription.findUnique as jest.Mock).mockResolvedValue({
        status: 'ACTIVE',
        currentPeriodEnd: new Date(Date.now() - 1000000),
      });
      const { hasActiveSubscription } = await import('../auth-utils');
      const result = await hasActiveSubscription('user1', 'course1');
      expect(result).toBe(false);
    });
  });
  describe('hasRole', () => {
    it('should return true when user has the required role', () => {
      expect(hasRole(UserRole.ADMIN, UserRole.ADMIN)).toBe(true);
      expect(hasRole(UserRole.TEACHER, UserRole.TEACHER)).toBe(true);
      expect(hasRole(UserRole.STUDENT, UserRole.STUDENT)).toBe(true);
    });

    it('should return false when user does not have the required role', () => {
      expect(hasRole(UserRole.STUDENT, UserRole.ADMIN)).toBe(false);
      expect(hasRole(UserRole.TEACHER, UserRole.ADMIN)).toBe(false);
      expect(hasRole(UserRole.ADMIN, UserRole.STUDENT)).toBe(false);
    });

    it('should return false when user role is undefined', () => {
      expect(hasRole(undefined, UserRole.ADMIN)).toBe(false);
      expect(hasRole(undefined, UserRole.TEACHER)).toBe(false);
      expect(hasRole(undefined, UserRole.STUDENT)).toBe(false);
    });
  });

  describe('hasAnyRole', () => {
    it('should return true when user has one of the allowed roles', () => {
      expect(hasAnyRole(UserRole.ADMIN, [UserRole.ADMIN, UserRole.TEACHER])).toBe(true);
      expect(hasAnyRole(UserRole.TEACHER, [UserRole.ADMIN, UserRole.TEACHER])).toBe(true);
      expect(hasAnyRole(UserRole.STUDENT, [UserRole.STUDENT])).toBe(true);
    });

    it('should return false when user does not have any of the allowed roles', () => {
      expect(hasAnyRole(UserRole.STUDENT, [UserRole.ADMIN, UserRole.TEACHER])).toBe(false);
      expect(hasAnyRole(UserRole.TEACHER, [UserRole.ADMIN])).toBe(false);
    });

    it('should return false when user role is undefined', () => {
      expect(hasAnyRole(undefined, [UserRole.ADMIN, UserRole.TEACHER])).toBe(false);
    });

    it('should return false when allowed roles array is empty', () => {
      expect(hasAnyRole(UserRole.ADMIN, [])).toBe(false);
    });
  });

  describe('Role-specific checkers', () => {
    describe('isAdmin', () => {
      it('should return true for admin role', () => {
        expect(isAdmin(UserRole.ADMIN)).toBe(true);
      });

      it('should return false for non-admin roles', () => {
        expect(isAdmin(UserRole.TEACHER)).toBe(false);
        expect(isAdmin(UserRole.STUDENT)).toBe(false);
        expect(isAdmin(undefined)).toBe(false);
      });
    });

    describe('isTeacher', () => {
      it('should return true for teacher role', () => {
        expect(isTeacher(UserRole.TEACHER)).toBe(true);
      });

      it('should return false for non-teacher roles', () => {
        expect(isTeacher(UserRole.ADMIN)).toBe(false);
        expect(isTeacher(UserRole.STUDENT)).toBe(false);
        expect(isTeacher(undefined)).toBe(false);
      });
    });

    describe('isStudent', () => {
      it('should return true for student role', () => {
        expect(isStudent(UserRole.STUDENT)).toBe(true);
      });

      it('should return false for non-student roles', () => {
        expect(isStudent(UserRole.ADMIN)).toBe(false);
        expect(isStudent(UserRole.TEACHER)).toBe(false);
        expect(isStudent(undefined)).toBe(false);
      });
    });
  });

  describe('Permission checkers', () => {
    describe('canManageCourses', () => {
      it('should return true for teachers and admins', () => {
        expect(canManageCourses(UserRole.TEACHER)).toBe(true);
        expect(canManageCourses(UserRole.ADMIN)).toBe(true);
      });

      it('should return false for students and undefined', () => {
        expect(canManageCourses(UserRole.STUDENT)).toBe(false);
        expect(canManageCourses(undefined)).toBe(false);
      });
    });

    describe('canAccessAdmin', () => {
      it('should return true only for admins', () => {
        expect(canAccessAdmin(UserRole.ADMIN)).toBe(true);
      });

      it('should return false for non-admins', () => {
        expect(canAccessAdmin(UserRole.TEACHER)).toBe(false);
        expect(canAccessAdmin(UserRole.STUDENT)).toBe(false);
        expect(canAccessAdmin(undefined)).toBe(false);
      });
    });
  });

  describe('hasRoleOrHigher', () => {
    it('should respect role hierarchy', () => {
      // Admin can access everything
      expect(hasRoleOrHigher(UserRole.ADMIN, UserRole.STUDENT)).toBe(true);
      expect(hasRoleOrHigher(UserRole.ADMIN, UserRole.TEACHER)).toBe(true);
      expect(hasRoleOrHigher(UserRole.ADMIN, UserRole.ADMIN)).toBe(true);

      // Teacher can access teacher and student features
      expect(hasRoleOrHigher(UserRole.TEACHER, UserRole.STUDENT)).toBe(true);
      expect(hasRoleOrHigher(UserRole.TEACHER, UserRole.TEACHER)).toBe(true);
      expect(hasRoleOrHigher(UserRole.TEACHER, UserRole.ADMIN)).toBe(false);

      // Student can only access student features
      expect(hasRoleOrHigher(UserRole.STUDENT, UserRole.STUDENT)).toBe(true);
      expect(hasRoleOrHigher(UserRole.STUDENT, UserRole.TEACHER)).toBe(false);
      expect(hasRoleOrHigher(UserRole.STUDENT, UserRole.ADMIN)).toBe(false);
    });

    it('should return false for undefined role', () => {
      expect(hasRoleOrHigher(undefined, UserRole.STUDENT)).toBe(false);
    });
  });

  describe('canModifyResource', () => {
    const userId = 'user-123';
    const resourceOwnerId = 'owner-456';

    it('should allow admins to modify any resource', () => {
      expect(canModifyResource(UserRole.ADMIN, userId, resourceOwnerId)).toBe(true);
    });

    it('should allow users to modify their own resources', () => {
      expect(canModifyResource(UserRole.STUDENT, userId, userId)).toBe(true);
      expect(canModifyResource(UserRole.TEACHER, userId, userId)).toBe(true);
    });

    it('should allow users with required role to modify cross-user resources', () => {
      expect(canModifyResource(UserRole.TEACHER, userId, resourceOwnerId, UserRole.TEACHER)).toBe(true);
      expect(canModifyResource(UserRole.ADMIN, userId, resourceOwnerId, UserRole.TEACHER)).toBe(true);
    });

    it('should deny access when user lacks permissions', () => {
      expect(canModifyResource(UserRole.STUDENT, userId, resourceOwnerId)).toBe(false);
      expect(canModifyResource(UserRole.STUDENT, userId, resourceOwnerId, UserRole.TEACHER)).toBe(false);
    });

    it('should deny access for undefined role', () => {
      expect(canModifyResource(undefined, userId, resourceOwnerId)).toBe(false);
    });
  });

  describe('AuthorizationError', () => {
    it('should create error with default status code', () => {
      const error = new AuthorizationError('Access denied');
      expect(error.message).toBe('Access denied');
      expect(error.statusCode).toBe(403);
      expect(error.name).toBe('AuthorizationError');
    });

    it('should create error with custom status code', () => {
      const error = new AuthorizationError('Unauthorized', 401);
      expect(error.message).toBe('Unauthorized');
      expect(error.statusCode).toBe(401);
    });
  });

  describe('createAuthResponse', () => {
    it('should create standardized response', () => {
  const response: any = createAuthResponse('Forbidden', 'Access denied', 403);
  expect(response.data.error).toBe('Forbidden');
  expect(response.data.message).toBe('Access denied');
  expect(response.data.statusCode).toBe(403);
    });
  });

  describe('requireAuth', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should return user when authenticated and authorized', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        role: UserRole.TEACHER,
      };

      mockGetServerSession.mockResolvedValue({
        user: mockUser,
      } as any);

      const result = await requireAuth([UserRole.TEACHER, UserRole.ADMIN]);
      expect(result).toEqual(mockUser);
    });

    it('should throw error when not authenticated', async () => {
      mockGetServerSession.mockResolvedValue(null);

      await expect(requireAuth()).rejects.toThrow('Authentication required');
    });

    it('should throw error when user lacks required role', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        role: UserRole.STUDENT,
      };

      mockGetServerSession.mockResolvedValue({
        user: mockUser,
      } as any);

      await expect(requireAuth([UserRole.TEACHER, UserRole.ADMIN])).rejects.toThrow('Insufficient permissions');
    });

    it('should succeed when no specific roles required', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        role: UserRole.STUDENT,
      };

      mockGetServerSession.mockResolvedValue({
        user: mockUser,
      } as any);

      const result = await requireAuth();
      expect(result).toEqual(mockUser);
    });
  });

  describe('withAuthorization', () => {
    const mockHandler = jest.fn();
    const mockRequest = {} as any;
    const mockContext = {};

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should call handler when authorized', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        role: UserRole.TEACHER,
      };

      mockGetServerSession.mockResolvedValue({
        user: mockUser,
      } as any);

      const mockResponse = new Response('success');
      mockHandler.mockResolvedValue(mockResponse);

      const protectedHandler = withAuthorization(mockHandler, [UserRole.TEACHER]);
      const result = await protectedHandler(mockRequest, mockContext);

      expect(mockHandler).toHaveBeenCalledWith(mockRequest, mockContext, mockUser);
      expect(result).toBe(mockResponse);
    });

    it('should return 401 when not authenticated', async () => {
      mockGetServerSession.mockResolvedValue(null);

      const protectedHandler = withAuthorization(mockHandler, [UserRole.TEACHER]);
      const result = await protectedHandler(mockRequest, mockContext);

      expect(mockHandler).not.toHaveBeenCalled();
      expect(result.status).toBe(401);
    });

    it('should return 403 when insufficient permissions', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        role: UserRole.STUDENT,
      };

      mockGetServerSession.mockResolvedValue({
        user: mockUser,
      } as any);

      const protectedHandler = withAuthorization(mockHandler, [UserRole.TEACHER]);
      const result = await protectedHandler(mockRequest, mockContext);

      expect(mockHandler).not.toHaveBeenCalled();
      expect(result.status).toBe(403);
    });
  });
});