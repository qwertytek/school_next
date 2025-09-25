import { prisma } from '@/lib/db';
import { sendEmail as send } from '@/lib/send-email';
import { lessonPublishedTemplate, subscriptionConfirmationTemplate } from '@/lib/email-templates';

export const sendEmail = send;

export async function sendScheduledEmails() {
  const users = await prisma.user.findMany({
    where: {
      notifications: {
        some: {
          read: false,
        },
      },
    },
    include: {
      notifications: {
        where: {
          read: false,
        },
      },
    },
  });

  for (const user of users) {
    if (user.notifications.length > 0) {
      const html = user.notifications.map((n) => `<p>${n.title}: ${n.message}</p>`).join('');
      await sendEmail({
        to: user.email,
        subject: 'You have new notifications',
        html,
      });
    }
  }
}

export async function sendLessonPublishedEmail({ to, userName, courseTitle, lessonTitle, lessonUrl }: { to: string; userName: string; courseTitle: string; lessonTitle: string; lessonUrl: string; }) {
  const html = lessonPublishedTemplate({ userName, courseTitle, lessonTitle, lessonUrl });
  return await sendEmail({ to, subject: `New Lesson Published in ${courseTitle}`, html });
}

export async function sendSubscriptionConfirmationEmail({ to, userName, courseTitle }: { to: string; userName: string; courseTitle: string; }) {
  const html = subscriptionConfirmationTemplate({ userName, courseTitle });
  return await sendEmail({ to, subject: `Subscription Confirmed for ${courseTitle}`, html });
}
