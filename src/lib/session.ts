import { cookies } from 'next/headers';
import {
    createSessionToken,
    SESSION_MAX_AGE_SECONDS,
    SessionPayload,
    verifySessionToken,
} from '@/src/lib/session-token';

const SESSION_COOKIE_NAME = 'user_session';

export async function createSession(userId: string, email: string) {
    const sessionToken = await createSessionToken(userId, email);
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE_NAME, sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: SESSION_MAX_AGE_SECONDS,
        path: '/',
    });
}

export async function getSession(): Promise<SessionPayload | null> {
    try {
        const cookieStore = await cookies();
        const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

        if (!sessionCookie) {
            return null;
        }

        return verifySessionToken(sessionCookie.value);
    } catch {
        return null;
    }
}

export async function destroySession() {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
}

export { SESSION_COOKIE_NAME };
