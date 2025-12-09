"use client";

import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export type TimeRange = '1h' | '24h' | '1d' | '1w' | '1m' | '3m' | '6m' | '1y' | 'max';

interface HistoryDataPoint {
    timestamp: number;
    price: number;
}

interface CoinHistory {
    coinId: string;
    name: string;
    symbol: string;
    data: HistoryDataPoint[];
    color: string;
}

interface HistoryChartProps {
    coinsHistory: CoinHistory[];
    timeRange: TimeRange;
    onTimeRangeChange: (range: TimeRange) => void;
    loading?: boolean;
}

const TIME_RANGES: TimeRange[] = ['1h', '24h', '1d', '1w', '1m', '3m', '6m', '1y', 'max'];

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

export default function HistoryChart({ coinsHistory, timeRange, onTimeRangeChange, loading }: HistoryChartProps) {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        console.log('HistoryChart received coinsHistory:', coinsHistory);
        console.log('Number of coins:', coinsHistory.length);
        if (coinsHistory.length > 0) {
            console.log('First coin data:', coinsHistory[0]);
            console.log('First coin history length:', coinsHistory[0].data?.length);
        }
    }, [coinsHistory]);

    const formatTimestamp = (timestamp: number, range: TimeRange) => {
        const date = new Date(timestamp);

        if (range === '1h' || range === '24h') {
            return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        } else if (range === '1d' || range === '1w') {
            return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit' });
        } else {
            return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: '2-digit' });
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(price);
    };

    const getChartData = () => {
        if (coinsHistory.length === 0) {
            return {
                labels: [],
                datasets: [],
            };
        }

        // Get all unique timestamps from all coins
        const allTimestamps = new Set<number>();
        coinsHistory.forEach(coin => {
            coin.data.forEach(point => allTimestamps.add(point.timestamp));
        });
        const sortedTimestamps = Array.from(allTimestamps).sort((a, b) => a - b);

        // Create datasets for each coin
        const datasets = coinsHistory.map((coin, index) => {
            const color = coin.color || CHART_COLORS[index % CHART_COLORS.length];

            // Create a map for quick lookup
            const dataMap = new Map(coin.data.map(d => [d.timestamp, d.price]));

            // Map data to sorted timestamps
            const data = sortedTimestamps.map(ts => dataMap.get(ts) || null);

            return {
                label: `${coin.name} (${coin.symbol})`,
                data: data,
                borderColor: color,
                backgroundColor: color.replace('rgb', 'rgba').replace(')', ', 0.1)'),
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4,
                tension: 0.4,
                fill: false,
                spanGaps: true,
            };
        });

        return {
            labels: sortedTimestamps.map(ts => formatTimestamp(ts, timeRange)),
            datasets: datasets,
        };
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: 'index' as const,
            intersect: false,
        },
        plugins: {
            legend: {
                position: 'top' as const,
                labels: {
                    color: '#d1d5db',
                    font: {
                        size: 12,
                        weight: 'bold' as const,
                    },
                    padding: 15,
                    usePointStyle: true,
                    pointStyle: 'circle',
                },
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleColor: '#fff',
                bodyColor: '#fff',
                borderColor: '#4b5563',
                borderWidth: 1,
                callbacks: {
                    label: function (context: any) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += formatPrice(context.parsed.y);
                        }
                        return label;
                    },
                },
            },
        },
        scales: {
            x: {
                ticks: {
                    color: '#d1d5db',
                    font: {
                        size: 10,
                    },
                    maxRotation: 45,
                    minRotation: 45,
                    autoSkip: true,
                    maxTicksLimit: 10,
                },
                grid: {
                    color: 'rgba(75, 85, 99, 0.3)',
                    display: false,
                },
            },
            y: {
                ticks: {
                    color: '#d1d5db',
                    callback: function (value: any) {
                        return formatPrice(value);
                    },
                },
                grid: {
                    color: 'rgba(75, 85, 99, 0.3)',
                },
            },
        },
    };

    if (loading) {
        return (
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6">
                <div className="animate-pulse space-y-4">
                    <div className="flex gap-2">
                        {TIME_RANGES.map((range) => (
                            <div key={range} className="h-8 bg-gray-200 dark:bg-zinc-700 rounded w-12"></div>
                        ))}
                    </div>
                    <div className="h-96 bg-gray-200 dark:bg-zinc-700 rounded"></div>
                </div>
            </div>
        );
    }

    if (coinsHistory.length === 0) {
        return (
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6">
                <p className="text-gray-500 dark:text-gray-400 text-center py-20">
                    Select coins to view price history
                </p>
            </div>
        );
    }

    const chartData = getChartData();

    // Check if we have valid data points
    const hasValidData = chartData.datasets.some(dataset =>
        dataset.data && dataset.data.some(point => point !== null && point !== undefined)
    );

    return (
        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6">
            {/* Time Range Selector */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {TIME_RANGES.map((range) => (
                    <button
                        key={range}
                        onClick={() => onTimeRangeChange(range)}
                        className={`
                            px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap
                            ${timeRange === range
                                ? 'bg-blue-500 text-white shadow-md'
                                : 'bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-600'
                            }
                        `}
                    >
                        {range.toUpperCase()}
                    </button>
                ))}
            </div>

            {/* Chart */}
            <div className="h-96">
                {isMounted && hasValidData ? (
                    <Line data={chartData} options={chartOptions} />
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500 dark:text-gray-400 text-center">
                            {!isMounted ? 'Loading chart...' : 'No price history data available.'}
                            {!isMounted ? '' : ' Please try a different time range or check your connection.'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
