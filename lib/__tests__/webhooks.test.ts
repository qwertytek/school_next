import { processWebhooks } from '../webhooks';

describe('processWebhooks', () => {
  it('should run without throwing', async () => {
    await expect(processWebhooks()).resolves.not.toThrow();
  });
});
