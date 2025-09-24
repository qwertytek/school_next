import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { UserRole } from "@prisma/client";

// Define route patterns and their required roles
const protectedRoutes = {
  // Admin routes
  '/api/admin': [UserRole.ADMIN],
  '/admin': [UserRole.ADMIN],
  
  // Teacher routes
  '/api/courses': [UserRole.TEACHER, UserRole.ADMIN],
  '/api/lessons': [UserRole.TEACHER, UserRole.ADMIN],
  
  // Student routes (authenticated users)
  '/api/subscriptions': [UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN],
  '/api/notifications': [UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN],
  '/courses': [UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN],
  '/notifications': [UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN],
} as const;

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    // Check if the route requires specific roles
    const matchedRoute = Object.keys(protectedRoutes).find(route => 
      pathname.startsWith(route)
    );

    if (matchedRoute) {
      const requiredRoles = protectedRoutes[matchedRoute as keyof typeof protectedRoutes];
      const userRole = token?.role as UserRole;

      // If user doesn't have required role, deny access
      if (!userRole || !requiredRoles.includes(userRole)) {
        // For API routes, return JSON error
        if (pathname.startsWith('/api/')) {
          return NextResponse.json(
            { 
              error: 'Forbidden',
              message: 'Insufficient permissions to access this resource',
              statusCode: 403
            },
            { status: 403 }
          );
        }
        
        // For page routes, redirect to unauthorized page
        return NextResponse.redirect(new URL('/unauthorized', req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

// Configure which routes should be protected by this middleware
export const config = {
  matcher: [
    // Admin routes
    '/admin/:path*',
    '/api/admin/:path*',
    
    // Teacher routes
    '/api/courses/:path*',
    '/api/lessons/:path*',
    
    // Protected user routes
    '/api/subscriptions/:path*',
    '/api/notifications/:path*',
    '/courses/:path*',
    '/notifications/:path*',
    
    // Exclude auth routes and static files
    '/((?!api/auth|_next/static|_next/image|favicon.ico|login|register).*)',
  ],
};