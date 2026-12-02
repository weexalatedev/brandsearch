import { NextRequest } from "next/server";

import { isFcmConfigured, sendFcmMessage } from "@/lib/notifications/fcm";
import { getSubscription } from "@/lib/notifications/store";

/**
 * Simple in-memory rate limit: one test notification per token per 15s.
 * (Resets on isolate recycle — good enough for a self-service test button.)
 */
const lastSentAt = new Map<string, number>();
const RATE_LIMIT_MS = 15_000;

/**
 * POST /api/notifications/test
 * Body: { token: string }
 *
 * Sends a test push to the *caller's own* token, so users can verify their
 * subscription end-to-end without admin credentials.
 */
export async function POST(request: NextRequest) {
  if (!isFcmConfigured()) {
    return Response.json(
      { error: "FCM service account is not configured on the server" },
      { status: 503 },
    );
  }

  let body: { token?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  if (!token) {
    return Response.json({ error: "token is required" }, { status: 400 });
  }

  const now = Date.now();
  const previous = lastSentAt.get(token) ?? 0;
  if (now - previous < RATE_LIMIT_MS) {
    return Response.json(
      { error: "Slow down — try again in a few seconds" },
      { status: 429 },
    );
  }

  const subscription = await getSubscription(token);
  if (!subscription) {
    return Response.json(
      { error: "Token is not subscribed — enable notifications first" },
      { status: 404 },
    );
  }

  lastSentAt.set(token, now);
  const result = await sendFcmMessage(
    {
      title: "🔔 Test notification",
      body: "Push is live! You'll hear from BrandSearch when brands change.",
      url: "/brands",
      tag: "brandsearch-test",
    },
    { token },
  );

  if (!result.ok) {
    return Response.json(
      { error: result.error ?? "Send failed" },
      { status: 502 },
    );
  }
  return Response.json({ ok: true });
}
