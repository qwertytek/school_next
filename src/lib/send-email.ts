interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(options: EmailOptions) {
  // In a real-world application, this would use an email service like SendGrid,
  // AWS SES, or Nodemailer to send the email.
  console.log(`Sending email to ${options.to} with subject "${options.subject}"`);
  // Simulate a delay for sending the email
  await new Promise(resolve => setTimeout(resolve, 1000));
  return { accepted: [options.to], rejected: [] };
}