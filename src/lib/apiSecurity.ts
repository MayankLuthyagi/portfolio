import { NextResponse } from 'next/server';
import { getSession } from '@/src/lib/session';

export async function requireAdminSession() {
    return getSession();
}

export function unauthorizedResponse() {
    return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
    );
}
