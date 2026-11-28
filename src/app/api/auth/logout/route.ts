import { NextRequest, NextResponse } from "next/server";

import { getSessionFromRequest } from "@/lib/auth/session";
import { clearSessionCookie } from "@/lib/auth/session-cookie";
import { revokeSession } from "@/lib/auth/session-revocation";
import { revokeSession as revokeSessionGenerations } from "@/lib/auth/session-store";
import { securityHeadersForRequest } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  // Clearing the cookie only affects this browser. Revoking the session id
  // server-side kills every token generation of this login, including copies.
  // A rotated-out copy of the cookie must still be able to log the session out,
  // so a stale generation is accepted here (and only here) to identify it.
  const session = getSessionFromRequest(request, { allowStaleGeneration: true });
  if (session) {
    await revokeSession(session);
    // Also kill every token generation, so none of them verifies again.
    revokeSessionGenerations({ userId: session.userId, sessionId: session.sid });
  }

  const response = NextResponse.json(
    { ok: true },
    // Clearing the session cookie must never be cached.
    { headers: securityHeadersForRequest(request, { noStore: true }) },
  );
  clearSessionCookie(response);
  return response;
}
