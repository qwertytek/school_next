// Simple retry helper for async operations
async function retry<T>(fn: () => Promise<T>, maxAttempts = 3, delayMs = 500): Promise<T> {
  let attempt = 0;
  let lastError: any;
  while (attempt < maxAttempts) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      attempt++;
      if (attempt < maxAttempts) {
        await new Promise(res => setTimeout(res, delayMs * Math.pow(2, attempt - 1)));
      }
    }
  }
  throw lastError;
}
import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createApiErrorResponse } from "@/lib/api-error";
import { prisma } from "src/lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-08-27.basil",
});

// Buffer helper for Next.js API routes
async function buffer(readable: ReadableStream<Uint8Array>): Promise<Buffer> {
  const reader = readable.getReader();
  let chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

export async function POST(req: NextRequest) {
  // Stripe requires the raw body for signature verification
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json(
      createApiErrorResponse(
        'Bad Request',
        'Missing Stripe signature',
        400
      ),
      { status: 400 }
    );
  }

  let buf: Buffer;
  try {
    // Support Buffer body in Node (for tests) and ReadableStream in Edge
    if (req.body instanceof Buffer) {
      buf = req.body;
    } else if (typeof req.body === "string") {
      buf = Buffer.from(req.body);
    } else {
      buf = await buffer(req.body as ReadableStream<Uint8Array>);
    }
  } catch (err) {
    return NextResponse.json(
      createApiErrorResponse(
        'Bad Request',
        'Failed to read request body',
        400,
        { error: err }
      ),
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      buf,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    return NextResponse.json(
      createApiErrorResponse(
        'Bad Request',
        `Webhook Error: ${err.message}`,
        400,
        { error: err }
      ),
      { status: 400 }
    );
  }

  // Handle subscription events
  try {
    switch (event.type) {
      case "customer.subscription.created": {
        const sub = event.data.object as Stripe.Subscription;
        // Extract userId and courseId from client_reference_id if available
        let userId: string | undefined;
        let courseId: string | undefined;
        const clientRef = (sub as any)["client_reference_id"];
        if (typeof clientRef === "string") {
          const parts = clientRef.split(":");
          if (parts.length === 2) {
            userId = parts[0];
            courseId = parts[1];
          }
        }
        if (!userId || !courseId) {
          throw new Error("Missing userId or courseId in Stripe subscription client_reference_id");
        }
        await retry(() =>
          prisma.subscription.upsert({
            where: { stripeSubscriptionId: sub.id },
            update: {
              status: "ACTIVE",
              stripeCustomerId: typeof sub.customer === "string" ? sub.customer : undefined,
              stripePriceId: Array.isArray(sub.items.data) && sub.items.data[0]?.price?.id ? sub.items.data[0].price.id : undefined,
              currentPeriodEnd: (sub as any)["current_period_end"] ? new Date((sub as any)["current_period_end"] * 1000) : undefined,
            },
            create: {
              stripeSubscriptionId: sub.id,
              stripeCustomerId: typeof sub.customer === "string" ? sub.customer : undefined,
              stripePriceId: Array.isArray(sub.items.data) && sub.items.data[0]?.price?.id ? sub.items.data[0].price.id : undefined,
              currentPeriodEnd: (sub as any)["current_period_end"] ? new Date((sub as any)["current_period_end"] * 1000) : undefined,
              status: "ACTIVE",
              user: { connect: { id: userId } },
              course: { connect: { id: courseId } },
            },
          }), 3, 500
        );
        break;
      }
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        await retry(() =>
          prisma.subscription.update({
            where: { stripeSubscriptionId: sub.id },
            data: {
              status: (sub.status?.toUpperCase() as any) || "ACTIVE",
              stripePriceId: Array.isArray(sub.items.data) && sub.items.data[0]?.price?.id ? sub.items.data[0].price.id : undefined,
              currentPeriodEnd: (sub as any)["current_period_end"] ? new Date((sub as any)["current_period_end"] * 1000) : undefined,
            },
          }), 3, 500
        );
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await retry(() =>
          prisma.subscription.update({
            where: { stripeSubscriptionId: sub.id },
            data: {
              status: "CANCELED",
              currentPeriodEnd: (sub as any)["current_period_end"] ? new Date((sub as any)["current_period_end"] * 1000) : undefined,
            },
          }), 3, 500
        );
        break;
      }
      default:
        // Ignore other events
        break;
    }
    return NextResponse.json({ received: true });
  } catch (err: any) {
    // Error handling for event processing
    return NextResponse.json(
      createApiErrorResponse(
        'Internal Server Error',
        `Event handling error: ${err.message}`,
        500,
        { error: err }
      ),
      { status: 500 }
    );
  }
}
