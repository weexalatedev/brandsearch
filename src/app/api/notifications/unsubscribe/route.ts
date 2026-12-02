import { NextRequest } from "next/server";

import { deleteSubscription } from "@/lib/notifications/store";

/**
 * POST /api/notifications/unsubscribe
 * Body: { token: string }
 */
export async function POST(request: NextRequest) {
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

  await deleteSubscription(token);
  return Response.json({ ok: true });
}
