import { NextRequest, NextResponse } from "next/server";

/** Coarse gate: portals need a session cookie. Real authorization happens in the API. */
export function proxy(req: NextRequest) {
  if (!req.cookies.get("tz_token")) {
    const url = req.nextUrl.clone();
    url.pathname = "/ingresar";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/app/:path*", "/contador/:path*", "/admin/:path*"] };
