import { NextRequest, NextResponse } from 'next/server';
import Busboy from 'busboy';
import sharp from 'sharp';
import archiver from 'archiver';
import { Readable } from 'stream';
import { GridFSBucket } from 'mongodb';
import { connectToDatabase } from '@/src/lib/db';
import { requireAdminSession, unauthorizedResponse } from '@/src/lib/apiSecurity';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const SUPPORTED_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'jfif'];
type TargetFormat = 'webp' | 'jpeg' | 'png' | 'avif' | 'jfif';

interface ProcessedImage {
    buffer: Buffer;
    filename: string;
    relativePath?: string;
}

/**
 * Smart compression: iteratively reduce quality until output is smaller than input
 */
async function compressImage(
    inputBuffer: Buffer,
    targetFormat: TargetFormat
): Promise<Buffer> {
    const inputSize = inputBuffer.length;
    let quality = 85;
    const minQuality = 60;
    const qualityStep = 5;

    let bestBuffer = inputBuffer;
    let bestSize = inputSize;

    while (quality >= minQuality) {
        try {
            let sharpInstance = sharp(inputBuffer);

            switch (targetFormat) {
                case 'webp':
                    sharpInstance = sharpInstance.webp({ quality });
                    break;
                case 'jpeg':
                case 'jfif':
                    sharpInstance = sharpInstance.jpeg({ quality });
                    break;
                case 'png':
                    sharpInstance = sharpInstance.png({ quality });
                    break;
                case 'avif':
                    sharpInstance = sharpInstance.avif({ quality });
                    break;
            }

            const outputBuffer = await sharpInstance.toBuffer();
            const outputSize = outputBuffer.length;

            if (outputSize < inputSize * 0.95 && outputSize < bestSize) {
                bestBuffer = outputBuffer;
                bestSize = outputSize;
            }

            if (outputSize < inputSize * 0.7) {
                break;
            }

            quality -= qualityStep;
        } catch (error) {
            console.error(`Error compressing at quality ${quality}:`, error);
            break;
        }
    }

    if (bestSize >= inputSize) {
        let sharpInstance = sharp(inputBuffer);
        switch (targetFormat) {
            case 'webp':
                sharpInstance = sharpInstance.webp({ quality: 85 });
                break;
            case 'jpeg':
            case 'jfif':
                sharpInstance = sharpInstance.jpeg({ quality: 85 });
                break;
            case 'png':
                sharpInstance = sharpInstance.png({ quality: 85 });
                break;
            case 'avif':
                sharpInstance = sharpInstance.avif({ quality: 85 });
                break;
        }
        return await sharpInstance.toBuffer();
    }

    return bestBuffer;
}

/**
 * Check if file is a supported image
 */
function isSupportedImage(filename: string): boolean {
    const ext = filename.split('.').pop()?.toLowerCase();
    return ext ? SUPPORTED_FORMATS.includes(ext) : false;
}

/**
 * Generate new filename with target extension
 */
function getConvertedFilename(originalFilename: string, targetFormat: string): string {
    const baseName = originalFilename.replace(/\.[^/.]+$/, '');
    return `${baseName}.${targetFormat}`;
}

/**
 * Parse multipart/form-data using Busboy
 */
async function parseFormData(req: NextRequest): Promise<{
    files: Array<{ buffer: Buffer; filename: string; relativePath?: string }>;
    format: string;
    folder?: string;
}> {
    return new Promise((resolve, reject) => {
        const files: Array<{ buffer: Buffer; filename: string; relativePath?: string }> = [];
        let targetFormat = 'webp';
        let targetFolder: string | undefined;

        (async () => {
            try {
                const contentType = req.headers.get('content-type') || '';
                const arrayBuffer = await req.arrayBuffer();
                const bodyBuffer = Buffer.from(arrayBuffer);

                const nodeStream = new Readable();
                nodeStream.push(bodyBuffer);
                nodeStream.push(null);

                const busboy = Busboy({ headers: { 'content-type': contentType } });

                // Attach busboy event handlers to the created nodeStream below

                busboy.on('field', (fieldname, value) => {
                    if (fieldname === 'format') {
                        targetFormat = value;
                    } else if (fieldname === 'folder') {
                        targetFolder = value;
                    }
                });

                busboy.on('file', (fieldname, fileStream, info) => {
                    const { filename } = info;
                    let relativePath: string | undefined;
                    let cleanFilename = filename || '';

                    if (/fakepath/i.test(cleanFilename)) {
                        cleanFilename = cleanFilename.replace(/^.*[\\/]/, '');
                    } else if (cleanFilename.includes('/') || cleanFilename.includes('\\')) {
                        relativePath = cleanFilename.replace(/^([A-Za-z]:)?[\\/]+/, '');
                        cleanFilename = cleanFilename.replace(/^.*[\\/]/, '');
                    }

                    if (!isSupportedImage(cleanFilename)) {
                        fileStream.resume();
                        return;
                    }

                    const chunks: Buffer[] = [];

                    fileStream.on('data', (chunk) => {
                        chunks.push(chunk);
                    });

                    fileStream.on('end', () => {
                        const buffer = Buffer.concat(chunks);
                        files.push({ buffer, filename: cleanFilename, relativePath });
                    });
                });

                busboy.on('finish', () => {
                    resolve({ files, format: targetFormat, folder: targetFolder });
                });

                busboy.on('error', (error) => {
                    reject(error);
                });

                nodeStream.pipe(busboy);
            } catch (err) {
                reject(err);
            }
        })();
    });
}

