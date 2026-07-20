import { NextResponse } from 'next/server';
import { GridFSBucket, ObjectId } from 'mongodb';
import { connectToDatabase } from '@/src/lib/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

interface RouteContext {
    params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
        return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    try {
        const { db } = await connectToDatabase();
        const bucket = new GridFSBucket(db, { bucketName: 'uploads' });
        const objectId = new ObjectId(id);
        const file = await bucket.find({ _id: objectId }).next();

        if (!file) {
            return NextResponse.json({ error: 'Image not found' }, { status: 404 });
        }

        const chunks: Buffer[] = [];
        const downloadStream = bucket.openDownloadStream(objectId);

        for await (const chunk of downloadStream) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }

        const contentType =
            typeof file.metadata?.contentType === 'string'
                ? file.metadata.contentType
                : 'application/octet-stream';

        return new Response(new Uint8Array(Buffer.concat(chunks)), {
            headers: {
                'Content-Type': contentType,
                'Content-Length': String(file.length),
                'Cache-Control': 'public, max-age=31536000, immutable',
                'Content-Disposition': `inline; filename="${file.filename}"`,
            },
        });
    } catch (error) {
        console.error('Error loading uploaded image:', error);
        return NextResponse.json({ error: 'Failed to load image' }, { status: 500 });
    }
}
