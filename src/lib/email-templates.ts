export function lessonPublishedTemplate({ userName, courseTitle, lessonTitle, lessonUrl }: { userName: string; courseTitle: string; lessonTitle: string; lessonUrl: string }) {
  return `
    <h2>Hi ${userName},</h2>
    <p>A new lesson <strong>${lessonTitle}</strong> has been published in your course <strong>${courseTitle}</strong>.</p>
    <p><a href="${lessonUrl}">Click here to view the lesson</a></p>
    <p>Thank you for learning with us!</p>
  `;
}

export function subscriptionConfirmationTemplate({ userName, courseTitle }: { userName: string; courseTitle: string }) {
  return `
    <h2>Welcome, ${userName}!</h2>
    <p>Your subscription to <strong>${courseTitle}</strong> is confirmed.</p>
    <p>You now have full access to all lessons and resources.</p>
    <p>Thank you for subscribing!</p>
  `;
}
