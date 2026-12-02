import { NextRequest } from "next/server";

import { saveSubscription, storageBackend } from "@/lib/notifications/store";
import { sanitizeTopics } from "@/lib/notifications/topics";

/**
 * POST /api/notifications/subscribe
 * Body: { token: string, topics?: string[], userAgent?: string }
 *
 * Persists an FCM web-push token (KV when bound, in-memory otherwise).
 */
export async function POST(request: NextRequest) {
  let body: { token?: unknown; topics?: unknown; userAgent?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  if (!token || token.length > 4096) {
    return Response.json(
      { error: "A valid FCM token is required" },
      { status: 400 },
    );
  }

  const topics = sanitizeTopics(body.topics);
  const userAgent =
    typeof body.userAgent === "string" && body.userAgent.length <= 512
      ? body.userAgent
      : request.headers.get("user-agent") ?? undefined;

  const subscription = await saveSubscription({
    token,
    topics: topics.length ? topics : ["new-brands"],
    userAgent,
  });

  return Response.json({
    ok: true,
    topics: subscription.topics,
    backend: storageBackend(),
  });
}
