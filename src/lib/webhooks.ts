import { prisma } from '@/lib/db';
import { handleStripeWebhook } from '@/lib/stripe';

export async function processWebhooks() {
  const pendingWebhooks = await prisma.webhook.findMany({
    where: {
      processed: false,
    },
  });

  for (const webhook of pendingWebhooks) {
    try {
      await handleStripeWebhook(webhook.payload);
      await prisma.webhook.update({
        where: {
          id: webhook.id,
        },
        data: {
          processed: true,
        },
      });
    } catch (error) {
      console.error(`Error processing webhook ${webhook.id}:`, error);
    }
  }
}
