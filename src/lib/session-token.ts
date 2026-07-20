const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const encoder = new TextEncoder();

export interface SessionPayload {
    userId: string;
    email: string;
    issuedAt: number;
    expiresAt: number;
}

function getSessionSecret(): string {
    const secret = process.env.SESSION_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error('SESSION_SECRET must be configured with at least 32 characters');
    }

    return secret;
}

function encodeBase64Url(value: Uint8Array): string {
    let binary = '';
    for (const byte of value) {
        binary += String.fromCharCode(byte);
    }

    return btoa(binary)
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/g, '');
}

function decodeBase64Url(value: string): Uint8Array {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const binary = atob(padded);
    return Uint8Array.from(binary, character => character.charCodeAt(0));
}

async function getSigningKey(): Promise<CryptoKey> {
    return crypto.subtle.importKey(
        'raw',
        encoder.encode(getSessionSecret()),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify']
    );
}

export async function createSessionToken(userId: string, email: string): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    const payload: SessionPayload = {
        userId,
        email,
        issuedAt: now,
        expiresAt: now + SESSION_MAX_AGE_SECONDS,
    };

    const encodedPayload = encodeBase64Url(encoder.encode(JSON.stringify(payload)));
    const key = await getSigningKey();
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(encodedPayload));

    return `${encodedPayload}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
    try {
        const [encodedPayload, encodedSignature, extra] = token.split('.');
        if (!encodedPayload || !encodedSignature || extra) {
            return null;
        }

        const key = await getSigningKey();
        const signature = decodeBase64Url(encodedSignature);
        const isValid = await crypto.subtle.verify(
            'HMAC',
            key,
            signature.buffer as ArrayBuffer,
            encoder.encode(encodedPayload)
        );

        if (!isValid) {
            return null;
        }

        const payload = JSON.parse(
            new TextDecoder().decode(decodeBase64Url(encodedPayload))
        ) as SessionPayload;
        const now = Math.floor(Date.now() / 1000);

        if (
            typeof payload.userId !== 'string' ||
            typeof payload.email !== 'string' ||
            typeof payload.issuedAt !== 'number' ||
            typeof payload.expiresAt !== 'number' ||
            payload.issuedAt > now + 60 ||
            payload.expiresAt <= now
        ) {
            return null;
        }

        return payload;
    } catch {
        return null;
    }
}

export { SESSION_MAX_AGE_SECONDS };
