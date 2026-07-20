import { ObjectId } from 'mongodb';

export interface HistoryEntry {
    price: number;
    timestamp: Date;
}

export interface Coin {
    _id?: ObjectId;
    name: string;
    binanceId: string;
    coindcxSymbol: string;
    investedAmount?: number;
    investedQuantity?: number;
    investedPrice?: number;
    createdAt: Date;
    history: HistoryEntry[];
}

export const CoinCollection = 'coins';
