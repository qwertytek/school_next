# Vercel Cron Job Setup

This project uses Vercel Cron to run scheduled background jobs for email delivery and webhook processing.

## How to Configure Vercel Cron

1. **Go to your Vercel project dashboard.**
2. **Navigate to Settings → Cron Jobs.**
3. **Add a new Cron Job:**
   - **Path:** `/api/cron/email`
   - **Schedule:** e.g., `0 * * * *` (every hour)
   - **Description:** Sends scheduled emails.
4. **Add another Cron Job:**
   - **Path:** `/api/cron/webhook`
   - **Schedule:** e.g., `*/15 * * * *` (every 15 minutes)
   - **Description:** Processes scheduled webhooks.

## API Routes
- `src/app/api/cron/email/route.ts`: Handles scheduled email delivery.
- `src/app/api/cron/webhook/route.ts`: Handles scheduled webhook processing.

## Customization
- Implement your logic in `lib/email.ts` and `lib/webhooks.ts`.
- Adjust schedules as needed for your use case.

For more info, see [Vercel Cron documentation](https://vercel.com/docs/cron-jobs).
