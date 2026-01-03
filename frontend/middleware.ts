import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("session-token");
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ["/auth/signin", "/auth/signup", "/auth/verify", "/auth/change-password"];
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  // If no token and trying to access protected route, redirect to signin
  if (!token && !isPublicRoute && pathname !== "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/signin";
    return NextResponse.redirect(url);
  }

  // If has token and trying to access auth pages (except change-password), redirect to appropriate dashboard
  if (token && isPublicRoute && pathname !== "/auth/change-password") {
    try {
      // Decode JWT to get user role
      const payload = JSON.parse(atob(token.value.split('.')[1]));
      const role = payload.role;
      
      const url = request.nextUrl.clone();
      url.pathname = role === "ADMIN" ? "/admin" : "/employee";
      return NextResponse.redirect(url);
    } catch (error) {
      // Invalid token, allow to continue to auth pages
      return NextResponse.next();
    }
  }

  // Role-based access control for protected routes
  if (token && !isPublicRoute) {
    try {
      const payload = JSON.parse(atob(token.value.split('.')[1]));
      const role = payload.role;
      
      const url = request.nextUrl.clone();

      // Redirect admin trying to access employee routes
      if (pathname.startsWith("/employee") && role === "ADMIN") {
        url.pathname = "/admin";
        return NextResponse.redirect(url);
      }

      // Redirect employee trying to access admin routes
      if (pathname.startsWith("/admin") && role === "EMPLOYEE") {
        url.pathname = "/employee";
        return NextResponse.redirect(url);
      }
    } catch (error) {
      // Invalid token, redirect to signin
      const url = request.nextUrl.clone();
      url.pathname = "/auth/signin";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/employee/:path*",
    "/auth/:path*",
  ],
};
