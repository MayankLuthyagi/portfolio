import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/src/lib/db';
import { Coin, CoinCollection } from '@/src/lib/models/coins/Coin';
import { ObjectId } from 'mongodb';
import { requireAdminSession, unauthorizedResponse } from '@/src/lib/apiSecurity';

// PUT /api/coins/crud/:id - Update a coin
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { id } = await params;
        const body = await request.json();
        const { name, binanceId, coindcxSymbol, investedAmount, investedQuantity, investedPrice } = body;

        // Validate required fields
        if (!name || !binanceId || !coindcxSymbol) {
            return NextResponse.json(
                { success: false, error: 'Name, binanceId, and coindcxSymbol are required' },
                { status: 400 }
            );
        }

        // Validate ID
        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, error: 'Invalid coin ID' },
                { status: 400 }
            );
        }

        // Normalize values (store Binance symbol upper-cased in existing field)
        const upperCoindcxSymbol = coindcxSymbol.toUpperCase().trim();
        const upperBinanceId = binanceId.toUpperCase().trim();
        const trimmedName = name.trim();

        // Connect to database
        const { db } = await connectToDatabase();

        // Check if another coin with same symbol already exists
        const existingCoin = await db.collection<Coin>(CoinCollection).findOne({
            _id: { $ne: new ObjectId(id) },
            binanceId: upperBinanceId
        });

        if (existingCoin) {
            return NextResponse.json(
                { success: false, error: 'Another coin with this Binance ID already exists' },
                { status: 409 }
            );
        }

        // Build update object
        const updateObj: any = {
            name: trimmedName,
            binanceId: upperBinanceId,
            coindcxSymbol: upperCoindcxSymbol
        };

        // Add optional investment fields if provided
        if (investedAmount !== undefined && investedAmount !== null && investedAmount !== '') {
            updateObj.investedAmount = parseFloat(investedAmount);
        }
        if (investedQuantity !== undefined && investedQuantity !== null && investedQuantity !== '') {
            updateObj.investedQuantity = parseFloat(investedQuantity);
        }
        if (investedPrice !== undefined && investedPrice !== null && investedPrice !== '') {
            updateObj.investedPrice = parseFloat(investedPrice);
        }

        // Update coin
        const result = await db.collection<Coin>(CoinCollection).findOneAndUpdate(
            { _id: new ObjectId(id) },
            { $set: updateObj },
            { returnDocument: 'after' }
        );

        if (!result) {
            return NextResponse.json(
                { success: false, error: 'Coin not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            coin: result
        });

    } catch (error: any) {
        console.error('Error updating coin:', error);
        return NextResponse.json(
            { success: false, error: `Failed to update coin: ${error.message || 'Unknown error'}` },
            { status: 500 }
        );
    }
}

// DELETE /api/coins/crud/:id - Delete a coin
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { id } = await params;
        // Validate ID
        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, error: 'Invalid coin ID' },
                { status: 400 }
            );
        }

        // Connect to database
        const { db } = await connectToDatabase();

        // Delete coin
        const result = await db.collection<Coin>(CoinCollection).deleteOne({
            _id: new ObjectId(id)
        });

        if (result.deletedCount === 0) {
            return NextResponse.json(
                { success: false, error: 'Coin not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Coin deleted successfully'
        });

    } catch (error: any) {
        console.error('Error deleting coin:', error);
        return NextResponse.json(
            { success: false, error: `Failed to delete coin: ${error.message || 'Unknown error'}` },
            { status: 500 }
        );
    }
}
