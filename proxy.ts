import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const locale = getLocaleFromPath(pathname);

  // Check if user is authenticated — auth_token is the sole source of truth.
  // The HPDC BE sets auth_token as HttpOnly; user_logged_in is not used.
  const authToken = request.cookies.get("auth_token");
  const isAuthenticated = Boolean(authToken?.value);

  // Admin route guard: decode JWT at the edge (no verify — BE 403 is the real
  // security boundary; this is defense-in-depth + UX to avoid blank admin page).
  if (pathname.match(/^\/(en|ar)\/admin/)) {
    if (!isAuthenticated || !authToken?.value) {
      return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
    }
    try {
      const { decodeJwt } = await import("jose");
      const claims = decodeJwt(authToken.value);
      if (claims.role !== "admin") {
        return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
      }
    } catch {
      return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
    }
  }

  // Public routes — no auth required
  const publicRoutes = [
    /^\/(en|ar)\/login$/,
    /^\/(en|ar)\/signup$/,
    /^\/(en|ar)\/forgot$/,
    /^\/(en|ar)\/otp/,    // prefix match — allows ?userId= query string
    /^\/(en|ar)\/reset$/,
    /^\/(en|ar)\/verify/,
    /^\/(en|ar)\/registry/,
    /^\/(en|ar)\/certificate/,
    /^\/(en|ar)\/about$/,
  ];

  const isPublicRoute = publicRoutes.some((route) => route.test(pathname));

  // Root redirect — send to locale root (home page, public)
  if (pathname === "/") {
    return NextResponse.redirect(new URL(`/${routing.defaultLocale}`, request.url));
  }

  // Locale home is public; authenticated users get redirected to dashboard
  if (pathname.match(/^\/(en|ar)\/?$/) || pathname.match(/^\/(en|ar)\/home$/)) {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
    }
    // Unauthenticated users see the home/marketing page
    return intlMiddleware(request);
  }

  // Protected routes — require auth
  const protectedRoutes = [
    /^\/(en|ar)\/dashboard/,
    /^\/(en|ar)\/profile-setup/,
    /^\/(en|ar)\/profile/,
    /^\/(en|ar)\/settings/,
    /^\/(en|ar)\/apply/,
    /^\/(en|ar)\/admin/,
  ];

  const isProtectedRoute = protectedRoutes.some((route) => route.test(pathname));

  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
  }

  // Authenticated users hitting auth pages — redirect to dashboard
  if (isAuthenticated && pathname.match(/^\/(en|ar)\/(login|signup|forgot)$/)) {
    return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
  }

  return intlMiddleware(request);
}

function getLocaleFromPath(pathname: string): string {
  const match = pathname.match(/^\/(en|ar)/);
  return match?.[1] || routing.defaultLocale;
}

export const config = {
  // Exclude _next static, API routes, favicon, static assets, AND the /qr/* legacy path
  matcher: ["/((?!_next|favicon.ico|api|trpc|qr|.*\\..*).*)"],
};
