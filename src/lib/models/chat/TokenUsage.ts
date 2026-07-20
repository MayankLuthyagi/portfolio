import { ObjectId } from 'mongodb';

export interface TokenUsageLog {
    _id?: ObjectId;
    userId: string;
    modalId: string;
    modalName: string;
    provider: string;
    sessionId?: string;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    inputCost: number;
    outputCost: number;
    totalCost: number;
    isEstimated: boolean;
    promptLength: number;
    responseLength: number;
    hadImage: boolean;
    createdAt: Date;
}

export const TokenUsageLogCollection = 'tokenUsageLogs';
