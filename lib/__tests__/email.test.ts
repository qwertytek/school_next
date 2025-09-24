import { sendScheduledEmails } from '../email';

describe('sendScheduledEmails', () => {
  it('should run without throwing', async () => {
    await expect(sendScheduledEmails()).resolves.not.toThrow();
  });
});
