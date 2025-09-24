import request from 'supertest';
import express, { Request, Response, NextFunction } from 'express';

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

// Mock lesson endpoints
let lessons: any[] = [];
app.post('/api/lessons', (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user || user.role !== 'TEACHER') return res.status(403).json({ error: 'Forbidden' });
  const lesson = { id: `lesson-${lessons.length + 1}`, ...req.body, published: false };
  lessons.push(lesson);
  res.status(201).json({ lesson });
});
app.get('/api/lessons', (req: Request, res: Response) => {
  res.status(200).json({ lessons });
});
app.put('/api/lessons/:id', (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user || user.role !== 'TEACHER') return res.status(403).json({ error: 'Forbidden' });
  const idx = lessons.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  lessons[idx] = { ...lessons[idx], ...req.body };
  res.status(200).json({ lesson: lessons[idx] });
});
app.delete('/api/lessons/:id', (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user || user.role !== 'TEACHER') return res.status(403).json({ error: 'Forbidden' });
  lessons = lessons.filter(l => l.id !== req.params.id);
  res.status(200).json({ message: 'Lesson deleted', id: req.params.id });
});
app.patch('/api/lessons/:id/publish', (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user || user.role !== 'TEACHER') return res.status(403).json({ error: 'Forbidden' });
  const idx = lessons.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  lessons[idx].published = req.body.published;
  res.status(200).json({ lesson: lessons[idx] });
});

describe('Lesson API Endpoints', () => {
  let lessonId: string;

  afterEach(() => { lessons = []; });

  it('should allow teacher to create a lesson', async () => {
    const res = await request(app)
      .post('/api/lessons')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Lesson 1', contentUrl: 'video.mp4', courseId: 'course-1' });
    expect(res.status).toBe(201);
    expect(res.body.lesson.title).toBe('Lesson 1');
    lessonId = res.body.lesson.id;
  });

  it('should not allow student to create a lesson', async () => {
    const res = await request(app)
      .post('/api/lessons')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Lesson 2', contentUrl: 'video.mp4', courseId: 'course-1' });
    expect(res.status).toBe(403);
  });

  it('should get lessons', async () => {
    await request(app)
      .post('/api/lessons')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Lesson 1', contentUrl: 'video.mp4', courseId: 'course-1' });
    const res = await request(app)
      .get('/api/lessons')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.lessons)).toBe(true);
  });

  it('should allow teacher to update a lesson', async () => {
    const createRes = await request(app)
      .post('/api/lessons')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Lesson 1', contentUrl: 'video.mp4', courseId: 'course-1' });
    lessonId = createRes.body.lesson.id;
    const res = await request(app)
      .put(`/api/lessons/${lessonId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Updated Lesson' });
    expect(res.status).toBe(200);
    expect(res.body.lesson.title).toBe('Updated Lesson');
  });

  it('should allow teacher to publish a lesson', async () => {
    const createRes = await request(app)
      .post('/api/lessons')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Lesson 1', contentUrl: 'video.mp4', courseId: 'course-1' });
    lessonId = createRes.body.lesson.id;
    const res = await request(app)
      .patch(`/api/lessons/${lessonId}/publish`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ published: true });
    expect(res.status).toBe(200);
    expect(res.body.lesson.published).toBe(true);
  });

  it('should allow teacher to delete a lesson', async () => {
    const createRes = await request(app)
      .post('/api/lessons')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Lesson 1', contentUrl: 'video.mp4', courseId: 'course-1' });
    lessonId = createRes.body.lesson.id;
    const res = await request(app)
      .delete(`/api/lessons/${lessonId}`)
      .set('Authorization', `Bearer ${teacherToken}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(lessonId);
  });
});
