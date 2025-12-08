"use client";

import { useState, useEffect } from "react";
import { Key, Plus, Save, Trash2, Loader2, RefreshCw, Edit, X, TrendingUp, Calendar } from "lucide-react";
import { useRouter } from 'next/navigation';
import SideMenu from "../components/SideMenu"; // Adjust this path if needed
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
    // Note: API key is NOT included for security reasons - it's stored server-side only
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

export default function ProfilePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [providers, setProviders] = useState<ProviderTemplate[]>([]);
    const [providerConfigs, setProviderConfigs] = useState<ProviderConfig[]>([]);
    const [modals, setModals] = useState<Modal[]>([]);
    const [selectedProvider, setSelectedProvider] = useState<string>("");
    const [apiKey, setApiKey] = useState<string>("");
    const [saving, setSaving] = useState(false);
    const [editingProvider, setEditingProvider] = useState<string | null>(null);
    const [editingModels, setEditingModels] = useState<Modal[]>([]);
    const [editingApiKey, setEditingApiKey] = useState<string>("");
    const [editingCredit, setEditingCredit] = useState<{ provider: string; credit: number } | null>(null);
    const [initialCredit, setInitialCredit] = useState<number>(0);

    // Coin tracking states
    const [coins, setCoins] = useState<Coin[]>([]);
    const [coinForm, setCoinForm] = useState({
        name: '',
        binanceId: '',
        coindcxSymbol: '',
        investedAmount: '',
        investedQuantity: '',
        investedPrice: ''
    });
    const [editingCoin, setEditingCoin] = useState<Coin | null>(null);
    const [adding, setAdding] = useState(false);
    const [coinError, setCoinError] = useState('');
    const [activeTab, setActiveTab] = useState<'providers' | 'coins' | 'bookings'>('providers');

    // Booking states
    const [bookings, setBookings] = useState<any[]>([]);

    useEffect(() => {
        fetchData();
    }, []);

    const handleModalUpdate = () => {
        fetchData();
    };

    const fetchData = async () => {
        try {
            const [providersRes, configsRes, modalsRes, coinsRes, bookingsRes] = await Promise.all([
                fetch("/api/providers"),
                fetch("/api/provider-configs"),
                fetch("/api/modals"),
                fetch("/api/coins"),
                fetch("/api/bookings"),
            ]);

            // Check if all responses are OK
            if (!providersRes.ok || !configsRes.ok || !modalsRes.ok || !coinsRes.ok) {
                throw new Error('One or more API requests failed');
            }

            const providersData = await providersRes.json();
            const configsData = await configsRes.json();
            const modalsData = await modalsRes.json();
            const coinsData = await coinsRes.json();
            const bookingsData = bookingsRes.ok ? await bookingsRes.json() : { bookings: [] };

            setProviders(providersData.providers || []);
            setProviderConfigs(configsData.configs || []);
            setModals(modalsData.modals || []);
            setCoins(coinsData.coins || []);
            setBookings(bookingsData.bookings || []);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProvider = async () => {
        if (!selectedProvider || !apiKey) return;

        setSaving(true);
        try {
            const configRes = await fetch("/api/provider-configs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    provider: selectedProvider,
                    api_key: apiKey,
                    credit: initialCredit
                }),
            });

            if (!configRes.ok) throw new Error("Failed to save provider config");

            const providerTemplate = providers.find((p) => p.name === selectedProvider);
            if (providerTemplate) {
                for (const model of providerTemplate.availableModels) {
                    await fetch("/api/modals", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            name: model.name,
                            provider: selectedProvider,
                            modelId: model.id,
                            apiEndpoint: providerTemplate.defaultEndpoint,
                            requestType: providerTemplate.defaultRequestType,
                            headers: providerTemplate.headerTemplate,
                            responsePath: providerTemplate.defaultResponsePath,
                            inputPricePerMillion: model.inputPricePerMillion,
                            outputPricePerMillion: model.outputPricePerMillion,
                        }),
                    });
                }
            }

            await fetchData();
            setSelectedProvider("");
            setApiKey("");
            setInitialCredit(0);
            alert("Provider saved successfully!");
        } catch (error) {
            console.error("Error saving provider:", error);
            alert("Failed to save provider");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteProvider = async (provider: string) => {
        if (!confirm(`Delete ${provider} and all its models?`)) return;

        try {
            await fetch(`/api/provider-configs?provider=${provider}`, {
                method: "DELETE",
            });

            const providerModals = modals.filter((m) => m.provider === provider);
            for (const modal of providerModals) {
                await fetch(`/api/modals?id=${modal._id}`, { method: "DELETE" });
            }

            await fetchData();
        } catch (error) {
            console.error("Error deleting provider:", error);
            alert("Failed to delete provider");
        }
    };

    const handleSyncModels = async (provider: string) => {
        try {
            const res = await fetch("/api/modals/sync", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ provider }),
            });

            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            const data = await res.json();
            if (data.success) {
                await fetchData();
                alert(`Successfully synced ${data.count} models for ${provider}`);
            } else {
                alert(`Failed to sync models: ${data.error}`);
            }
        } catch (error) {
            console.error("Error syncing models:", error);
            alert("Failed to sync models");
        }
    };

    const handleEditProvider = (provider: string) => {
        const providerModals = modals.filter((m) => m.provider === provider);
        // Ensure all price fields have default values
        const modalsWithDefaults = providerModals.map(m => ({
            ...m,
            inputPricePerMillion: m.inputPricePerMillion ?? 0,
            outputPricePerMillion: m.outputPricePerMillion ?? 0,
            inputTokensUsed: m.inputTokensUsed ?? 0,
            outputTokensUsed: m.outputTokensUsed ?? 0,
            totalCost: m.totalCost ?? 0
        }));
        setEditingModels(modalsWithDefaults);
        setEditingProvider(provider);

        // Initialize API key input as empty (user can update it if needed)
        setEditingApiKey("");
    };

    const handleUpdatePrice = (modelId: string, inputPrice: number, outputPrice: number) => {
        setEditingModels((prev) =>
            prev.map((m) =>
                m._id === modelId ? { ...m, inputPricePerMillion: inputPrice, outputPricePerMillion: outputPrice } : m
            )
        );
    };

    const handleSavePrices = async () => {
        setSaving(true);
        try {
            // Update API key if changed
            if (editingApiKey && editingProvider) {
                await fetch("/api/provider-configs", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        provider: editingProvider,
                        api_key: editingApiKey,
                    }),
                });
            }

            // Update model prices
            for (const modal of editingModels) {
                await fetch("/api/modals", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        _id: modal._id,
                        inputPricePerMillion: modal.inputPricePerMillion,
                        outputPricePerMillion: modal.outputPricePerMillion,
                    }),
                });
            }

            await fetchData();
            setEditingProvider(null);
            setEditingModels([]);
            setEditingApiKey("");
            alert("Settings updated successfully!");
        } catch (error) {
            console.error("Error updating settings:", error);
            alert("Failed to update settings");
        } finally {
            setSaving(false);
        }
    };

    const handleEditCredit = (provider: string, currentCredit: number) => {
        setEditingCredit({ provider, credit: currentCredit });
    };

    const handleSaveCredit = async () => {
        if (!editingCredit) return;

        setSaving(true);
        try {
            await fetch("/api/provider-configs", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    provider: editingCredit.provider,
                    credit: editingCredit.credit,
                }),
            });

            await fetchData();
            setEditingCredit(null);
            alert("Credit updated successfully!");
        } catch (error) {
            console.error("Error updating credit:", error);
            alert("Failed to update credit");
        } finally {
            setSaving(false);
        }
    };

    // Coin tracking functions
    const handleAddCoin = async (e: React.FormEvent) => {
        e.preventDefault();
        const { name, binanceId, coindcxSymbol, investedAmount, investedQuantity, investedPrice } = coinForm;

        if (!name.trim() || !binanceId.trim() || !coindcxSymbol.trim()) {
            setCoinError('Name, Binance ID, and CoinDCX ID are required');
            return;
        }

        setCoinError('');
        setAdding(true);

        try {
            const payload: any = {
                name: name.trim(),
                // store Binance symbol under `binanceId`
                binanceId: binanceId.toUpperCase().trim(),
                coindcxSymbol: coindcxSymbol.toUpperCase().trim()
            };

            // Add optional investment fields if provided
            if (investedAmount) payload.investedAmount = parseFloat(investedAmount);
            if (investedQuantity) payload.investedQuantity = parseFloat(investedQuantity);
            if (investedPrice) payload.investedPrice = parseFloat(investedPrice);

            const response = await fetch('/api/coins', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: `HTTP error! status: ${response.status}` }));
                alert(`Error: ${errorData.error || 'Failed to add coin'}`);
                return;
            }

            const data = await response.json();

            if (data.success) {
                setCoinForm({ name: '', binanceId: '', coindcxSymbol: '', investedAmount: '', investedQuantity: '', investedPrice: '' });
                await fetchData();
                alert(`Coin ${data.coin.name} added successfully!`);
            } else {
                setCoinError(data.error || 'Failed to add coin');
            }
        } catch (err: any) {
            setCoinError(err.message || 'An error occurred');
        } finally {
            setAdding(false);
        }
    };

    const handleEditCoin = (coin: Coin) => {
        setEditingCoin(coin);
        setCoinForm({
            name: coin.name || '',
            binanceId: coin.binanceId || '',
            coindcxSymbol: coin.coindcxSymbol || '',
            investedAmount: coin.investedAmount?.toString() || '',
            investedQuantity: coin.investedQuantity?.toString() || '',
            investedPrice: coin.investedPrice?.toString() || ''
        });
    };

    const handleUpdateCoin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCoin) return;

        const { name, binanceId, coindcxSymbol, investedAmount, investedQuantity, investedPrice } = coinForm;

        if (!name.trim() || !binanceId.trim() || !coindcxSymbol.trim()) {
            setCoinError('Name, Binance ID, and CoinDCX ID are required');
            return;
        }

        setCoinError('');
        setAdding(true);

        try {
            const payload: any = {
                name: name.trim(),
                // store Binance symbol under `binanceId` (upper-case)
                binanceId: binanceId.toUpperCase().trim(),
                coindcxSymbol: coindcxSymbol.toUpperCase().trim()
            };

            // Add optional investment fields if provided
            if (investedAmount) payload.investedAmount = parseFloat(investedAmount);
            if (investedQuantity) payload.investedQuantity = parseFloat(investedQuantity);
            if (investedPrice) payload.investedPrice = parseFloat(investedPrice);

            const response = await fetch(`/api/coins/crud/${editingCoin._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (data.success) {
                setCoinForm({ name: '', binanceId: '', coindcxSymbol: '', investedAmount: '', investedQuantity: '', investedPrice: '' });
                setEditingCoin(null);
                await fetchData();
                alert('Coin updated successfully!');
            } else {
                setCoinError(data.error || 'Failed to update coin');
            }
        } catch (err: any) {
            setCoinError(err.message || 'An error occurred');
        } finally {
            setAdding(false);
        }
    };

    const handleDeleteCoin = async (coinId: string) => {
        if (!confirm('Are you sure you want to delete this coin?')) return;

        try {
            const response = await fetch(`/api/coins/crud/${coinId}`, {
                method: 'DELETE',
            });

            const data = await response.json();

            if (data.success) {
                await fetchData();
                alert('Coin deleted successfully!');
            } else {
                alert(data.error || 'Failed to delete coin');
            }
        } catch (err: any) {
            alert(err.message || 'An error occurred');
        }
    };

    const handleCancelEdit = () => {
        setEditingCoin(null);
        setCoinForm({ name: '', binanceId: '', coindcxSymbol: '', investedAmount: '', investedQuantity: '', investedPrice: '' });
        setCoinError('');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-zinc-900 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-zinc-900 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Floating Hamburger Menu - Top Right */}
                <div className="absolute top-2 right-2 z-30">
                    <SideMenu
                        onModalUpdate={handleModalUpdate}
                    />
                </div>
                {/* Tab Navigation */}
                <div className="mb-6 border-b border-gray-200 dark:border-zinc-700">
                    <div className="flex gap-4 justify-between items-center">
                        <div className="flex gap-4">
                            <button
                                onClick={() => setActiveTab('providers')}
                                className={`px-4 py-3 font-medium transition-colors border-b-2 ${activeTab === 'providers'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                    }`}
                            >
                                AI Providers
                            </button>
                            <button
                                onClick={() => setActiveTab('coins')}
                                className={`px-4 py-3 font-medium transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'coins'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                    }`}
                            >
                                <TrendingUp className="w-4 h-4" />
                                Cryptocurrency Tracker
                            </button>
                            <button
                                onClick={() => setActiveTab('bookings')}
                                className={`px-4 py-3 font-medium transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'bookings'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                    }`}
                            >
                                <Calendar className="w-4 h-4" />
                                Booked Meetings
                            </button>
                        </div>
                    </div>
                </div>

                {/* AI Providers Tab */}
                {activeTab === 'providers' && (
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

                                                    {/* Credit Information */}
                                                    <div className="bg-gray-50 dark:bg-zinc-700 rounded-lg p-3 space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                                Credit:
                                                            </span>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm font-bold text-green-600 dark:text-green-400">
                                                                    ${config.credit?.toFixed(2) || '0.00'}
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
                                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                                Tokens:
                                                            </span>
                                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                                {(config.totalTokensUsed || 0).toLocaleString()}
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
                                                                className="text-xs text-gray-500 dark:text-gray-500 flex items-center justify-between gap-2"
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <span
                                                                        className={`w-2 h-2 rounded-full ${modal.status === "active"
                                                                            ? "bg-green-500"
                                                                            : "bg-gray-400"
                                                                            }`}
                                                                    />
                                                                    {modal.modelId}
                                                                </div>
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
                    </>
                )}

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
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                                            Input $
                                                        </span>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={modal.inputPricePerMillion ?? 0}
                                                            onChange={(e) =>
                                                                handleUpdatePrice(modal._id, parseFloat(e.target.value) || 0, modal.outputPricePerMillion ?? 0)
                                                            }
                                                            className="w-24 px-3 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
                                                        />
                                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                                            /1M
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                                            Output $
                                                        </span>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={modal.outputPricePerMillion ?? 0}
                                                            onChange={(e) =>
                                                                handleUpdatePrice(modal._id, modal.inputPricePerMillion ?? 0, parseFloat(e.target.value) || 0)
                                                            }
                                                            className="w-24 px-3 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
                                                        />
                                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                                            /1M
                                                        </span>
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

                {/* Cryptocurrency Tracker Tab */}
                {activeTab === 'coins' && (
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
                                                        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                                                            {coin.name}
                                                        </h3>
                                                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs rounded font-medium">
                                                            {coin.coindcxSymbol}
                                                        </span>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
                                                        <div className="text-gray-600 dark:text-gray-400">
                                                            <span className="font-medium">Binance Symbol:</span> {coin.binanceId || 'N/A'}
                                                        </div>
                                                        <div className="text-gray-600 dark:text-gray-400">
                                                            <span className="font-medium">CoinDCX ID:</span> {coin.coindcxSymbol || 'N/A'}
                                                        </div>
                                                        <div className="text-gray-600 dark:text-gray-400">
                                                            <span className="font-medium">Added:</span> {new Date(coin.createdAt).toLocaleDateString()}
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
                )}

                {/* Booked Meetings Tab */}
                {activeTab === 'bookings' && (
                    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                            My Booked Meetings
                        </h2>
                        {bookings.length === 0 ? (
                            <div className="text-center py-12">
                                <Calendar className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                                <p className="text-gray-600 dark:text-gray-400 mb-2">No bookings yet</p>
                                <p className="text-sm text-gray-500 dark:text-gray-500">Your consultation bookings will appear here</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {bookings.map((booking) => {
                                    const inquiryTypeLabels: { [key: string]: string } = {
                                        'personal-portfolio': 'Personal Portfolio',
                                        'business-portfolio': 'Business Portfolio',
                                        'saas-product': 'SaaS Product',
                                        'e-commerce': 'E-Commerce',
                                        'landing-page': 'Landing Page',
                                        'cloud-management': 'Cloud Management',
                                        'digital-marketing': 'Digital Marketing',
                                        'other': 'Other',
                                    };

                                    const statusColors: { [key: string]: string } = {
                                        'pending': 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400',
                                        'confirmed': 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400',
                                        'completed': 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400',
                                        'cancelled': 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400',
                                    };

                                    return (
                                        <div
                                            key={booking._id}
                                            className="border border-gray-200 dark:border-zinc-700 rounded-lg p-6 hover:shadow-md transition-shadow"
                                        >
                                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-3">
                                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                                            {booking.name}
                                                        </h3>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[booking.status] || statusColors.pending}`}>
                                                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                                        </span>
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Email:</span>
                                                            <span className="ml-2 text-gray-900 dark:text-gray-100">{booking.email}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Contact:</span>
                                                            <span className="ml-2 text-gray-900 dark:text-gray-100">{booking.contactNumber}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Service:</span>
                                                            <span className="ml-2 text-gray-900 dark:text-gray-100">{inquiryTypeLabels[booking.inquiryType]}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Date:</span>
                                                            <span className="ml-2 text-gray-900 dark:text-gray-100">
                                                                {new Date(booking.meetingDate).toLocaleDateString('en-US', {
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                    year: 'numeric'
                                                                })}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Time:</span>
                                                            <span className="ml-2 text-gray-900 dark:text-gray-100">{booking.meetingTime}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Booked:</span>
                                                            <span className="ml-2 text-gray-900 dark:text-gray-100">
                                                                {new Date(booking.createdAt).toLocaleDateString('en-US', {
                                                                    month: 'short',
                                                                    day: 'numeric'
                                                                })}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {booking.message && (
                                                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-zinc-700">
                                                            <span className="text-gray-500 dark:text-gray-400 text-sm">Message:</span>
                                                            <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{booking.message}</p>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex flex-col gap-2">
                                                    <a
                                                        href={booking.meetLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center text-sm font-medium whitespace-nowrap"
                                                    >
                                                        Join Meeting
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
