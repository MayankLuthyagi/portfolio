import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/src/lib/db';
import { Coin, CoinCollection } from '@/src/lib/models/coins/Coin';
import { requireAdminSession, unauthorizedResponse } from '@/src/lib/apiSecurity';

// POST /api/coins - Add a new coin
export async function POST(request: NextRequest) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const body = await request.json();
        const { name, binanceId, coindcxSymbol, investedAmount, investedQuantity, investedPrice } = body;

        // Validate required fields
        if (!name || !binanceId || !coindcxSymbol) {
            return NextResponse.json(
                { success: false, error: 'Name, binanceId, and coindcxSymbol are required' },
                { status: 400 }
            );
        }

        // Normalize values (store Binance symbol upper-cased in new field)
        const upperCoindcxSymbol = coindcxSymbol.toUpperCase().trim();
        const upperBinanceId = binanceId.toUpperCase().trim();
        const trimmedName = name.trim();

        // Connect to database
        const { db } = await connectToDatabase();

        // Check if coin already exists (by symbol stored in binanceId field)
        const existingCoin = await db.collection<Coin>(CoinCollection).findOne({
            binanceId: upperBinanceId
        });

        if (existingCoin) {
            return NextResponse.json(
                { success: false, error: 'Coin with this Binance ID already exists' },
                { status: 409 }
            );
        }

        // Create new coin
        const newCoin: Coin = {
            name: trimmedName,
            binanceId: upperBinanceId,
            coindcxSymbol: upperCoindcxSymbol,
            createdAt: new Date(),
            history: []
        };

        // Add optional investment fields if provided
        if (investedAmount !== undefined && investedAmount !== null && investedAmount !== '') {
            newCoin.investedAmount = parseFloat(investedAmount);
        }
        if (investedQuantity !== undefined && investedQuantity !== null && investedQuantity !== '') {
            newCoin.investedQuantity = parseFloat(investedQuantity);
        }
        if (investedPrice !== undefined && investedPrice !== null && investedPrice !== '') {
            newCoin.investedPrice = parseFloat(investedPrice);
        }

        const result = await db.collection<Coin>(CoinCollection).insertOne(newCoin);

        return NextResponse.json({
            success: true,
            coin: {
                _id: result.insertedId,
                ...newCoin
            }
        });

    } catch (error: any) {
        console.error('Error adding coin:', error);
        return NextResponse.json(
            { success: false, error: `Failed to add coin: ${error.message || 'Unknown error'}` },
            { status: 500 }
        );
    }
}

// GET /api/coins - Get all coins
export async function GET() {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { db } = await connectToDatabase();

        const coins = await db.collection<Coin>(CoinCollection)
            .find({})
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json({
            success: true,
            coins
        });

    } catch (error: any) {
        console.error('Error fetching coins:', error);
        return NextResponse.json(
            { success: false, error: `Failed to fetch coins: ${error.message || 'Unknown error'}` },
            { status: 500 }
        );
    }
}
