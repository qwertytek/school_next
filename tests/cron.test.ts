import { sendScheduledEmails } from '@/lib/email';
import { prisma } from '@/lib/db';
import { sendEmail } from '@/lib/send-email';

jest.mock('@/lib/db', () => ({
  prisma: {
    user: {
      findMany: jest.fn(),
    },
    webhook: {
      findMany: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock('@/lib/send-email', () => ({
  sendEmail: jest.fn(),
}));

import { processWebhooks } from '@/lib/webhooks';
import { handleStripeWebhook } from '@/lib/stripe';

jest.mock('@/lib/stripe', () => ({
  handleStripeWebhook: jest.fn(),
}));

describe('Cron Jobs', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send emails to users with unread notifications', async () => {
    const users = [
      {
        id: 'user1',
        email: 'user1@example.com',
        notifications: [
          { title: 'Notification 1', message: 'Message 1' },
          { title: 'Notification 2', message: 'Message 2' },
        ],
      },
    ];

    (prisma.user.findMany as jest.Mock).mockResolvedValue(users);

    await sendScheduledEmails();

    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledWith({
      to: 'user1@example.com',
      subject: 'You have new notifications',
      html: '<p>Notification 1: Message 1</p><p>Notification 2: Message 2</p>',
    });
  });

  it('should process pending webhooks', async () => {
    const webhooks = [
      { id: 'webhook1', payload: { type: 'test' }, processed: false },
    ];

    (prisma.webhook.findMany as jest.Mock).mockResolvedValue(webhooks);
    (prisma.webhook.update as jest.Mock).mockResolvedValue({});

    await processWebhooks();

    expect(handleStripeWebhook).toHaveBeenCalledTimes(1);
    expect(handleStripeWebhook).toHaveBeenCalledWith({ type: 'test' });
    expect(prisma.webhook.update).toHaveBeenCalledWith({
      where: { id: 'webhook1' },
      data: { processed: true },
    });
  });
});