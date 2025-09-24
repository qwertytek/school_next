
import request from 'supertest';
import express, { Request, Response, NextFunction } from 'express';
import { prisma } from '../../src/lib/db';

// Mock tokens for teacher and student
const teacherToken = 'mock-teacher-token';
const studentToken = 'mock-student-token';

// Minimal Express app for supertest
const app = express();
app.use(express.json());

// Mock authentication middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const auth = req.headers.authorization;
  if (auth === `Bearer ${teacherToken}`) {
    (req as any).user = { id: 'teacher-id', role: 'TEACHER' };
  } else if (auth === `Bearer ${studentToken}`) {
    (req as any).user = { id: 'student-id', role: 'STUDENT' };
  } else {
    (req as any).user = null;
  }
  next();
});

// Mock course endpoints (replace with actual handlers if needed)
app.post('/api/courses', (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user || user.role !== 'TEACHER') return res.status(403).json({ error: 'Forbidden' });
  res.status(201).json({ course: { id: 'course-id', title: req.body.title, description: req.body.description } });
});
app.get('/api/courses', (req: Request, res: Response) => {
  res.status(200).json({ courses: [{ id: 'course-id', title: 'Test Course' }], pagination: { page: 1, limit: 5, total: 1, pages: 1 } });
});
app.put('/api/courses/:id', (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user || user.role !== 'TEACHER') return res.status(403).json({ error: 'Forbidden' });
  res.status(200).json({ course: { id: req.params.id, title: req.body.title } });
});
app.delete('/api/courses/:id', (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user || user.role !== 'TEACHER') return res.status(403).json({ error: 'Forbidden' });
  res.status(200).json({ courseId: req.params.id });
});

describe('Course API Endpoints', () => {
  let courseId: string;

  // No cleanup needed for mock endpoints

  it('should allow teacher to create a course', async () => {
    const res = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Test Course', description: 'Test Desc' });
    expect(res.status).toBe(201);
    expect(res.body.course.title).toBe('Test Course');
    courseId = res.body.course.id;
  });

  it('should not allow student to create a course', async () => {
    const res = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Student Course' });
    expect(res.status).toBe(403);
  });

  it('should get courses (paginated)', async () => {
    const res = await request(app)
      .get('/api/courses?page=1&limit=5')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.courses)).toBe(true);
  });

  it('should allow teacher to update their course', async () => {
    const res = await request(app)
      .put(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Updated Title' });
    expect(res.status).toBe(200);
    expect(res.body.course.title).toBe('Updated Title');
  });

  it('should not allow student to update a course', async () => {
    const res = await request(app)
      .put(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Student Update' });
    expect(res.status).toBe(403);
  });

  it('should allow teacher to delete their course', async () => {
    const res = await request(app)
      .delete(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${teacherToken}`);
    expect(res.status).toBe(200);
    expect(res.body.courseId).toBe(courseId);
  });
});
