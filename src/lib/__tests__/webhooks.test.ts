import { processWebhooks } from '@/lib/webhooks';
import { prisma } from '@/lib/db';
import { handleStripeWebhook } from '@/lib/stripe';

jest.mock('@/lib/db', () => ({
  prisma: {
    webhook: {
      findMany: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock('@/lib/stripe', () => ({
  handleStripeWebhook: jest.fn(),
}));

describe('processWebhooks', () => {
  afterEach(() => {
    jest.clearAllMocks();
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

  it('should not throw an error if there are no pending webhooks', async () => {
    (prisma.webhook.findMany as jest.Mock).mockResolvedValue([]);

    await expect(processWebhooks()).resolves.not.toThrow();
  });
});
