"use client";
import React from 'react';
import { Loader2, Save, Edit, RefreshCw, Trash2, Key, X } from 'lucide-react';

interface ProviderTemplate {
    name: string;
    availableModels: { id: string; name: string; inputPricePerMillion: number; outputPricePerMillion: number }[];
    defaultEndpoint: string;
    defaultRequestType: string;
    defaultResponsePath: string;
    headerTemplate: Record<string, string>;
}

interface ProviderConfig {
    provider: string;
    credit: number;
    totalTokensUsed: number;
}

interface Modal {
    _id: string;
    provider: string;
    modelId: string;
    status: string;
    inputPricePerMillion: number;
    outputPricePerMillion: number;
    name: string;
    inputTokensUsed: number;
    outputTokensUsed: number;
    totalCost: number;
}

interface ProvidersTabProps {
    providers: ProviderTemplate[];
    providerConfigs: ProviderConfig[];
    modals: Modal[];
    selectedProvider: string;
    setSelectedProvider: (provider: string) => void;
    apiKey: string;
    setApiKey: (key: string) => void;
    initialCredit: number;
    setInitialCredit: (credit: number) => void;
    saving: boolean;
    editingProvider: string | null;
    setEditingProvider: (provider: string | null) => void;
    editingModels: Modal[];
    setEditingModels: React.Dispatch<React.SetStateAction<Modal[]>>;
    editingApiKey: string;
    setEditingApiKey: (key: string) => void;
    editingCredit: { provider: string; credit: number } | null;
    setEditingCredit: (credit: { provider: string; credit: number } | null) => void;
    handleSaveProvider: () => void;
    handleDeleteProvider: (provider: string) => void;
    handleSyncModels: (provider: string) => void;
    handleEditProvider: (provider: string) => void;
    handleUpdatePrice: (modelId: string, inputPrice: number, outputPrice: number) => void;
    handleSavePrices: () => void;
    handleEditCredit: (provider: string, currentCredit: number) => void;
    handleSaveCredit: () => void;
}

