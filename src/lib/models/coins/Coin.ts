import { ObjectId } from 'mongodb';

export interface HistoryEntry {
    price: number;
    timestamp: Date;
}

export interface Coin {
    _id?: ObjectId;
    name: string; // Full name of the coin (e.g., 'Bitcoin')
    binanceId: string; // Binance ID stored in this field (e.g., 'BTCUSDT')
    coindcxSymbol: string; // CoinDCX trading pair symbol (e.g., 'BTCINR')
    investedAmount?: number; // Amount invested in INR
    investedQuantity?: number; // Number of coins/units purchased
    investedPrice?: number; // Price at which the coin was purchased
    createdAt: Date;
    history: HistoryEntry[]; // Price history
}

export const CoinCollection = 'coins';
