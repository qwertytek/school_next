import { NextRequest } from "next/server";
import { UserRole } from "@prisma/client";
import { withAuthorization } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { createApiErrorResponse } from "@/lib/api-error";

// GET /api/courses - Get courses (accessible to all authenticated users)
export const GET = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    try {
      const { searchParams } = new URL(req.url);
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const teacherId = searchParams.get('teacherId');
      
      const skip = (page - 1) * limit;
      
      const where = teacherId ? { teacherId } : {};
      
      const [courses, total] = await Promise.all([
        prisma.course.findMany({
          where,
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
          skip,
          take: limit,
          orderBy: {
            createdAt: 'desc',
          },
        }),
        prisma.course.count({ where }),
      ]);

      return Response.json({
        courses,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error('Error fetching courses:', error);
      return Response.json(
        createApiErrorResponse(
          'Internal Server Error',
          'Failed to fetch courses',
          500,
          { error }
        ),
        { status: 500 }
      );
    }
  },
  [UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN]
);

// POST /api/courses - Create course (teacher and admin only)
export const POST = withAuthorization(
  async (req: NextRequest, context: any, user: any) => {
    try {
      const body = await req.json();
      const { title, description } = body;

      if (!title) {
        return Response.json(
          createApiErrorResponse(
            'Bad Request',
            'Title is required',
            400
          ),
          { status: 400 }
        );
      }

      const course = await prisma.course.create({
        data: {
          title,
          description: description || '',
          teacherId: user.id,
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
        message: 'Course created successfully',
        course,
      }, { status: 201 });
    } catch (error) {
      console.error('Error creating course:', error);
      return Response.json(
        createApiErrorResponse(
          'Internal Server Error',
          'Failed to create course',
          500,
          { error }
        ),
        { status: 500 }
      );
    }
  },
  [UserRole.TEACHER, UserRole.ADMIN]
);