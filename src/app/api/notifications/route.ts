import { NextRequest } from "next/server";
import { UserRole } from "@prisma/client";
import { withAuthorization } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { createApiErrorResponse } from "@/lib/api-error";

// GET /api/notifications - List notifications for current user (paginated)
export const GET = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;
    const read = searchParams.get("read");
    const where: any = { userId: user.id };
    if (read !== null) where.read = read === "true";
    try {
      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.notification.count({ where }),
      ]);
      return Response.json({
        notifications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNext: page * limit < total,
          hasPrev: page > 1,
        },
      });
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return Response.json(
        createApiErrorResponse(
          'Internal Server Error',
          'Failed to fetch notifications',
          500,
          { error }
        ),
        { status: 500 }
      );
    }
  },
  [UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN]
);

// POST /api/notifications - Create notification
export const POST = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    const body = await req.json();
    const { title, message, userId } = body;
    if (!title || !message || !userId) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }
    const notification = await prisma.notification.create({
      data: { title, message, userId },
    });
    return Response.json({ notification }, { status: 201 });
  },
  [UserRole.ADMIN, UserRole.TEACHER]
);

// PATCH /api/notifications/:id/read - Mark notification as read
export const PATCH = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    const { id } = context.params;
    const notification = await prisma.notification.update({
      where: { id },
      data: { read: true },
    });
    return Response.json({ notification });
  },
  [UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN]
);

// DELETE /api/notifications/:id - Delete notification
export const DELETE = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    const { id } = context.params;
    await prisma.notification.delete({ where: { id } });
    return Response.json({ message: "Notification deleted", id });
  },
  [UserRole.ADMIN, UserRole.TEACHER]
);
