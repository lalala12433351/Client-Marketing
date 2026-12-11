import { NextResponse, type NextRequest } from "next/server";
import { ROLE_COOKIE, SESSION_COOKIE } from "@/lib/session";

/**
 * Send signed-out visitors to /login and signed-in ones away from it.
 * `/admin` is for the Arcle team only; team members landing on `/` go to the client list.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = request.cookies.has(SESSION_COOKIE);
  const admin = request.cookies.get(ROLE_COOKIE)?.value === "admin";
  const home = admin ? "/admin" : "/";

  if (pathname === "/login") {
    return signedIn ? NextResponse.redirect(new URL(home, request.url)) : NextResponse.next();
  }
  if (!signedIn) {
    const url = new URL("/login", request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith("/admin") && !admin) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (pathname === "/" && admin) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Everything except Next internals, static files and the design system reference.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|design-system|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)"],
};
