import { lessonPublishedTemplate, subscriptionConfirmationTemplate } from "./email-templates";

export async function sendLessonPublishedEmail({ to, userName, courseTitle, lessonTitle, lessonUrl }: { to: string; userName: string; courseTitle: string; lessonTitle: string; lessonUrl: string }) {
  const html = lessonPublishedTemplate({ userName, courseTitle, lessonTitle, lessonUrl });
  return sendEmail({ to, subject: `New lesson published: ${lessonTitle}`, html });
}

export async function sendSubscriptionConfirmationEmail({ to, userName, courseTitle }: { to: string; userName: string; courseTitle: string }) {
  const html = subscriptionConfirmationTemplate({ userName, courseTitle });
  return sendEmail({ to, subject: `Subscription confirmed: ${courseTitle}`, html });
}
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });
}
