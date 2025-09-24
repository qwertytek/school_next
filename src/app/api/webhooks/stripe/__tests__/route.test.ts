// Mock NextResponse.json for Node environment
import { NextResponse } from "next/server";
jest.spyOn(NextResponse, "json").mockImplementation((body: any, init?: any) => ({ status: init?.status || 200, body } as unknown as NextResponse<any>));
import { NextRequest } from "next/server";
// Use Buffer for body in Node test environment
function mockRequest(headers: Record<string, string>, event?: any) {
  // Provide a Buffer containing Stripe event JSON for Node
  const body = event ? Buffer.from(JSON.stringify(event)) : Buffer.from("");
  return {
    headers: {
      get: (key: string) => headers[key],
    },
    body,
  } as unknown as NextRequest;
}
import { POST } from "../route";
import Stripe from "stripe";

const stripeSecret = "whsec_test_secret";
const stripe = new Stripe("sk_test_key", { apiVersion: "2025-08-27.basil" });

function mockStripeEvent(type: string, overrides: any = {}) {
  return {
    id: "evt_test",
    type,
    api_version: "2025-08-27.basil",
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    object: "event",
    pending_webhooks: 1,
    request: { id: "req_test", idempotency_key: null },
    data: {
      object: {
        id: "sub_test",
        status: "active",
        customer: "cus_test",
        items: { data: [{ price: { id: "price_test" } }] },
        current_period_end: Math.floor(Date.now() / 1000) + 3600,
        client_reference_id: "user123:course456",
        ...overrides,
      },
    },
  };
}

describe("Stripe Webhook Endpoint", () => {
  beforeAll(async () => {
    if (typeof global.fetch === 'undefined') {
  global.fetch = (await import('node-fetch')).default as any;
    }
  });
  it("returns 400 for missing signature", async () => {
    const req = mockRequest({});
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for invalid signature", async () => {
    const req = mockRequest({ "stripe-signature": "bad_sig" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("handles subscription created event", async () => {
    const prisma = require("@/lib/db").prisma;
    prisma.subscription = {
      upsert: jest.fn().mockResolvedValue({}),
      update: jest.fn().mockResolvedValue({}),
    };
    // Mock Stripe signature verification and DB
  const event = mockStripeEvent("customer.subscription.created");
  jest.spyOn(stripe.webhooks, "constructEvent").mockImplementation(() => event as unknown as Stripe.Event);
  const req = mockRequest({ "stripe-signature": "sig_test" }, event);
  const res = await POST(req);
  expect(res.status).toBe(200);
    // You can add more assertions for DB calls here
  });

  it("handles subscription updated event", async () => {
    const prisma = require("@/lib/db").prisma;
    prisma.subscription = {
      upsert: jest.fn().mockResolvedValue({}),
      update: jest.fn().mockResolvedValue({}),
    };
  const event = mockStripeEvent("customer.subscription.updated");
  jest.spyOn(stripe.webhooks, "constructEvent").mockImplementation(() => event as unknown as Stripe.Event);
  const req = mockRequest({ "stripe-signature": "sig_test" }, event);
  const res = await POST(req);
  expect(res.status).toBe(200);
  });

  it("handles subscription deleted event", async () => {
    const prisma = require("@/lib/db").prisma;
    prisma.subscription = {
      upsert: jest.fn().mockResolvedValue({}),
      update: jest.fn().mockResolvedValue({}),
    };
  const event = mockStripeEvent("customer.subscription.deleted");
  jest.spyOn(stripe.webhooks, "constructEvent").mockImplementation(() => event as unknown as Stripe.Event);
  const req = mockRequest({ "stripe-signature": "sig_test" }, event);
  const res = await POST(req);
  expect(res.status).toBe(200);
  });

  it("returns 500 for DB errors and retries", async () => {
    jest.spyOn(stripe.webhooks, "constructEvent").mockImplementation(() => mockStripeEvent("customer.subscription.created") as unknown as Stripe.Event);
    // Simulate DB error by throwing in upsert
    const prisma = require("@/lib/db").prisma;
    prisma.subscription = {
      upsert: jest.fn().mockRejectedValue(new Error("DB error")),
    };
  const event = mockStripeEvent("customer.subscription.created");
  jest.spyOn(stripe.webhooks, "constructEvent").mockImplementation(() => event as unknown as Stripe.Event);
  const req = mockRequest({ "stripe-signature": "sig_test" }, event);
  const res = await POST(req);
  expect(res.status).toBe(500);
  });
});
