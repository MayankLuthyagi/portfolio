"use client";

import { TrendingUp, TrendingDown, Minus, Wallet } from 'lucide-react';

interface PriceData {
    symbol: string;
    name: string;
    currentPrice: number;
    high24h: number;
    low24h: number;
    change24h: number;
    changePercentage24h: number;
    investedAmount?: number;
    investedQuantity?: number;
    investedPrice?: number;
}

interface PriceCardProps {
    priceData: PriceData;
}

export default function PriceCard({ priceData }: PriceCardProps) {
    const isPositive = priceData.changePercentage24h > 0;
    const isNegative = priceData.changePercentage24h < 0;

    // Portfolio calculations
    const hasInvestment = priceData.investedAmount && priceData.investedQuantity;
    const currentValue = hasInvestment ? priceData.currentPrice * (priceData.investedQuantity || 0) : 0;
    const profitLoss = hasInvestment ? currentValue - (priceData.investedAmount || 0) : 0;
    const profitLossPercentage = hasInvestment && priceData.investedAmount ? (profitLoss / priceData.investedAmount) * 100 : 0;
    const isProfitable = profitLoss > 0;
    const isLoss = profitLoss < 0;

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(price);
    };

    const formatChange = (change: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
            signDisplay: 'always',
        }).format(change);
    };

    return (
        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-zinc-700 hover:shadow-lg transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                        {priceData.name}
                    </h3>
                </div>
                <div className={`
                    px-3 py-1 rounded-full flex items-center gap-1
                    ${isProfitable ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : ''}
                    ${isLoss ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : ''}
                    ${!isProfitable && !isLoss ? 'bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-gray-400' : ''}
                `}>
                    {isProfitable && <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />}
                    {isLoss && <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />}
                    {!isProfitable && !isLoss && <Minus className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
                    <span className="font-semibold text-sm">
                        {profitLossPercentage > 0 ? '+' : ''}{profitLossPercentage.toFixed(2)}%
                    </span>
                </div>
            </div>

            {/* Current Price */}
            <div className="mb-4">
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    {formatPrice(priceData.currentPrice)}
                </p>
                <p className={`
                    text-sm font-medium mt-1
                    ${isPositive ? 'text-green-600 dark:text-green-400' : ''}
                    ${isNegative ? 'text-red-600 dark:text-red-400' : ''}
                    ${!isPositive && !isNegative ? 'text-gray-600 dark:text-gray-400' : ''}
                `}>
                    {formatChange(priceData.change24h)} (24h)
                </p>
            </div>

            {/* 24h Stats */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-zinc-700">
                <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">24h High</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {formatPrice(priceData.high24h)}
                    </p>
                </div>
                <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">24h Low</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {formatPrice(priceData.low24h)}
                    </p>
                </div>
            </div>

            {/* Portfolio Section */}
            {hasInvestment && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-zinc-700">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Quantity</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {priceData.investedQuantity}
                            </span>
                        </div>

                        <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Invested</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {formatPrice(priceData.investedAmount || 0)}
                            </span>
                        </div>

                        {priceData.investedPrice && (
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500 dark:text-gray-400">Avg. Price</span>
                                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {formatPrice(priceData.investedPrice)}
                                </span>
                            </div>
                        )}

                        <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-zinc-700">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Current Value</span>
                            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                {formatPrice(currentValue)}
                            </span>
                        </div>

                        <div className={`
                            flex justify-between items-center p-2 rounded-lg
                            ${isProfitable ? 'bg-green-50 dark:bg-green-900/20' : ''}
                            ${isLoss ? 'bg-red-50 dark:bg-red-900/20' : ''}
                            ${!isProfitable && !isLoss ? 'bg-gray-50 dark:bg-zinc-700/50' : ''}
                        `}>
                            <div className="flex items-center gap-1">
                                {isProfitable && <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />}
                                {isLoss && <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />}
                                {!isProfitable && !isLoss && <Minus className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
                                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                    Profit/Loss
                                </span>
                            </div>
                            <div className="text-right">
                                <p className={`
                                    text-sm font-bold
                                    ${isProfitable ? 'text-green-600 dark:text-green-400' : ''}
                                    ${isLoss ? 'text-red-600 dark:text-red-400' : ''}
                                    ${!isProfitable && !isLoss ? 'text-gray-600 dark:text-gray-400' : ''}
                                `}>
                                    {formatChange(profitLoss)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
