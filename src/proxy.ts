import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySessionToken } from '@/src/lib/session-token';

export async function proxy(request: NextRequest) {
    const sessionCookie = request.cookies.get('user_session');
    const { pathname } = request.nextUrl;

    const publicRoutes = ['/', '/projects', '/me', '/login', '/blogs'];
    const isPublicRoute = publicRoutes.some(route =>
        route === '/' ? pathname === '/' : pathname.startsWith(route)
    );
    const isProtectedRoute = !isPublicRoute &&
        !pathname.startsWith('/api') &&
        !pathname.startsWith('/_next') &&
        pathname !== '/favicon.ico' &&
        !pathname.includes('.');

    const session = sessionCookie
        ? await verifySessionToken(sessionCookie.value)
        : null;

    if (isProtectedRoute && !session) {
        const loginUrl = new URL('/', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
