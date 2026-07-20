import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/src/lib/db';
import { createSession } from '@/src/lib/session';
import { rateLimitRequest } from '@/src/lib/rateLimit';
import bcrypt from 'bcryptjs';

export async function login(_name: string, email: string, password: string, _requestUrl?: string) {
    const { db } = await connectToDatabase();

    const user = await db.collection('admin').findOne({ email });

    if (!user) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Compare using bcrypt in case passwords in DB are hashed.
    const match = await bcrypt.compare(password, user.password || '');
    if (!match) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Create session
    await createSession(user._id.toString(), user.email);

    // Return JSON success response instead of redirect
    // Let the client handle the redirect
    return NextResponse.json({
        success: true,
        message: "Login successful",
        redirectTo: '/dashboard'
    }, { status: 200 });
}

// HTTP POST handler so clients can POST JSON to /api/auth
export async function POST(req: NextRequest) {
    try {
        const rateLimited = rateLimitRequest(req, {
            namespace: 'login',
            limit: 10,
            windowMs: 15 * 60 * 1000,
        });
        if (rateLimited) return rateLimited;

        const body = await req.json();

        // For login we only need email + password. Name is optional for sign-in.
        const { name, email, password } = body || {};

        if (!email || !password) {
            return NextResponse.json({ error: 'Missing email or password' }, { status: 400 });
        }

        // `login` returns a NextResponse (either JSON error or redirect)
        // pass the request URL so the login function can construct an absolute redirect URL
        return await login(name, email, password, req.url);
    } catch (err) {
        console.error('auth POST error:', err instanceof Error ? err.name : 'UnknownError');
        return NextResponse.json({ error: 'Unable to process login' }, { status: 400 });
    }
}
