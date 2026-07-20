import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession, unauthorizedResponse } from '@/src/lib/apiSecurity';

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // Maximum duration for Vercel Pro (10s for Hobby)

// GET /api/coins/prices?coinIds=id1,id2&range=1d
export async function GET(request: NextRequest) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { searchParams } = new URL(request.url);
        const coinIdsParam = searchParams.get('coinIds');
        const range = searchParams.get('range') || '1d';

        if (!coinIdsParam) {
            return NextResponse.json(
                { success: false, error: 'coinIds parameter is required' },
                { status: 400 }
            );
        }

        const coinIds = coinIdsParam.split(',');

        // First, get coin details from our database
        const { connectToDatabase } = await import('@/src/lib/db');
        const { CoinCollection } = await import('@/src/lib/models/coins/Coin');
        const { ObjectId } = await import('mongodb');
        const { db } = await connectToDatabase();

        const coins = await db.collection(CoinCollection)
            .find({ binanceId: { $in: coinIds } })
            .toArray();

        if (coins.length === 0) {
            return NextResponse.json(
                { success: false, error: 'No coins found' },
                { status: 404 }
            );
        }

        // We'll use CoinDCX for current price / 24h stats (for price cards & portfolio)
        // and Binance for historical klines (for charts).
        // Fetch CoinDCX tickers once for quick lookup.
        let coindcxTickerMap = new Map();
        try {
            const coindcxResp = await fetch('https://api.coindcx.com/exchange/ticker', {
                signal: AbortSignal.timeout(5000), // 5 second timeout
            });
            const coindcxData = await coindcxResp.json();
            if (Array.isArray(coindcxData)) {
                coindcxData.forEach((t: any) => {
                    if (t && t.market) coindcxTickerMap.set(t.market, t);
                });
            }
        } catch (err) {
            console.error('Error fetching CoinDCX tickers:', err);
        }

        // Prepare results
        const results = await Promise.all(coins.map(async (coin: any) => {
            let currentPrice = 0;
            let high24h = 0;
            let low24h = 0;
            let change24h = 0;
            let changePercentage24h = 0;
            let priceSource = 'unknown';
            let conversionApplied = false;
            let conversionRate = 1;

            // Use CoinDCX ticker for current price/stats if present (used by price cards/portfolio)
            const cdTicker = coindcxTickerMap.get(coin.coindcxSymbol);
            if (cdTicker) {
                currentPrice = parseFloat(cdTicker.last_price) || 0;
                high24h = parseFloat(cdTicker.high) || currentPrice;
                low24h = parseFloat(cdTicker.low) || currentPrice;
                if (cdTicker.change_24_hour !== undefined) {
                    change24h = parseFloat(cdTicker.change_24_hour) || 0;
                }
                // Try to compute percentage if not provided
                const prev = currentPrice - change24h;
                if (prev > 0) changePercentage24h = (change24h / prev) * 100;
                priceSource = 'coindcx';
            }

            // Collect meta errors per coin for diagnostics
            const metaErrors: string[] = [];

            // Attempt to fetch data from Binance for history. Binance uses symbols like BTCUSDT.
            // Create candidate symbols to try (common fallbacks).
            const candidates: string[] = [];
            const rawSymbol = (coin.coindcxSymbol || '').toUpperCase();
            const baseSymbol = (coin.symbol || '').toUpperCase();

            if (rawSymbol) {
                candidates.push(rawSymbol);
                if (rawSymbol.endsWith('INR')) {
                    candidates.push(rawSymbol.replace(/INR$/, 'USDT'));
                    candidates.push(rawSymbol.replace(/INR$/, 'USD'));
                }
                if (rawSymbol.endsWith('USDT') === false) {
                    candidates.push(rawSymbol + 'USDT');
                }
            }
            if (baseSymbol) {
                candidates.push(baseSymbol + 'USDT');
                candidates.push(baseSymbol + 'BUSD');
                candidates.push(baseSymbol + 'USD');
            }

            // Deduplicate
            const tried = new Set<string>();
            const candidateList = candidates.filter(s => {
                if (!s) return false;
                if (tried.has(s)) return false;
                tried.add(s);
                return true;
            });

            let usedSymbol: string | null = null;

            // Helper to try fetch a binance endpoint and see if symbol exists
            for (const sym of candidateList) {
                try {
                    const priceResp = await fetch(
                        `https://api.binance.com/api/v3/ticker/price?symbol=${sym}`,
                        { signal: AbortSignal.timeout(3000) } // 3 second timeout per attempt
                    );
                    if (priceResp.ok) {
                        const priceJson = await priceResp.json();
                        if (priceJson && priceJson.price) {
                            // mark the Binance symbol as usable but do not override
                            // CoinDCX-derived INR prices here — we'll only use Binance
                            // values later when CoinDCX data is not available.
                            usedSymbol = sym;
                            break;
                        }
                    }
                } catch (e) {
                    metaErrors.push(`symbol-check-failed:${sym}:${String(e)}`);
                    // ignore and try next
                }
            }

            // If we found a usable symbol on Binance, fetch 24hr stats (only if CoinDCX didn't provide)
            // and klines history for charting.
            let history: Array<{ timestamp: number; price: number }> = [];

            if (usedSymbol) {
                if (priceSource === 'unknown') priceSource = 'binance';
                try {
                    const ticker24Resp = await fetch(
                        `https://api.binance.com/api/v3/ticker/24hr?symbol=${usedSymbol}`,
                        { signal: AbortSignal.timeout(3000) }
                    );
                    if (ticker24Resp.ok) {
                        const t24 = await ticker24Resp.json();
                        // Only override current/24h stats if CoinDCX didn't provide them
                        if (!cdTicker) {
                            currentPrice = parseFloat(t24.lastPrice) || currentPrice;
                            high24h = parseFloat(t24.highPrice) || currentPrice;
                            low24h = parseFloat(t24.lowPrice) || currentPrice;
                            change24h = parseFloat(t24.priceChange) || 0;
                            changePercentage24h = parseFloat(t24.priceChangePercent) || 0;
                        }
                    }
                } catch (err) {
                    metaErrors.push(`ticker24h-failed:${usedSymbol}:${String(err)}`);
                    console.error(`Error fetching 24h ticker for ${usedSymbol}:`, err);
                }

                // Prepare klines params based on range
                const { interval, limit } = getKlineParams(range);

                try {
                    const klinesResp = await fetch(
                        `https://api.binance.com/api/v3/klines?symbol=${usedSymbol}&interval=${interval}&limit=${limit}`,
                        { signal: AbortSignal.timeout(5000) } // 5 second timeout for klines
                    );
                    if (klinesResp.ok) {
                        const klines = await klinesResp.json();
                        if (Array.isArray(klines)) {
                            history = klines.map((k: any) => ({ timestamp: k[0], price: Number(k[4]) }));
                        }
                    }
                } catch (err) {
                    metaErrors.push(`klines-failed:${usedSymbol}:${String(err)}`);
                    console.error(`Error fetching klines for ${usedSymbol}:`, err);
                }

                // Convert USD-like prices to INR using a resilient lookup with fallbacks.
                // Do the conversion even if klines/history is empty so the
                // current/high/low values from Binance (USD-like) are shown in INR
                // when CoinDCX didn't provide INR data.
                async function getUsdToInrRate(): Promise<number> {
                    const providers = [
                        'https://api.exchangerate.host/latest?base=USD&symbols=INR',
                        'https://open.er-api.com/v6/latest/USD',
                        'https://api.exchangerate-api.com/v4/latest/USD'
                    ];

                    for (const url of providers) {
                        try {
                            const resp = await fetch(url);
                            if (!resp.ok) continue;
                            const json = await resp.json();
                            const rate = json?.rates?.INR || json?.conversion_rates?.INR;
                            if (rate && typeof rate === 'number') return rate;
                        } catch (e) {
                            // try next
                        }
                    }
                    return 1; // fallback (will be obvious in debugging output)
                }

                try {
                    const usdLike = /(?:USDT|USD|BUSD)$/i.test(usedSymbol || '');
                    let usedRate = 1;

                    if (usdLike) {
                        usedRate = await getUsdToInrRate();

                        if (usedRate !== 1) {
                            if (history.length > 0) {
                                history = history.map(h => ({ timestamp: h.timestamp, price: h.price * usedRate }));
                            }

                            if (!cdTicker) {
                                currentPrice = currentPrice * usedRate;
                                high24h = high24h * usedRate;
                                low24h = low24h * usedRate;
                                change24h = change24h * usedRate;
                            }

                            conversionApplied = true;
                            conversionRate = usedRate;
                        } else {
                            console.warn(`USD->INR rate lookup failed or returned 1 for ${usedSymbol}`);
                        }
                    }
                } catch (err) {
                    metaErrors.push(`usd-to-inr-failed:${usedSymbol}:${String(err)}`);
                    console.error(`Error converting USD->INR for ${usedSymbol}:`, err);
                }
            }

            if (!usedSymbol) {
                metaErrors.push('no-usable-binance-symbol');
            }

            return {
                coinId: coin._id.toString(),
                name: coin.name,
                symbol: coin.coindcxSymbol,
                binanceId: coin.binanceId,
                coindcxSymbol: coin.coindcxSymbol,
                currentPrice,
                high24h,
                low24h,
                change24h,
                changePercentage24h,
                investedAmount: coin.investedAmount,
                investedQuantity: coin.investedQuantity,
                investedPrice: coin.investedPrice,
                history,
                _meta: {
                    priceSource,
                    conversionApplied,
                    conversionRate,
                    errors: metaErrors
                }
            };
        }));

        return NextResponse.json({
            success: true,
            data: results
        });

    } catch (error: any) {
        console.error('Error fetching coin prices:', error);
        return NextResponse.json(
            { success: false, error: `Failed to fetch prices: ${error.message || 'Unknown error'}` },
            { status: 500 }
        );
    }
}

function getDaysFromRange(range: string): string {
    switch (range) {
        case '1h':
            return '1'; // default 1 day span for small ranges when using external APIs
        case '24h':
        case '1d':
            return '1';
        case '1w':
            return '7';
        case '1m':
            return '30';
        case '3m':
            return '90';
        case '6m':
            return '180';
        case '1y':
            return '365';
        case 'max':
            return 'max';
        default:
            return '7';
    }
}

function getKlineParams(range: string): { interval: string; limit: number } {
    switch (range) {
        case '1h':
            return { interval: '1m', limit: 60 };
        case '24h':
        case '1d':
            return { interval: '5m', limit: 288 }; // ~24h
        case '1w':
            return { interval: '1h', limit: 168 };
        case '1m':
            return { interval: '4h', limit: 180 };
        case '3m':
            return { interval: '12h', limit: 180 };
        case '6m':
            return { interval: '12h', limit: 360 };
        case '1y':
            return { interval: '1d', limit: 365 };
        case 'max':
            return { interval: '1d', limit: 1000 };
        default:
            return { interval: '1h', limit: 168 };
    }
}
