import {
  type NextFetchEvent,
  type NextMiddleware,
  type NextRequest,
  NextResponse,
} from "next/server";

import NextAuth from "next-auth";

import authConfig from "@/auth.config";
import {
  CUSTOM_DOMAIN_ROUTE,
  customDomainsEnabled,
  customHostRoute,
  hostnameOf,
  isAppHost,
} from "@/lib/custom-domain";
import { APP_DOMAIN } from "@/lib/site";

// Edge-safe auth instance (no Prisma adapter, JWT session only).
const { auth } = NextAuth(authConfig);

const authMiddleware = auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const path = nextUrl.pathname;
  const isOnDashboard = path.startsWith("/dashboard");
  const isOnAdmin = path.startsWith("/admin");
  const isOnLogin = path === "/login" || path.startsWith("/login/");

  // Gate the app behind auth. The username -> /onboarding check (dashboard) and
  // the ADMIN role check (admin) both live in their layouts (server,
  // DB-truthful) since the JWT can't see the DB here.
  if ((isOnDashboard || isOnAdmin) && !isLoggedIn) {
    const url = new URL("/login", nextUrl);
    url.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(url);
  }

  // Authenticated users shouldn't sit on the login pages.
  if (isOnLogin && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  return NextResponse.next();
  // `auth()` is typed as a route handler here; at runtime it's a middleware.
}) as unknown as NextMiddleware;

const AUTH_PATH_RE = /^\/(?:dashboard|admin|login)(?:\/|$)/;

/** A user's own domain: only their public page and the endpoints it calls. */
function customDomainMiddleware(req: NextRequest, host: string) {
  const route = customHostRoute(req.nextUrl.pathname);
  if (route === "allow") return NextResponse.next();

  const url = req.nextUrl.clone();
  if (route === "profile") {
    // The Edge can't read the DB; the page itself checks that the domain is verified.
    url.pathname = `${CUSTOM_DOMAIN_ROUTE}/${encodeURIComponent(hostnameOf(host))}`;
    return NextResponse.rewrite(url);
  }

  // Built from the Host header: behind a proxy, `req.nextUrl` can carry the
  // server's internal address instead of the domain the visitor is on.
  const protocol = req.headers.get("x-forwarded-proto")?.split(",")[0].trim() || "https";
  return NextResponse.redirect(`${protocol === "http" ? "http" : "https"}://${host}/`);
}

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const host = req.headers.get("host") ?? "";
  if (customDomainsEnabled() && !isAppHost(host, APP_DOMAIN)) {
    return customDomainMiddleware(req, host);
  }
  if (AUTH_PATH_RE.test(req.nextUrl.pathname)) return authMiddleware(req, event);
  return NextResponse.next();
}

export const config = {
  // Every page and endpoint, because a custom domain can be hit on any path.
  // Build assets are the same on every host.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