/**
 * POST /api/upload
 */
export async function POST(req: NextRequest) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { files, format, folder } = await parseFormData(req);

        if (files.length === 0) {
            return NextResponse.json(
                { error: 'No valid image files provided' },
                { status: 400 }
            );
        }

        if (folder) {
            const file = files[0];

            // Serverless deployments do not preserve files written to /public at
            // runtime. Store uploaded images in MongoDB so they remain available
            // across deployments and instances.
            const imageBuffer = await sharp(file.buffer)
                .rotate()
                .webp({ quality: 85 })
                .toBuffer();
            const sanitizedFilename = file.filename
                .replace(/\.[^/.]+$/, '')
                .replace(/[^a-z0-9_-]/gi, '_');
            const filename = `${Date.now()}-${sanitizedFilename}.webp`;
            const { db } = await connectToDatabase();
            const bucket = new GridFSBucket(db, { bucketName: 'uploads' });
            const uploadStream = bucket.openUploadStream(filename, {
                metadata: {
                    contentType: 'image/webp',
                    folder,
                    originalFilename: file.filename,
                },
            });

            await new Promise<void>((resolve, reject) => {
                uploadStream.once('finish', () => resolve());
                uploadStream.once('error', reject);
                uploadStream.end(imageBuffer);
            });

            const url = `/api/images/${uploadStream.id.toString()}`;
            return NextResponse.json({ success: true, url });
        }

        const targetFormat = (format as 'webp' | 'jpeg' | 'png' | 'avif' | 'jfif') || 'webp';

        const VALID_TARGETS = ['webp', 'jpeg', 'png', 'avif', 'jfif'];
        const chosenFormat = (
            VALID_TARGETS.includes(targetFormat) ? targetFormat : 'webp'
        ) as TargetFormat;

        const processedImages: ProcessedImage[] = [];

        for (const file of files) {
            try {
                try {
                    await sharp(file.buffer).metadata();
                } catch (metaErr) {
                    console.error(`Skipping file (unsupported or corrupt): ${file.filename}`, metaErr);
                    continue;
                }

                const compressedBuffer = await compressImage(
                    file.buffer,
                    chosenFormat
                );

                const newFilename = getConvertedFilename(file.filename, chosenFormat);

                processedImages.push({
                    buffer: compressedBuffer,
                    filename: newFilename,
                    relativePath: file.relativePath,
                });
            } catch (err) {
                console.error(`Error processing file ${file.filename}:`, err);
                continue;
            }
        }

        if (processedImages.length === 0) {
            return NextResponse.json(
                { error: 'No valid image files were processed. Files may be unsupported or corrupt.' },
                { status: 400 }
            );
        }

        if (processedImages.length === 1) {
            const image = processedImages[0];
            const contentType = chosenFormat === 'jfif' ? 'image/jpeg' : `image/${chosenFormat}`;
            return new Response(new Uint8Array(image.buffer), {
                headers: {
                    'Content-Type': contentType,
                    'Content-Disposition': `attachment; filename="${image.filename}"`,
                },
            });
        }
        const archive = archiver('zip', {
            zlib: { level: 9 },
        });
        const stream = new ReadableStream({
            start(controller) {
                archive.on('data', (chunk) => {
                    controller.enqueue(chunk);
                });

                archive.on('end', () => {
                    controller.close();
                });

                archive.on('error', (err) => {
                    controller.error(err);
                });

                processedImages.forEach((image) => {
                    const path = image.relativePath || image.filename;
                    archive.append(image.buffer, { name: path });
                });

                archive.finalize();
            },
        });

        return new NextResponse(stream, {
            headers: {
                'Content-Type': 'application/zip',
                'Content-Disposition': 'attachment; filename="converted-images.zip"',
            },
        });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json(
            { error: 'Failed to process images' },
            { status: 500 }
        );
    }
}
