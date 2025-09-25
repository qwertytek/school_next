import { sendEmail, sendLessonPublishedEmail, sendSubscriptionConfirmationEmail } from '@/lib/email';
import { lessonPublishedTemplate, subscriptionConfirmationTemplate } from '@/lib/email-templates';

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn((opts) => Promise.resolve({ accepted: [opts.to], rejected: [] }))
  }))
}));

describe('Email utilities', () => {
  it('should send a basic email', async () => {
    const result = await sendEmail({ to: 'test@example.com', subject: 'Test', html: '<p>Hello</p>' });
    expect(result.accepted).toContain('test@example.com');
  });

  it('should send lesson published email', async () => {
    const result = await sendLessonPublishedEmail({
      to: 'student@example.com',
      userName: 'Student',
      courseTitle: 'Math 101',
      lessonTitle: 'Algebra Basics',
      lessonUrl: 'https://example.com/lesson/1',
    });
    expect(result.accepted).toContain('student@example.com');
  });

  it('should send subscription confirmation email', async () => {
    const result = await sendSubscriptionConfirmationEmail({
      to: 'student@example.com',
      userName: 'Student',
      courseTitle: 'Math 101',
    });
    expect(result.accepted).toContain('student@example.com');
  });

  it('should generate correct lesson published template', () => {
    const html = lessonPublishedTemplate({
      userName: 'Student',
      courseTitle: 'Math 101',
      lessonTitle: 'Algebra Basics',
      lessonUrl: 'https://example.com/lesson/1',
    });
    expect(html).toContain('Algebra Basics');
    expect(html).toContain('Math 101');
    expect(html).toContain('https://example.com/lesson/1');
  });

  it('should generate correct subscription confirmation template', () => {
    const html = subscriptionConfirmationTemplate({
      userName: 'Student',
      courseTitle: 'Math 101',
    });
    expect(html).toContain('Math 101');
    expect(html).toContain('Student');
  });
});
