import { ObjectId } from 'mongodb';

export interface Message {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    feedback?: 'like' | 'dislike' | null;
    image?: string;
    tokenUsage?: {
        inputTokens: number;
        outputTokens: number;
        totalTokens: number;
        estimatedCost: number;
        isEstimated?: boolean;
    };
}

export interface ChatSession {
    _id?: ObjectId;
    userId: string;
    title: string;
    createdAt: Date;
    lastMessageAt: Date;
    messages: { [modalId: string]: Message[] };
}

export const ChatSessionCollection = 'chatSessions';
