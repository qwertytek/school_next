'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ReactNode, useEffect } from 'react';
import { UserRole } from '@prisma/client';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: UserRole;
  allowedRoles?: UserRole[];
  redirectTo?: string;
  fallback?: ReactNode;
}

export default function ProtectedRoute({
  children,
  requiredRole,
  allowedRoles,
  redirectTo = '/login',
  fallback,
}: ProtectedRouteProps) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return; // Still loading

    if (!session) {
      router.push(redirectTo);
      return;
    }

    // Check role-based access
    if (requiredRole && session.user.role !== requiredRole) {
      router.push('/unauthorized');
      return;
    }

    if (allowedRoles && !allowedRoles.includes(session.user.role)) {
      router.push('/unauthorized');
      return;
    }
  }, [session, status, router, requiredRole, allowedRoles, redirectTo]);

  if (status === 'loading') {
    return (
      fallback || (
        <div className="min-h-screen flex items-center justify-center">
          <div 
            className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"
            role="status"
            aria-label="Loading"
          ></div>
        </div>
      )
    );
  }

  if (!session) {
    return null; // Will redirect
  }

  // Check role-based access
  if (requiredRole && session.user.role !== requiredRole) {
    return null; // Will redirect
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return null; // Will redirect
  }

  return <>{children}</>;
}

// HOC version for easier usage
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options?: Omit<ProtectedRouteProps, 'children'>
) {
  return function AuthenticatedComponent(props: P) {
    return (
      <ProtectedRoute {...options}>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
}

// Utility hook for checking permissions
export function useAuth() {
  const { data: session, status } = useSession();

  const hasRole = (role: UserRole) => {
    return session?.user?.role === role;
  };

  const hasAnyRole = (roles: UserRole[]) => {
    return session?.user?.role && roles.includes(session.user.role);
  };

  const isAdmin = () => hasRole(UserRole.ADMIN);
  const isTeacher = () => hasRole(UserRole.TEACHER);
  const isStudent = () => hasRole(UserRole.STUDENT);

  return {
    session,
    status,
    isLoading: status === 'loading',
    isAuthenticated: !!session,
    user: session?.user,
    hasRole,
    hasAnyRole,
    isAdmin,
    isTeacher,
    isStudent,
  };
}