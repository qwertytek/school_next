import { NextRequest } from "next/server";
import { UserRole } from "@prisma/client";
import { withAuthorization, canModifyResource } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";

interface RouteContext {
  params: {
    courseId: string;
  };
}

// GET /api/courses/[courseId] - Get specific course
export const GET = withAuthorization(
  async (req: NextRequest, context: RouteContext, user: any) => {
    try {
      const { courseId } = context.params;

      // Students must have an active subscription to access course content
      if (user.role === UserRole.STUDENT) {
        const hasSubscription = await import("@/lib/auth-utils").then(m => m.hasActiveSubscription(user.id, courseId));
        if (!await hasSubscription) {
          return Response.json(
            {
              error: 'Forbidden',
              message: 'Active subscription required to access this course',
              statusCode: 403,
            },
            { status: 403 }
          );
        }
      }

      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: {
          teacher: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          lessons: {
            where: {
              published: user.role === UserRole.STUDENT ? true : undefined,
            },
            orderBy: {
              createdAt: 'asc',
            },
          },
          _count: {
            select: {
              subscriptions: true,
            },
          },
        },
      });

      if (!course) {
        return Response.json(
          {
            error: 'Not Found',
            message: 'Course not found',
            statusCode: 404,
          },
          { status: 404 }
        );
      }

      return Response.json({ course });
    } catch (error) {
      console.error('Error fetching course:', error);
      return Response.json(
        {
          error: 'Internal Server Error',
          message: 'Failed to fetch course',
          statusCode: 500,
        },
        { status: 500 }
      );
    }
  },
  [UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN]
);

// PUT /api/courses/[courseId] - Update course (teacher/admin only, with ownership check)
export const PUT = withAuthorization(
  async (req: NextRequest, context: RouteContext, user: any) => {
    try {
      const { courseId } = context.params;
      const body = await req.json();
      const { title, description } = body;

      // First, get the course to check ownership
      const existingCourse = await prisma.course.findUnique({
        where: { id: courseId },
        select: { id: true, teacherId: true },
      });

      if (!existingCourse) {
        return Response.json(
          {
            error: 'Not Found',
            message: 'Course not found',
            statusCode: 404,
          },
          { status: 404 }
        );
      }

      // Check if user can modify this course
      if (!canModifyResource(user.role, user.id, existingCourse.teacherId, UserRole.TEACHER)) {
        return Response.json(
          {
            error: 'Forbidden',
            message: 'You can only modify your own courses',
            statusCode: 403,
          },
          { status: 403 }
        );
      }

      const updatedCourse = await prisma.course.update({
        where: { id: courseId },
        data: {
          ...(title && { title }),
          ...(description !== undefined && { description }),
        },
        include: {
          teacher: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          _count: {
            select: {
              lessons: true,
              subscriptions: true,
            },
          },
        },
      });

      return Response.json({
        message: 'Course updated successfully',
        course: updatedCourse,
      });
    } catch (error) {
      console.error('Error updating course:', error);
      return Response.json(
        {
          error: 'Internal Server Error',
          message: 'Failed to update course',
          statusCode: 500,
        },
        { status: 500 }
      );
    }
  },
  [UserRole.TEACHER, UserRole.ADMIN]
);

// DELETE /api/courses/[courseId] - Delete course (teacher/admin only, with ownership check)
export const DELETE = withAuthorization(
  async (req: NextRequest, context: RouteContext, user: any) => {
    try {
      const { courseId } = context.params;

      // First, get the course to check ownership
      const existingCourse = await prisma.course.findUnique({
        where: { id: courseId },
        select: { id: true, teacherId: true, title: true },
      });

      if (!existingCourse) {
        return Response.json(
          {
            error: 'Not Found',
            message: 'Course not found',
            statusCode: 404,
          },
          { status: 404 }
        );
      }

      // Check if user can modify this course
      if (!canModifyResource(user.role, user.id, existingCourse.teacherId, UserRole.TEACHER)) {
        return Response.json(
          {
            error: 'Forbidden',
            message: 'You can only delete your own courses',
            statusCode: 403,
          },
          { status: 403 }
        );
      }

      await prisma.course.delete({
        where: { id: courseId },
      });

      return Response.json({
        message: 'Course deleted successfully',
        courseId,
      });
    } catch (error) {
      console.error('Error deleting course:', error);
      return Response.json(
        {
          error: 'Internal Server Error',
          message: 'Failed to delete course',
          statusCode: 500,
        },
        { status: 500 }
      );
    }
  },
  [UserRole.TEACHER, UserRole.ADMIN]
);