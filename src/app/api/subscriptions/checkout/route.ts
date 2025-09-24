import { NextRequest } from "next/server";
import { stripe } from "@/lib/stripe";
import { createApiErrorResponse } from "@/lib/api-error";

export async function POST(req: NextRequest) {
  const { courseId, userId, priceId, successUrl, cancelUrl } = await req.json();
  if (!courseId || !userId || !priceId || !successUrl || !cancelUrl) {
    return Response.json(
      createApiErrorResponse(
        'Bad Request',
        'Missing required fields',
        400
      ),
      { status: 400 }
    );
  }
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription",
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      customer_email: undefined, // Optionally set user's email
      client_reference_id: `${userId}:${courseId}`,
      success_url: successUrl,
      cancel_url: cancelUrl,
    });
    return Response.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    return Response.json(
      createApiErrorResponse(
        'Internal Server Error',
        error.message || 'Failed to create Stripe session',
        500,
        { error }
      ),
      { status: 500 }
    );
  }
}
