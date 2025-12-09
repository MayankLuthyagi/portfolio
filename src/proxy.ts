import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const sessionCookie = request.cookies.get('user_session');
    const { pathname } = request.nextUrl;

    // Public (allowlist) routes — these do NOT require login
    const publicRoutes = ['/', '/projects', '/myprofile', '/login'];
    const isPublicRoute = publicRoutes.some(route =>
        route === '/' ? pathname === '/' : pathname.startsWith(route)
    );

    // Consider a route protected if it's not public. Note: API and _next
    // paths are already excluded by the matcher, but we keep a defensive check.
    // Also allow requests for static files (contain a file extension) so that
    // assets in `public/` (e.g. `/logo/...`, `/project_thumnails/...`) are
    // served without being redirected to the login page.
    const isProtectedRoute = !isPublicRoute &&
        !pathname.startsWith('/api') &&
        !pathname.startsWith('/_next') &&
        pathname !== '/favicon.ico' &&
        !pathname.includes('.');

    // If trying to access a protected route without a session, redirect to login
    if (isProtectedRoute && !sessionCookie) {
        const loginUrl = new URL('/', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // If logged in and trying to access login page, redirect to dashboard
    if (pathname === '/' && sessionCookie) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
