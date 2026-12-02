import { NextRequest } from "next/server";

import { getSubscription, storageBackend } from "@/lib/notifications/store";

/**
 * GET /api/notifications/status?token=...
 * Returns the subscription state for a stored FCM token.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim() ?? "";
  if (!token) {
    return Response.json({ active: false, topics: [] });
  }

  const subscription = await getSubscription(token);
  return Response.json({
    active: Boolean(subscription),
    topics: subscription?.topics ?? [],
    createdAt: subscription?.createdAt,
    backend: storageBackend(),
  });
}
