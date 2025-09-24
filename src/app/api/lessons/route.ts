import { NextRequest } from "next/server";
import { UserRole } from "@prisma/client";
import { withAuthorization } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { createApiErrorResponse } from "@/lib/api-error";

// GET /api/lessons - List lessons (all roles)
export const GET = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    try {
      const { searchParams } = new URL(req.url);
      const courseId = searchParams.get('courseId');
      const published = searchParams.get('published');
      const where: any = {};
      if (courseId) where.courseId = courseId;
      if (published !== null) where.published = published === 'true';

      // Students must have an active subscription to access lessons for a course
      if (user.role === UserRole.STUDENT && courseId) {
        const hasSubscription = await import("@/lib/auth-utils").then(m => m.hasActiveSubscription(user.id, courseId));
        if (!await hasSubscription) {
          return Response.json(
            createApiErrorResponse(
              'Forbidden',
              'Active subscription required to access lessons for this course',
              403
            ),
            { status: 403 }
          );
        }
        // Students can only see published lessons
        where.published = true;
      }

      const lessons = await prisma.lesson.findMany({ where });
      return Response.json({ lessons });
    } catch (error) {
      console.error('Error fetching lessons:', error);
      return Response.json(
        createApiErrorResponse(
          'Internal Server Error',
          'Failed to fetch lessons',
          500,
          { error }
        ),
        { status: 500 }
      );
    }
  },
  [UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN]
);

// POST /api/lessons - Create lesson (teacher/admin only)
export const POST = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    try {
      const body = await req.json();
      const { title, contentUrl, courseId } = body;
      if (!title || !courseId || !contentUrl) {
        return Response.json(
          createApiErrorResponse(
            'Bad Request',
            'Title, contentUrl, and courseId required',
            400
          ),
          { status: 400 }
        );
      }
      const lesson = await prisma.lesson.create({
        data: { title, contentUrl, courseId, published: false },
      });
      return Response.json({ lesson }, { status: 201 });
    } catch (error) {
      console.error('Error creating lesson:', error);
      return Response.json(
        createApiErrorResponse(
          'Internal Server Error',
          'Failed to create lesson',
          500,
          { error }
        ),
        { status: 500 }
      );
    }
  },
  [UserRole.TEACHER, UserRole.ADMIN]
);

// PUT /api/lessons/:id - Update lesson (teacher/admin only)
export const PUT = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    try {
      const { id } = context.params;
      const body = await req.json();
      const lesson = await prisma.lesson.update({
        where: { id },
        data: body,
      });
      return Response.json({ lesson });
    } catch (error) {
      console.error('Error updating lesson:', error);
      return Response.json(
        createApiErrorResponse(
          'Internal Server Error',
          'Failed to update lesson',
          500,
          { error }
        ),
        { status: 500 }
      );
    }
  },
  [UserRole.TEACHER, UserRole.ADMIN]
);

// DELETE /api/lessons/:id - Delete lesson (teacher/admin only)
export const DELETE = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    try {
      const { id } = context.params;
      await prisma.lesson.delete({ where: { id } });
      return Response.json({ message: 'Lesson deleted', id });
    } catch (error) {
      console.error('Error deleting lesson:', error);
      return Response.json(
        createApiErrorResponse(
          'Internal Server Error',
          'Failed to delete lesson',
          500,
          { error }
        ),
        { status: 500 }
      );
    }
  },
  [UserRole.TEACHER, UserRole.ADMIN]
);

// PATCH /api/lessons/:id/publish - Publish/unpublish lesson (teacher/admin only)
export const PATCH = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    try {
      const { id } = context.params;
      const { published } = await req.json();
      const lesson = await prisma.lesson.update({
        where: { id },
        data: { published },
      });

      // If lesson is published, send email notifications to all subscribers
      if (published) {
        const course = await prisma.course.findUnique({
          where: { id: lesson.courseId },
          select: { title: true },
        });
        const subscriptions = await prisma.subscription.findMany({
          where: { courseId: lesson.courseId, status: 'ACTIVE' },
          include: { user: true },
        });
        const { sendLessonPublishedEmail } = await import("@/lib/email");
        await Promise.all(subscriptions.map(sub =>
          sendLessonPublishedEmail({
            to: sub.user.email,
            userName: sub.user.name || sub.user.email,
            courseTitle: course?.title || '',
            lessonTitle: lesson.title,
            lessonUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/courses/${lesson.courseId}/lessons/${lesson.id}`,
          })
        ));
      }
      return Response.json({ lesson });
    } catch (error) {
      console.error('Error publishing/unpublishing lesson:', error);
      return Response.json(
        createApiErrorResponse(
          'Internal Server Error',
          'Failed to publish/unpublish lesson',
          500,
          { error }
        ),
        { status: 500 }
      );
    }
  },
  [UserRole.TEACHER, UserRole.ADMIN]
);
