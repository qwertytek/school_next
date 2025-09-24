import { NextResponse } from 'next/server';
import { sendScheduledEmails } from '@/lib/email';

// This route will be triggered by Vercel Cron
export async function GET() {
  try {
    // Implement your logic to send scheduled emails
    await sendScheduledEmails();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
