import { NextRequest } from "next/server";
import { UserRole } from "@prisma/client";
import { withAuthorization } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { createApiErrorResponse } from "@/lib/api-error";

// Internal logic for fetching users (returns plain object)
export async function getUsersInternal() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        emailVerified: true,
        _count: {
          select: {
            courses: true,
            subscriptions: true,
            notifications: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return { status: 200, body: { users, total: users.length } };
  } catch (error) {
    console.error('Error fetching users:', error);
    return {
      status: 500,
      body: createApiErrorResponse(
        'Internal Server Error',
        'Failed to fetch users',
        500,
        { error }
      ),
    };
  }
}

// GET /api/admin/users - Next.js API handler (returns Response)
export async function getUsersHandler(req: NextRequest, context: any, user: any) {
  const result = await getUsersInternal();
  return Response.json(result.body, { status: result.status });
}

export const GET = withAuthorization(getUsersHandler, [UserRole.ADMIN]);

// PATCH /api/admin/users - Update user role (admin only)
export const PATCH = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    try {
      const body = await req.json();
      const { userId, role } = body;

      if (!userId || !role) {
        return Response.json(
          {
            error: 'Bad Request',
            message: 'userId and role are required',
            statusCode: 400,
          },
          { status: 400 }
        );
      }

      if (!Object.values(UserRole).includes(role)) {
        return Response.json(
          {
            error: 'Bad Request',
            message: 'Invalid role specified',
            statusCode: 400,
          },
          { status: 400 }
        );
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { role },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          updatedAt: true,
        },
      });

      return Response.json({
        message: 'User role updated successfully',
        user: updatedUser,
      });
    } catch (error) {
      console.error('Error updating user role:', error);
      return Response.json(
        {
          error: 'Internal Server Error',
          message: 'Failed to update user role',
          statusCode: 500,
        },
        { status: 500 }
      );
    }
  },
  [UserRole.ADMIN]
);