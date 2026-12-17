import { NextResponse, type NextRequest } from "next/server";
/** Server-side gate for /admin. Set ADMIN_PASSWORD in your host's environment to switch it on.
 *  Replace with Supabase Auth and an admin role before handling real customer data. */
export function proxy(req: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return NextResponse.next();
  const [scheme, token] = (req.headers.get("authorization") ?? "").split(" ");
  if (scheme === "Basic" && token && atob(token) === `admin:${password}`) return NextResponse.next();
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Admin"' } });
}
export const config = { matcher: ["/admin/:path*"] };
