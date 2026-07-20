export function estimateTokenCount(text: string): number {
    if (!text) return 0;
    const cleanedText = text.trim();
    const words = cleanedText.split(/\s+/).length;
    const chars = cleanedText.length;
    const tokensByChars = chars / 4;
    const tokensByWords = words * 0.75;
    const estimatedTokens = Math.ceil((tokensByChars + tokensByWords) / 2);
    return estimatedTokens;
}

export function calculateConversationTokens(
    inputText: string,
    outputText: string,
    conversationHistory?: Array<{ role: string; content: string }>
): { inputTokens: number; outputTokens: number; totalTokens: number } {

    let inputTokens = estimateTokenCount(inputText);
    if (conversationHistory && conversationHistory.length > 0) {
        for (const msg of conversationHistory) {
            inputTokens += estimateTokenCount(msg.content);
        }
    }
    const outputTokens = estimateTokenCount(outputText);
    const totalTokens = inputTokens + outputTokens;
    return { inputTokens, outputTokens, totalTokens };
}
export function calculateCost(tokens: number, costPer1KTokens: number): number {
    return (tokens / 1000) * costPer1KTokens;
}
