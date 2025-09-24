import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth";
import { UserRole } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "./db";
import { SubscriptionStatus } from "@prisma/client";

/**
 * Server-side utility to get the current user session
 */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user || null;
}

/**
 * Check if a user has a specific role
/**
 * Check if a user has an active subscription for a course
 */
export async function hasActiveSubscription(userId: string, courseId: string): Promise<boolean> {
  const subscription = await prisma.subscription.findUnique({
    where: {
      userId_courseId: {
        userId,
        courseId,
      },
    },
    select: {
      status: true,
      currentPeriodEnd: true,
    },
  });
  if (!subscription) return false;
  if (subscription.status !== SubscriptionStatus.ACTIVE) return false;
  if (subscription.currentPeriodEnd && subscription.currentPeriodEnd < new Date()) return false;
  return true;
}
export function hasRole(userRole: UserRole | undefined, requiredRole: UserRole): boolean {
  return userRole === requiredRole;
}

/**
 * Check if a user has any of the specified roles
 */
export function hasAnyRole(userRole: UserRole | undefined, allowedRoles: UserRole[]): boolean {
  return userRole ? allowedRoles.includes(userRole) : false;
}

/**
 * Check if a user is an admin
 */
export function isAdmin(userRole: UserRole | undefined): boolean {
  return hasRole(userRole, UserRole.ADMIN);
}

/**
 * Check if a user is a teacher
 */
export function isTeacher(userRole: UserRole | undefined): boolean {
  return hasRole(userRole, UserRole.TEACHER);
}

/**
 * Check if a user is a student
 */
export function isStudent(userRole: UserRole | undefined): boolean {
  return hasRole(userRole, UserRole.STUDENT);
}

/**
 * Check if a user can manage courses (teacher or admin)
 */
export function canManageCourses(userRole: UserRole | undefined): boolean {
  return hasAnyRole(userRole, [UserRole.TEACHER, UserRole.ADMIN]);
}

/**
 * Check if a user can access admin features
 */
export function canAccessAdmin(userRole: UserRole | undefined): boolean {
  return isAdmin(userRole);
}

/**
 * Server-side authorization check for API routes
 */
export async function requireAuth(requiredRoles?: UserRole[]) {
  const user = await getCurrentUser();
  
  if (!user) {
    throw new Error('Authentication required');
  }

  if (requiredRoles && !hasAnyRole(user.role, requiredRoles)) {
    throw new Error('Insufficient permissions');
  }

  return user;
}

/**
 * Higher-order function to protect API routes with role-based authorization
 */
export function withAuthorization(
  handler: (req: NextRequest, context: any, user: any) => Promise<Response>,
  requiredRoles?: UserRole[]
) {
  return async (req: NextRequest, context: any) => {
    try {
      const user = await requireAuth(requiredRoles);
      return await handler(req, context, user);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authorization failed';
      
      if (message === 'Authentication required') {
        return Response.json(
          { 
            error: 'Unauthorized',
            message: 'Authentication required',
            statusCode: 401
          },
          { status: 401 }
        );
      }
      
      return Response.json(
        { 
          error: 'Forbidden',
          message: 'Insufficient permissions to access this resource',
          statusCode: 403
        },
        { status: 403 }
      );
    }
  };
}

/**
 * Authorization error class for consistent error handling
 */
export class AuthorizationError extends Error {
  public statusCode: number;
  
  constructor(message: string, statusCode: number = 403) {
    super(message);
    this.name = 'AuthorizationError';
    this.statusCode = statusCode;
  }
}

/**
 * Utility to create standardized authorization responses
 */
export function createAuthResponse(error: string, message: string, statusCode: number) {
  return Response.json(
    {
      error,
      message,
      statusCode
    },
    { status: statusCode }
  );
}

/**
 * Role hierarchy checker - admins can access everything, teachers can access teacher+student features
 */
export function hasRoleOrHigher(userRole: UserRole | undefined, minimumRole: UserRole): boolean {
  if (!userRole) return false;
  
  const roleHierarchy = {
    [UserRole.STUDENT]: 1,
    [UserRole.TEACHER]: 2,
    [UserRole.ADMIN]: 3,
  };
  
  return roleHierarchy[userRole] >= roleHierarchy[minimumRole];
}

/**
 * Check if user can modify a resource based on ownership or role
 */
export function canModifyResource(
  userRole: UserRole | undefined,
  userId: string,
  resourceOwnerId: string,
  requiredRole?: UserRole
): boolean {
  // Admins can modify anything
  if (isAdmin(userRole)) {
    return true;
  }
  
  // Users can modify their own resources
  if (userId === resourceOwnerId) {
    return true;
  }
  
  // Check if user has required role for cross-user modifications
  if (requiredRole && hasRoleOrHigher(userRole, requiredRole)) {
    return true;
  }
  
  return false;
}