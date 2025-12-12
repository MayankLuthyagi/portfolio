"use client";

import { useState, useEffect, useCallback } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import CoinsSelector from '@/src/components/ui/CoinsSelector';
import PriceCard from '@/src/components/ui/PriceCard';
import HistoryChart, { TimeRange } from '@/src/components/ui/HistoryChart';

interface PriceData {
    symbol: string;
    name: string;
    currentPrice: number;
    high24h: number;
    low24h: number;
    change24h: number;
    changePercentage24h: number;
}

interface CoinPriceResponse {
    coinId: string;
    name: string;
    symbol: string;
    binanceId: string;
    coindcxSymbol: string;
    currentPrice: number;
    high24h: number;
    low24h: number;
    change24h: number;
    changePercentage24h: number;
    history: Array<{ timestamp: number; price: number }>;
}

const CHART_COLORS = [
    'rgb(59, 130, 246)',   // Blue
    'rgb(16, 185, 129)',   // Green
    'rgb(245, 158, 11)',   // Orange
    'rgb(139, 92, 246)',   // Purple
    'rgb(236, 72, 153)',   // Pink
    'rgb(239, 68, 68)',    // Red
    'rgb(34, 197, 94)',    // Lime
    'rgb(168, 85, 247)',   // Violet
];

export default function ProviderStatsPage() {
    const [selectedCoins, setSelectedCoins] = useState<string[]>([]);
    const [timeRange, setTimeRange] = useState<TimeRange>('1d');
    const [priceData, setPriceData] = useState<PriceData[]>([]);
    const [historyData, setHistoryData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchPriceData = useCallback(async () => {
        if (selectedCoins.length === 0) {
            setPriceData([]);
            setHistoryData([]);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const coinIdsQuery = selectedCoins.join(',');
            const response = await fetch(`/api/coins/prices?coinIds=${coinIdsQuery}&range=${timeRange}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                const prices: PriceData[] = data.data.map((coin: CoinPriceResponse) => ({
                    symbol: coin.symbol,
                    name: coin.name,
                    currentPrice: coin.currentPrice,
                    high24h: coin.high24h,
                    low24h: coin.low24h,
                    change24h: coin.change24h,
                    changePercentage24h: coin.changePercentage24h,
                }));

                const history = data.data.map((coin: CoinPriceResponse, index: number) => ({
                    coinId: coin.coinId,
                    name: coin.name,
                    symbol: coin.symbol,
                    data: coin.history,
                    color: CHART_COLORS[index % CHART_COLORS.length],
                }));

                setPriceData(prices);
                setHistoryData(history);
            } else {
                setError(data.error || 'Failed to fetch price data');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred while fetching price data');
            console.error('Error fetching price data:', err);
        } finally {
            setLoading(false);
        }
    }, [selectedCoins, timeRange]);

    useEffect(() => {
        fetchPriceData();
    }, [fetchPriceData]);

    const handleTimeRangeChange = (range: TimeRange) => {
        setTimeRange(range);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-zinc-900 p-6">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">
                    Cryptocurrency Price Tracker
                </h1>

                {/* Error Alert */}
                {error && (
                    <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                        <div>
                            <p className="text-red-800 dark:text-red-300 font-medium">Error</p>
                            <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
                        </div>
                        <button
                            onClick={fetchPriceData}
                            className="ml-auto px-4 py-2 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded hover:bg-red-200 dark:hover:bg-red-900/60 text-sm font-medium"
                        >
                            Retry
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Coin Selector */}
                    <div className="lg:col-span-1">
                        <CoinsSelector
                            selectedCoins={selectedCoins}
                            onSelectionChange={setSelectedCoins}
                        />
                    </div>

                    {/* Right Column: Price Cards and Chart */}
                    <div className="lg:col-span-2 space-y-6">
                        {loading && selectedCoins.length > 0 && (
                            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-12 flex flex-col items-center justify-center">
                                <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
                                <p className="text-gray-600 dark:text-gray-400">Loading price data...</p>
                            </div>
                        )}

                        {!loading && selectedCoins.length === 0 && (
                            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-12 text-center">
                                <p className="text-gray-500 dark:text-gray-400 text-lg mb-2">
                                    No coins selected
                                </p>
                                <p className="text-gray-400 dark:text-gray-500 text-sm">
                                    Select coins from the left panel to view their prices and charts
                                </p>
                            </div>
                        )}

                        {!loading && selectedCoins.length > 0 && priceData.length > 0 && (
                            <>
                                {/* Price Cards Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {priceData.map((price) => (
                                        <PriceCard key={price.symbol} priceData={price} />
                                    ))}
                                </div>

                                {/* History Chart */}
                                <HistoryChart
                                    coinsHistory={historyData}
                                    timeRange={timeRange}
                                    onTimeRangeChange={handleTimeRangeChange}
                                />
                            </>
                        )}

                        {!loading && selectedCoins.length > 0 && priceData.length === 0 && !error && (
                            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-12 text-center">
                                <p className="text-gray-500 dark:text-gray-400 text-lg mb-2">
                                    No price data available
                                </p>
                                <p className="text-gray-400 dark:text-gray-500 text-sm">
                                    Price data could not be fetched for the selected coins
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Info Footer */}
                <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <p className="text-blue-800 dark:text-blue-300 text-sm">
                        <strong>Note:</strong> Prices are fetched from CoinDCX and historical data from Binance (klines).
                        Prices update in real-time when you change selections or time ranges.
                    </p>
                </div>
            </div>
        </div>
    );
}
