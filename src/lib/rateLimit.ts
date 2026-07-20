import { NextResponse } from 'next/server';

interface RateLimitEntry {
    count: number;
    resetAt: number;
}

interface RateLimitOptions {
    namespace: string;
    limit: number;
    windowMs: number;
    identifier?: string;
}

const globalRateLimit = globalThis as typeof globalThis & {
    __personalPortfolioRateLimits?: Map<string, RateLimitEntry>;
};

const rateLimits = globalRateLimit.__personalPortfolioRateLimits ?? new Map<string, RateLimitEntry>();
globalRateLimit.__personalPortfolioRateLimits = rateLimits;

function getClientIp(request: Request): string {
    const forwardedFor = request.headers.get('x-forwarded-for');
    if (forwardedFor) {
        return forwardedFor.split(',')[0].trim();
    }

    return request.headers.get('x-real-ip') || 'unknown';
}

function removeExpiredEntries(now: number) {
    if (rateLimits.size < 1000) {
        return;
    }

    for (const [key, entry] of rateLimits.entries()) {
        if (entry.resetAt <= now) {
            rateLimits.delete(key);
        }
    }
}

export function rateLimitRequest(
    request: Request,
    options: RateLimitOptions
): NextResponse | null {
    const now = Date.now();
    removeExpiredEntries(now);

    const identifier = options.identifier || getClientIp(request);
    const key = `${options.namespace}:${identifier}`;
    const existing = rateLimits.get(key);
    const entry = !existing || existing.resetAt <= now
        ? { count: 1, resetAt: now + options.windowMs }
        : { count: existing.count + 1, resetAt: existing.resetAt };

    rateLimits.set(key, entry);

    if (entry.count <= options.limit) {
        return null;
    }

    const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again later.' },
        {
            status: 429,
            headers: {
                'Retry-After': retryAfter.toString(),
                'X-RateLimit-Limit': options.limit.toString(),
                'X-RateLimit-Reset': Math.ceil(entry.resetAt / 1000).toString(),
            },
        }
    );
}
