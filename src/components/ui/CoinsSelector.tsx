"use client";

import { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';

interface Coin {
    _id: string;
    name: string;
    binanceId: string;
    coindcxSymbol: string;
}

interface CoinsSelectorProps {
    selectedCoins: string[];
    onSelectionChange: (coinIds: string[]) => void;
}

export default function CoinsSelector({ selectedCoins, onSelectionChange }: CoinsSelectorProps) {
    const [coins, setCoins] = useState<Coin[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        fetchCoins();
    }, []);

    const fetchCoins = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/coins');

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                setCoins(data.coins);
                setError(null);
            } else {
                setError(data.error || 'Failed to load coins');
            }
        } catch (err) {
            setError('Failed to load coins');
            console.error('Error fetching coins:', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleCoin = (coinId: string) => {
        if (selectedCoins.includes(coinId)) {
            onSelectionChange(selectedCoins.filter(id => id !== coinId));
        } else {
            onSelectionChange([...selectedCoins, coinId]);
        }
    };

    const selectAll = () => {
        onSelectionChange(coins.map(coin => coin._id));
    };

    const clearAll = () => {
        onSelectionChange([]);
    };

    if (loading) {
        return (
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6">
                <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-gray-200 dark:bg-zinc-700 rounded w-1/4"></div>
                    <div className="h-10 bg-gray-200 dark:bg-zinc-700 rounded"></div>
                    <div className="h-10 bg-gray-200 dark:bg-zinc-700 rounded"></div>
                    <div className="h-10 bg-gray-200 dark:bg-zinc-700 rounded"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6">
                <p className="text-red-500">{error}</p>
                <button
                    onClick={fetchCoins}
                    className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (coins.length === 0) {
        return (
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6">
                <p className="text-gray-500 dark:text-gray-400 text-center">
                    No coins available. Add coins in the profile page first.
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    Select Coins
                </h2>
                <div className="flex gap-2">
                    <button
                        onClick={selectAll}
                        className="text-sm px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                    >
                        Select All
                    </button>
                    <button
                        onClick={clearAll}
                        className="text-sm px-3 py-1 bg-gray-100 dark:bg-zinc-700 text-gray-600 dark:text-gray-400 rounded hover:bg-gray-200 dark:hover:bg-zinc-600 transition-colors"
                    >
                        Clear All
                    </button>
                </div>
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {coins.map((coin) => {
                    const isSelected = selectedCoins.includes(coin._id);
                    return (
                        <div
                            key={coin._id}
                            onClick={() => toggleCoin(coin._id)}
                            className={`
                                p-4 rounded-lg border-2 cursor-pointer transition-all
                                ${isSelected
                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                    : 'border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600'
                                }
                            `}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                                            {coin.name}
                                        </h3>
                                        <span className="text-sm px-2 py-0.5 bg-gray-100 dark:bg-zinc-700 text-gray-600 dark:text-gray-400 rounded">
                                            {coin.coindcxSymbol}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                        Binance ID: {coin.binanceId}
                                    </div>
                                </div>
                                <div className={`
                                    w-6 h-6 rounded-full border-2 flex items-center justify-center
                                    ${isSelected
                                        ? 'border-blue-500 bg-blue-500'
                                        : 'border-gray-300 dark:border-zinc-600'
                                    }
                                `}>
                                    {isSelected && <Check className="w-4 h-4 text-white" />}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-zinc-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedCoins.length} of {coins.length} coin{coins.length !== 1 ? 's' : ''} selected
                </p>
            </div>
        </div>
    );
}