export default function ProvidersTab({
    providers,
    providerConfigs,
    modals,
    selectedProvider,
    setSelectedProvider,
    apiKey,
    setApiKey,
    initialCredit,
    setInitialCredit,
    saving,
    editingProvider,
    setEditingProvider,
    editingModels,
    setEditingModels,
    editingApiKey,
    setEditingApiKey,
    editingCredit,
    setEditingCredit,
    handleSaveProvider,
    handleDeleteProvider,
    handleSyncModels,
    handleEditProvider,
    handleUpdatePrice,
    handleSavePrices,
    handleEditCredit,
    handleSaveCredit
}: ProvidersTabProps) {
    return (
        <>
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6 mb-8">
                <div className="space-y-4">
                    <div>
                        <select
                            value={selectedProvider}
                            onChange={(e) => setSelectedProvider(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                        >
                            <option value="">Choose a provider...</option>
                            {providers
                                .filter((p) => !providerConfigs.find((c) => c.provider === p.name))
                                .map((provider) => (
                                    <option key={provider.name} value={provider.name}>
                                        {provider.name}
                                    </option>
                                ))}
                        </select>
                    </div>

                    {selectedProvider && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                API Key
                            </label>
                            <input
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="Enter your API key"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                            />
                        </div>
                    )}

                    {selectedProvider && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Initial Credit ($)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={initialCredit}
                                onChange={(e) => setInitialCredit(parseFloat(e.target.value) || 0)}
                                placeholder="Enter initial credit amount (optional)"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                            />
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Set the credit budget for this provider (can be updated later)
                            </p>
                        </div>
                    )}

                    <button
                        onClick={handleSaveProvider}
                        disabled={!selectedProvider || !apiKey || saving}
                        className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {saving ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4" />
                                Save Provider
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                {providerConfigs.length === 0 ? (
                    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-8 text-center">
                        <p className="text-gray-500 dark:text-gray-400">
                            No providers configured yet. Add one above to get started!
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {providerConfigs.map((config) => {
                            const providerModals = modals.filter((m) => m.provider === config.provider);
                            const totalCost = providerModals.reduce((sum, m) => sum + (m.totalCost || 0), 0);
                            const creditLeft = (config.credit || 0) - totalCost;

                            return (
                                <div
                                    key={config.provider}
                                    className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                            {config.provider}
                                        </h3>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEditProvider(config.provider)}
                                                className="text-green-500 hover:text-green-600"
                                                title="Edit model prices"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleSyncModels(config.provider)}
                                                className="text-blue-500 hover:text-blue-600"
                                                title="Sync models to latest version"
                                            >
                                                <RefreshCw className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteProvider(config.provider)}
                                                className="text-red-500 hover:text-red-600"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="bg-gray-50 dark:bg-zinc-700 rounded-lg p-3 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Total Credit:</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                                        ${config.credit?.toFixed(2) || "0.00"}
                                                    </span>
                                                    <button
                                                        onClick={() => handleEditCredit(config.provider, config.credit || 0)}
                                                        className="text-blue-500 hover:text-blue-600"
                                                        title="Edit credit"
                                                    >
                                                        <Edit className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Credit Left:</span>
                                                <span className={`font-semibold ${creditLeft < 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                                                    ${creditLeft.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                                            Models: {providerModals.length}
                                        </p>
                                        <div className="mt-2 space-y-1">
                                            {providerModals.map((modal) => (
                                                <div
                                                    key={modal._id}
                                                    className="text-xs bg-gray-50 dark:bg-zinc-700 rounded px-2 py-1 flex items-center justify-between"
                                                >
                                                    <span className="text-gray-700 dark:text-gray-300 truncate">
                                                        {modal.name}
                                                    </span>
                                                    <span className="text-gray-500 dark:text-gray-400 text-[10px] ml-2">
                                                        ${modal.totalCost?.toFixed(4) || "0.0000"}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Edit Price Modal */}
            {editingProvider && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white dark:bg-zinc-800 p-6 border-b border-gray-200 dark:border-zinc-700 flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                                Edit Provider Settings - {editingProvider}
                            </h2>
                            <button
                                onClick={() => {
                                    setEditingProvider(null);
                                    setEditingModels([]);
                                    setEditingApiKey("");
                                }}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* API Key Section */}
                            <div className="pb-6 border-b border-gray-200 dark:border-zinc-700">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                                    <Key className="w-5 h-5" />
                                    API Key
                                </h3>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Update API Key (optional)
                                    </label>
                                    <input
                                        type="password"
                                        value={editingApiKey}
                                        onChange={(e) => setEditingApiKey(e.target.value)}
                                        placeholder="Leave empty to keep current key"
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                    />
                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                        Enter a new API key only if you want to update it. Leave blank to keep the existing key.
                                    </p>
                                </div>
                            </div>

                            {/* Model Prices Section */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                    Model Pricing
                                </h3>
                                <div className="space-y-4">
                                    {editingModels.map((modal) => (
                                        <div
                                            key={modal._id}
                                            className="flex items-center justify-between p-4 bg-gray-50 dark:bg-zinc-700 rounded-lg"
                                        >
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900 dark:text-gray-100">
                                                    {modal.name}
                                                </p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {modal.modelId}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div>
                                                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                                                        Input ($/1M)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={modal.inputPricePerMillion}
                                                        onChange={(e) =>
                                                            handleUpdatePrice(
                                                                modal._id,
                                                                parseFloat(e.target.value) || 0,
                                                                modal.outputPricePerMillion
                                                            )
                                                        }
                                                        className="w-24 px-2 py-1 border border-gray-300 dark:border-zinc-600 rounded bg-white dark:bg-zinc-800 text-sm"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                                                        Output ($/1M)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={modal.outputPricePerMillion}
                                                        onChange={(e) =>
                                                            handleUpdatePrice(
                                                                modal._id,
                                                                modal.inputPricePerMillion,
                                                                parseFloat(e.target.value) || 0
                                                            )
                                                        }
                                                        className="w-24 px-2 py-1 border border-gray-300 dark:border-zinc-600 rounded bg-white dark:bg-zinc-800 text-sm"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="sticky bottom-0 bg-white dark:bg-zinc-800 p-6 border-t border-gray-200 dark:border-zinc-700 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setEditingProvider(null);
                                    setEditingModels([]);
                                    setEditingApiKey("");
                                }}
                                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSavePrices}
                                disabled={saving}
                                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {saving ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4" />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Credit Modal */}
            {editingCredit && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl max-w-md w-full">
                        <div className="p-6 border-b border-gray-200 dark:border-zinc-700 flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                                Edit Credit - {editingCredit.provider}
                            </h2>
                            <button
                                onClick={() => setEditingCredit(null)}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Credit Amount ($)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={editingCredit.credit}
                                onChange={(e) =>
                                    setEditingCredit({
                                        ...editingCredit,
                                        credit: parseFloat(e.target.value) || 0
                                    })
                                }
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                placeholder="Enter credit amount"
                            />
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                This is the total credit budget allocated for this provider
                            </p>
                        </div>

                        <div className="p-6 border-t border-gray-200 dark:border-zinc-700 flex justify-end gap-3">
                            <button
                                onClick={() => setEditingCredit(null)}
                                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveCredit}
                                disabled={saving}
                                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {saving ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4" />
                                        Save Credit
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
