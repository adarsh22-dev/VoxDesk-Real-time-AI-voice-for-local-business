import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|widget.js|api/widget|api/realtime/session|api/realtime/tools|api/conversations|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
