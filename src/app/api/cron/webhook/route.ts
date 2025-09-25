import { NextResponse } from 'next/server';
import { processWebhooks } from '@/lib/webhooks';

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const requestSecret = request.headers.get('authorization')?.replace('Bearer ', '');

  if (!cronSecret || requestSecret !== cronSecret) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await processWebhooks();
    return NextResponse.json({ success: true });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
