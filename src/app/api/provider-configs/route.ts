import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/src/lib/db';
import { ProviderConfig, ProviderConfigCollection, PROVIDER_TEMPLATES } from '@/src/lib/models/modals/Modal';
import { requireAdminSession, unauthorizedResponse } from '@/src/lib/apiSecurity';

function toSafeConfig(config: ProviderConfig) {
    return {
        _id: config._id,
        provider: config.provider,
        credit: config.credit,
        totalTokensUsed: config.totalTokensUsed,
        configured: Boolean(config.api_key),
        createdAt: config.createdAt,
        updatedAt: config.updatedAt,
    };
}

async function requireAdmin() {
    const session = await requireAdminSession();
    return session ? null : unauthorizedResponse();
}

// GET all provider configs (WITHOUT exposing API keys)
export async function GET() {
    const denied = await requireAdmin();
    if (denied) return denied;

    try {
        const { db } = await connectToDatabase();
        const configs = await db.collection<ProviderConfig>(ProviderConfigCollection).find({}).toArray();

        // SECURITY: Remove API keys from response - only send metadata
        const safeConfigs = configs.map(toSafeConfig);

        return NextResponse.json({ success: true, configs: safeConfigs });
    } catch (error) {
        console.error('Error fetching provider configs:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch provider configs' },
            { status: 500 }
        );
    }
}

// POST - Create or update a provider config
export async function POST(request: NextRequest) {
    const denied = await requireAdmin();
    if (denied) return denied;

    try {
        const body = await request.json();
        const { provider, api_key, credit } = body;

        if (
            typeof provider !== 'string' ||
            !PROVIDER_TEMPLATES.some(template => template.name === provider) ||
            typeof api_key !== 'string' ||
            api_key.length < 8 ||
            api_key.length > 500
        ) {
            return NextResponse.json(
                { success: false, error: 'A supported provider and valid API key are required' },
                { status: 400 }
            );
        }

        const providerName = provider as ProviderConfig['provider'];

        const normalizedCredit = credit === undefined ? 0 : Number(credit);
        if (!Number.isFinite(normalizedCredit) || normalizedCredit < 0) {
            return NextResponse.json(
                { success: false, error: 'Credit must be a non-negative number' },
                { status: 400 }
            );
        }

        const { db } = await connectToDatabase();

        // Check if provider config already exists
        const existing = await db.collection<ProviderConfig>(ProviderConfigCollection)
            .findOne({ provider: providerName });

        if (existing) {
            // Update existing
            await db.collection<ProviderConfig>(ProviderConfigCollection).updateOne(
                { provider: providerName },
                {
                    $set: {
                        api_key,
                        credit: normalizedCredit,
                        updatedAt: new Date(),
                    }
                }
            );

            return NextResponse.json({
                success: true,
                config: toSafeConfig({
                    ...existing,
                    api_key,
                    credit: normalizedCredit,
                    updatedAt: new Date(),
                }),
            });
        } else {
            // Create new
            const newConfig: ProviderConfig = {
                provider: providerName,
                api_key,
                credit: normalizedCredit,
                totalTokensUsed: 0,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            const result = await db.collection<ProviderConfig>(ProviderConfigCollection)
                .insertOne(newConfig);

            return NextResponse.json({
                success: true,
                config: toSafeConfig({ ...newConfig, _id: result.insertedId }),
            });
        }
    } catch (error) {
        console.error('Error saving provider config:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to save provider config' },
            { status: 500 }
        );
    }
}

// DELETE - Delete a provider config
export async function DELETE(request: NextRequest) {
    const denied = await requireAdmin();
    if (denied) return denied;

    try {
        const { searchParams } = new URL(request.url);
        const provider = searchParams.get('provider');

        if (
            typeof provider !== 'string' ||
            !PROVIDER_TEMPLATES.some(template => template.name === provider)
        ) {
            return NextResponse.json(
                { success: false, error: 'Supported provider name is required' },
                { status: 400 }
            );
        }

        const providerName = provider as ProviderConfig['provider'];

        const { db } = await connectToDatabase();

        const result = await db.collection<ProviderConfig>(ProviderConfigCollection)
            .deleteOne({ provider: providerName });

        if (result.deletedCount === 0) {
            return NextResponse.json(
                { success: false, error: 'Provider config not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting provider config:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete provider config' },
            { status: 500 }
        );
    }
}

// PATCH - Update provider credit or other fields
export async function PATCH(request: NextRequest) {
    const denied = await requireAdmin();
    if (denied) return denied;

    try {
        const body = await request.json();
        const { provider, api_key, credit } = body;

        if (
            typeof provider !== 'string' ||
            !PROVIDER_TEMPLATES.some(template => template.name === provider)
        ) {
            return NextResponse.json(
                { success: false, error: 'Supported provider name is required' },
                { status: 400 }
            );
        }

        const providerName = provider as ProviderConfig['provider'];

        const { db } = await connectToDatabase();

        const updateFields: Partial<ProviderConfig> & { updatedAt: Date } = {
            updatedAt: new Date(),
        };
        if (api_key !== undefined) {
            if (typeof api_key !== 'string' || api_key.length < 8 || api_key.length > 500) {
                return NextResponse.json(
                    { success: false, error: 'API key is invalid' },
                    { status: 400 }
                );
            }
            updateFields.api_key = api_key;
        }
        if (credit !== undefined) {
            const normalizedCredit = Number(credit);
            if (!Number.isFinite(normalizedCredit) || normalizedCredit < 0) {
                return NextResponse.json(
                    { success: false, error: 'Credit must be a non-negative number' },
                    { status: 400 }
                );
            }
            updateFields.credit = normalizedCredit;
        }

        if (Object.keys(updateFields).length === 1) {
            return NextResponse.json(
                { success: false, error: 'No provider fields to update' },
                { status: 400 }
            );
        }

        const result = await db.collection<ProviderConfig>(ProviderConfigCollection)
            .updateOne(
                { provider: providerName },
                { $set: updateFields }
            );

        if (result.matchedCount === 0) {
            return NextResponse.json(
                { success: false, error: 'Provider config not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating provider config:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update provider config' },
            { status: 500 }
        );
    }
}
