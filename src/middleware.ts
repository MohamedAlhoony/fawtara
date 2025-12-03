import { NextRequest, NextResponse } from "next/server";

const PUBLIC_FILE = /\.(.*)$/;
const locales = ["en", "ar"];
const defaultLocale = "ar";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files, Next.js internals, and API routes
  if (PUBLIC_FILE.test(pathname)) {
    return;
  }

  // Check if user is logged in (e.g., token exists in cookies)
  const token = request.cookies.get("authToken")?.value;
  const expiresIn = request.cookies.get("expiresIn")?.value;

  const isLoggedIn = !!token && isTokenValid(expiresIn);

  // 🔒 Redirect unauthenticated users trying to access the home page
  if (
    !isLoggedIn &&
    !pathname.match(/^\/(en|ar)\/(reset-password|login)\/?$/)
  ) {
    return NextResponse.redirect(
      new URL(`/${getLocale(pathname)}/login`, request.url)
    );
  }
  // 🚪 Redirect logged-in users away from login page
  if (isLoggedIn && pathname.match(/^\/(en|ar)\/login\/?$/)) {
    return NextResponse.redirect(
      new URL(`/${getLocale(pathname)}/`, request.url)
    );
  }
  // 🏠 Redirect home page to /profile
  if (pathname.match(/^\/(en|ar)\/?$/)) {
    return NextResponse.redirect(
      new URL(`/${getLocale(pathname)}/profile`, request.url)
    );
  }
  // 🌍 Locale redirection
  const pathnameIsMissingLocale = locales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  if (pathnameIsMissingLocale) {
    const locale = defaultLocale;
    return NextResponse.redirect(new URL(`/${locale}${pathname}`, request.url));
  }

  return NextResponse.next();
}

// Helper to extract locale from path
function getLocale(path: string): string {
  const match = path.match(/^\/(en|ar)/);
  return match?.[1] ?? defaultLocale;
}

// Helper to validate the token expiration
function isTokenValid(expiresIn: string | undefined): boolean {
  if (!expiresIn) return false;

  const expirationTime = parseInt(expiresIn, 10);
  const currentTime = getCurrentTimeInLibya(); // Get current time in ar-LY timezone

  return currentTime < expirationTime; // Token is valid if current time is less than expiration time
}

// Helper to get the current time in ar-LY timezone
function getCurrentTimeInLibya(): number {
  const libyaTime = new Date().toLocaleString("en-US", {
    timeZone: "Africa/Tripoli", // Libya timezone
  });
  return Math.floor(new Date(libyaTime).getTime() / 1000); // Convert to UNIX timestamp in seconds
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"], // Same as before
};
