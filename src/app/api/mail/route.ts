import { NextResponse } from 'next/server';
import { getSession } from '@/src/lib/session';

export const runtime = 'nodejs';

export async function POST(req: Request) {
    const session = await getSession();

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const form = await req.formData();
        const to = form.get('to')?.toString();
        const cc = form.get('cc')?.toString();
        const subject = form.get('subject')?.toString() || 'No subject';
        const html = form.get('html')?.toString() || '';

        if (!to) {
            return NextResponse.json({ error: 'Missing `to` field' }, { status: 400 });
        }

        const attachments: Array<{ filename: string; data: string }> = [];
        const files = form.getAll('attachments');

        for (const f of files) {
            // form.getAll can return File/Blob
            // @ts-ignore
            if (f && typeof (f as any).arrayBuffer === 'function') {
                // @ts-ignore
                const blob: Blob = f as unknown as Blob;
                const arrayBuffer = await blob.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);
                // @ts-ignore
                const filename = (f as any).name || 'attachment';
                attachments.push({ filename, data: buffer.toString('base64') });
            }
        }

        const payload: any = {
            from: 'info@mayankluthyagi.com',
            to: Array.isArray(to) ? to : to,
            subject,
            html,
        };

        if (cc) {
            payload.cc = cc.split(',').map((s: string) => s.trim()).filter(Boolean);
        }

        if (attachments.length) {
            // Resend expects attachment objects to include either `content` (base64) or `path`.
            // Previously we sent `data`, which caused `invalid_attachment` (422).
            payload.attachments = attachments.map((a) => ({ filename: a.filename, content: a.data }));
        }

        if (!process.env.RESEND_API_KEY) {
            return NextResponse.json({ error: 'RESEND_API_KEY not configured' }, { status: 500 });
        }

        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const text = await res.text();
        let responseData;

        try {
            responseData = JSON.parse(text);
        } catch {
            responseData = { raw: text };
        }

        if (!res.ok) {
            return NextResponse.json({
                error: 'Resend API error',
                details: responseData
            }, { status: res.status });
        }

        return NextResponse.json({ ok: true, data: responseData });
    } catch (err: any) {
        return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
    }
}
