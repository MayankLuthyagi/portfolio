"use client";
import React from 'react';
import { Loader2, Save, Plus, Edit, Trash2 } from 'lucide-react';

interface Coin {
    _id: string;
    name: string;
    binanceId: string;
    coindcxSymbol: string;
    investedAmount?: number;
    investedQuantity?: number;
    investedPrice?: number;
    createdAt: string;
    history: Array<{ price: number; timestamp: string }>;
}

interface CoinsTabProps {
    coins: Coin[];
    coinForm: {
        name: string;
        binanceId: string;
        coindcxSymbol: string;
        investedAmount: string;
        investedQuantity: string;
        investedPrice: string;
    };
    setCoinForm: React.Dispatch<React.SetStateAction<{
        name: string;
        binanceId: string;
        coindcxSymbol: string;
        investedAmount: string;
        investedQuantity: string;
        investedPrice: string;
    }>>;
    editingCoin: Coin | null;
    adding: boolean;
    coinError: string;
    handleAddCoin: (e: React.FormEvent) => void;
    handleEditCoin: (coin: Coin) => void;
    handleUpdateCoin: (e: React.FormEvent) => void;
    handleDeleteCoin: (coinId: string) => void;
    handleCancelEdit: () => void;
}

export default function CoinsTab({
    coins,
    coinForm,
    setCoinForm,
    editingCoin,
    adding,
    coinError,
    handleAddCoin,
    handleEditCoin,
    handleUpdateCoin,
    handleDeleteCoin,
    handleCancelEdit
}: CoinsTabProps) {
    return (
        <>
            {/* Add/Edit Coin Form */}
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    {editingCoin ? 'Edit Coin' : 'Add New Coin'}
                </h2>
                <form onSubmit={editingCoin ? handleUpdateCoin : handleAddCoin} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Coin Name *
                            </label>
                            <input
                                type="text"
                                value={coinForm.name}
                                onChange={(e) => setCoinForm({ ...coinForm, name: e.target.value })}
                                placeholder="e.g., Bitcoin"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                disabled={adding}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Binance ID *
                            </label>
                            <input
                                type="text"
                                value={coinForm.binanceId}
                                onChange={(e) => setCoinForm({ ...coinForm, binanceId: e.target.value.toUpperCase() })}
                                placeholder="e.g., BTCUSDT"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                disabled={adding}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                CoinDCX ID *
                            </label>
                            <input
                                type="text"
                                value={coinForm.coindcxSymbol}
                                onChange={(e) => setCoinForm({ ...coinForm, coindcxSymbol: e.target.value.toUpperCase() })}
                                placeholder="e.g., BTCINR"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                disabled={adding}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Invested Amount (INR)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={coinForm.investedAmount}
                                onChange={(e) => setCoinForm({ ...coinForm, investedAmount: e.target.value })}
                                placeholder="e.g., 10000"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                disabled={adding}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Invested Quantity
                            </label>
                            <input
                                type="number"
                                step="0.00000001"
                                min="0"
                                value={coinForm.investedQuantity}
                                onChange={(e) => setCoinForm({ ...coinForm, investedQuantity: e.target.value })}
                                placeholder="e.g., 0.5"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                disabled={adding}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Purchase Price (INR)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={coinForm.investedPrice}
                                onChange={(e) => setCoinForm({ ...coinForm, investedPrice: e.target.value })}
                                placeholder="e.g., 20000"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                disabled={adding}
                            />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={adding}
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium flex items-center gap-2"
                        >
                            {adding ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    {editingCoin ? 'Updating...' : 'Adding...'}
                                </>
                            ) : (
                                <>
                                    {editingCoin ? (
                                        <>
                                            <Save className="w-4 h-4" />
                                            Update Coin
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="w-4 h-4" />
                                            Add Coin
                                        </>
                                    )}
                                </>
                            )}
                        </button>
                        {editingCoin && (
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="px-6 py-2 border border-gray-300 dark:border-zinc-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors font-medium"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
                {coinError && (
                    <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                        {coinError}
                    </div>
                )}
            </div>

            {/* Coins List */}
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Tracked Coins ({coins.length})
                </h2>
                {coins.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-600 dark:text-gray-400 mb-2">No coins being tracked</p>
                        <p className="text-sm text-gray-500 dark:text-gray-500">Add a coin above to start automatic price tracking</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {coins.map((coin) => (
                            <div
                                key={coin._id}
                                className="border border-gray-200 dark:border-zinc-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-zinc-700/50 transition-colors"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                                {coin.name}
                                            </h3>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                {new Date(coin.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
                                            <div className="text-gray-600 dark:text-gray-400">
                                                <span className="font-medium">Binance:</span> {coin.binanceId}
                                            </div>
                                            <div className="text-gray-600 dark:text-gray-400">
                                                <span className="font-medium">CoinDCX:</span> {coin.coindcxSymbol}
                                            </div>
                                            <div className="text-gray-600 dark:text-gray-400">
                                                <span className="font-medium">History:</span> {coin.history?.length || 0} records
                                            </div>
                                            {coin.investedAmount && (
                                                <div className="text-gray-600 dark:text-gray-400">
                                                    <span className="font-medium">Invested:</span> ₹{coin.investedAmount.toLocaleString()}
                                                </div>
                                            )}
                                            {coin.investedQuantity && (
                                                <div className="text-gray-600 dark:text-gray-400">
                                                    <span className="font-medium">Quantity:</span> {coin.investedQuantity}
                                                </div>
                                            )}
                                            {coin.investedPrice && (
                                                <div className="text-gray-600 dark:text-gray-400">
                                                    <span className="font-medium">Purchase Price:</span> ₹{coin.investedPrice.toLocaleString()}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-2 ml-4">
                                        <button
                                            onClick={() => handleEditCoin(coin)}
                                            className="p-2 text-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                            title="Edit coin"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteCoin(coin._id as string)}
                                            className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                            title="Delete coin"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
