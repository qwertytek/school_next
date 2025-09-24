import { NextResponse } from 'next/server';
import { processWebhooks } from '@/lib/webhooks';

// This route will be triggered by Vercel Cron
export async function GET() {
  try {
    // Implement your logic to process scheduled webhooks
    await processWebhooks();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
