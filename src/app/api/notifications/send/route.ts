import { NextRequest } from "next/server";

import {
  isFcmConfigured,
  mapWithConcurrency,
  sendFcmMessage,
  type FcmSendResult,
} from "@/lib/notifications/fcm";
import {
  deleteSubscription,
  listSubscriptions,
  storageBackend,
} from "@/lib/notifications/store";
import { isValidTopic } from "@/lib/notifications/topics";

/**
 * POST /api/notifications/send   (admin)
 * Header: x-admin-secret: <ADMIN_SECRET>
 * Body: { title, body?, url?, icon?, tag?, topic? }
 *
 * Fans a notification out to every stored FCM subscription. When `topic` is
 * set, only subscribers of that topic receive it. Unregistered tokens are
 * pruned automatically. Protected by the ADMIN_SECRET env var.
 */
export async function POST(request: NextRequest) {
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret) {
    return Response.json(
      { error: "ADMIN_SECRET is not configured on the server" },
      { status: 503 },
    );
  }
  if (request.headers.get("x-admin-secret") !== adminSecret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isFcmConfigured()) {
    return Response.json(
      { error: "FCM service account is not configured" },
      { status: 503 },
    );
  }

  let body: {
    title?: unknown;
    body?: unknown;
    url?: unknown;
    icon?: unknown;
    tag?: unknown;
    topic?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return Response.json({ error: "title is required" }, { status: 400 });
  }
  const payload = {
    title,
    body: typeof body.body === "string" ? body.body : undefined,
    url: typeof body.url === "string" ? body.url : "/brands",
    icon: typeof body.icon === "string" ? body.icon : undefined,
    tag: typeof body.tag === "string" ? body.tag : undefined,
  };
  const topic =
    typeof body.topic === "string" && isValidTopic(body.topic)
      ? body.topic
      : undefined;

  const subscriptions = await listSubscriptions(topic);
  if (subscriptions.length === 0) {
    return Response.json({
      ok: true,
      sent: 0,
      failed: 0,
      pruned: 0,
      backend: storageBackend(),
      note: "No subscribers stored yet",
    });
  }

  const results = await mapWithConcurrency(
    subscriptions,
    20,
    (sub): Promise<FcmSendResult> =>
      sendFcmMessage(payload, { token: sub.token }),
  );

  let sent = 0;
  let failed = 0;
  const pruned: string[] = [];
  const errors: string[] = [];
  results.forEach((result, index) => {
    if (result.ok) {
      sent += 1;
    } else {
      failed += 1;
      if (result.unregistered) pruned.push(subscriptions[index].token);
      if (result.error && errors.length < 5) errors.push(result.error);
    }
  });

  await Promise.all(pruned.map((token) => deleteSubscription(token)));

  return Response.json({
    ok: sent > 0,
    sent,
    failed,
    pruned: pruned.length,
    backend: storageBackend(),
    errors: errors.length ? errors : undefined,
  });
}
