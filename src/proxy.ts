import { NextRequest, NextResponse } from "next/server";
import { ApiErrorResponse } from "@/types/ApiResponse";

export default function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;

    const authSession = req.cookies.get("auth_session")?.value;
    const isAuthenticated = Boolean(authSession);

    const isProtectedApi =
        pathname.startsWith("/api/result") ||
        pathname.startsWith("/api/rc") ||
        pathname.startsWith("/api/im");
    const isProtectedPage =
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/rc") ||
        pathname.startsWith("/im");
    const isAuthPage = pathname.startsWith("/login");

    // Intercept protected API routes
    if (isProtectedApi && !isAuthenticated) {
        const errorResponse: ApiErrorResponse = {
            success: false,
            error: "Session expired. Please sign in again.",
            code: "SESSION_EXPIRED",
            expired: true,
        };
        const response = NextResponse.json(errorResponse, { status: 401 });
        response.cookies.set("auth_session", "", { maxAge: 0, path: "/" });
        return response;
    }

    const isPrefetch =
        req.headers.get("next-router-prefetch") === "1" ||
        req.headers.get("purpose") === "prefetch";

    // Never return a 307 redirect to Next.js prefetch, or Router Cache will replay it after login/logout
    if (isPrefetch && ((isProtectedPage && !isAuthenticated) || (isAuthPage && isAuthenticated))) {
        return new NextResponse(null, { status: 401, headers: { "Cache-Control": "no-store" } });
    }

    // Intercept protected pages
    if (isProtectedPage && !isAuthenticated) {
        const loginUrl = new URL("/login", req.url);
        const response = NextResponse.redirect(loginUrl, {
            headers: { "Cache-Control": "no-store" },
        });
        response.cookies.set("auth_session", "", { maxAge: 0, path: "/" });
        return response;
    }

    // Already signed in — don't show the login form again
    if (isAuthPage && isAuthenticated) {
        return NextResponse.redirect(new URL("/dashboard", req.url), {
            headers: { "Cache-Control": "no-store" },
        });
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/api/result/:path*",
        "/api/rc/:path*",
        "/api/im/:path*",
        "/dashboard/:path*",
        "/rc/:path*",
        "/im/:path*",
        "/login",
    ],
};