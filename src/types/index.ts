// Global type definitions
export interface User {
  id: string;
  email: string;
  name?: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN';
}

export interface Course {
  id: string;
  title: string;
  description: string;
  teacherId: string;
  teacher: User;
  lessons: Lesson[];
  subscriptions: Subscription[];
}

export interface Lesson {
  id: string;
  title: string;
  contentUrl: string;
  published: boolean;
  courseId: string;
  course: Course;
}

export interface Subscription {
  id: string;
  userId: string;
  courseId: string;
  status: 'ACTIVE' | 'CANCELED' | 'INCOMPLETE' | 'PAST_DUE';
  stripeSubscriptionId?: string;
  user: User;
  course: Course;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  user: User;
}
