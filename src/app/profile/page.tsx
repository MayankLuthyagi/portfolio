"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Calendar, Loader2 } from "lucide-react";
import { useRouter } from 'next/navigation';
import SideMenu from "@/src/components/layout/SideMenu";
import ProvidersTab from "@/src/components/profile/tabs/ProvidersTab";
import CoinsTab from "@/src/components/profile/tabs/CoinsTab";
import BookingsTab from "@/src/components/profile/tabs/BookingsTab";
import BlogsTab from "@/src/components/profile/tabs/BlogsTab";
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

interface Blog {
    _id: string;
    title: string;
    slug: string;
    content: string;
    seo: {
        title: string;
        description: string;
        keywords: string[];
        canonicalUrl: string;
        ogImage: string;
    };
    active: boolean;
    publishedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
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
    const [activeTab, setActiveTab] = useState<'providers' | 'coins' | 'bookings' | 'blogs'>('providers');

    const [bookings, setBookings] = useState<any[]>([]);

    const [blogs, setBlogs] = useState<Blog[]>([]);

    useEffect(() => {
        fetchData();
    }, []);

    const handleModalUpdate = () => {
        fetchData();
    };

    const fetchData = async () => {
        try {
            const [providersRes, configsRes, modalsRes, coinsRes, bookingsRes, blogsRes] = await Promise.all([
                fetch("/api/providers"),
                fetch("/api/provider-configs"),
                fetch("/api/modals"),
                fetch("/api/coins"),
                fetch("/api/bookings"),
                fetch("/api/blogs"),
            ]);

            if (!providersRes.ok || !configsRes.ok || !modalsRes.ok || !coinsRes.ok) {
                throw new Error('One or more API requests failed');
            }

            const providersData = await providersRes.json();
            const configsData = await configsRes.json();
            const modalsData = await modalsRes.json();
            const coinsData = await coinsRes.json();
            const bookingsData = bookingsRes.ok ? await bookingsRes.json() : { bookings: [] };
            const blogsData = blogsRes.ok ? await blogsRes.json() : { blogs: [] };

            setProviders(providersData.providers || []);
            setProviderConfigs(configsData.configs || []);
            setModals(modalsData.modals || []);
            setCoins(coinsData.coins || []);
            setBookings(bookingsData.bookings || []);
            setBlogs(blogsData.blogs || []);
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
                binanceId: binanceId.toUpperCase().trim(),
                coindcxSymbol: coindcxSymbol.toUpperCase().trim()
            };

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
                binanceId: binanceId.toUpperCase().trim(),
                coindcxSymbol: coindcxSymbol.toUpperCase().trim()
            };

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

    const handleDeleteBooking = async (bookingId: string) => {
        if (!confirm('Are you sure you want to delete this booking? This will also cancel the Google Calendar event if one exists.')) return;

        try {
            const res = await fetch(`/api/bookings?id=${bookingId}`, {
                method: 'DELETE',
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.error || 'Failed to delete booking');
                return;
            }

            await fetchData();
            alert('Booking deleted successfully');
        } catch (err: any) {
            console.error('Error deleting booking:', err);
            alert(err.message || 'An error occurred while deleting the booking');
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
                {/* Top Right */}
                <div className="absolute top-2 right-2 z-30">
                    <SideMenu
                        onModalUpdate={handleModalUpdate}
                    />
                </div>
                {/* Tab Navigation */}
                <div className="mb-6 border-b border-gray-200 dark:border-zinc-700">
                    <div className="flex gap-4 justify-between items-center">
                        <div className="flex gap-4 flex-nowrap overflow-x-auto px-2">
                            <button
                                onClick={() => setActiveTab('providers')}
                                className={`px-4 py-3 font-medium transition-colors border-b-2 flex-shrink-0 ${activeTab === 'providers'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                    }`}
                            >
                                AI Providers
                            </button>
                            <button
                                onClick={() => setActiveTab('coins')}
                                className={`px-4 py-3 font-medium transition-colors border-b-2 flex-shrink-0 flex items-center gap-2 ${activeTab === 'coins'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                    }`}
                            >
                                <TrendingUp className="w-4 h-4" />
                                Cryptocurrency Tracker
                            </button>
                            <button
                                onClick={() => setActiveTab('bookings')}
                                className={`px-4 py-3 font-medium transition-colors border-b-2 flex-shrink-0 flex items-center gap-2 ${activeTab === 'bookings'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                    }`}
                            >
                                <Calendar className="w-4 h-4" />
                                Booked Meetings
                            </button>
                            <button
                                onClick={() => setActiveTab('blogs')}
                                className={`px-4 py-3 font-medium transition-colors border-b-2 flex-shrink-0 flex items-center gap-2 ${activeTab === 'blogs'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                    }`}
                            >
                                Blog Management
                            </button>
                        </div>
                    </div>
                </div>

                {/* AI Providers Tab */}
                {activeTab === 'providers' && (
                    <ProvidersTab
                        providers={providers}
                        providerConfigs={providerConfigs}
                        modals={modals}
                        selectedProvider={selectedProvider}
                        setSelectedProvider={setSelectedProvider}
                        apiKey={apiKey}
                        setApiKey={setApiKey}
                        initialCredit={initialCredit}
                        setInitialCredit={setInitialCredit}
                        saving={saving}
                        editingProvider={editingProvider}
                        setEditingProvider={setEditingProvider}
                        editingModels={editingModels}
                        setEditingModels={setEditingModels}
                        editingApiKey={editingApiKey}
                        setEditingApiKey={setEditingApiKey}
                        editingCredit={editingCredit}
                        setEditingCredit={setEditingCredit}
                        handleSaveProvider={handleSaveProvider}
                        handleDeleteProvider={handleDeleteProvider}
                        handleSyncModels={handleSyncModels}
                        handleEditProvider={handleEditProvider}
                        handleUpdatePrice={handleUpdatePrice}
                        handleSavePrices={handleSavePrices}
                        handleEditCredit={handleEditCredit}
                        handleSaveCredit={handleSaveCredit}
                    />
                )}

                {/* Cryptocurrency Tracker Tab */}
                {activeTab === 'coins' && (
                    <CoinsTab
                        coins={coins}
                        coinForm={coinForm}
                        setCoinForm={setCoinForm}
                        editingCoin={editingCoin}
                        adding={adding}
                        coinError={coinError}
                        handleAddCoin={handleAddCoin}
                        handleUpdateCoin={handleUpdateCoin}
                        handleEditCoin={handleEditCoin}
                        handleDeleteCoin={handleDeleteCoin}
                        handleCancelEdit={handleCancelEdit}
                    />
                )}

                {/* Booked Meetings Tab */}
                {activeTab === 'bookings' && (
                    <BookingsTab
                        bookings={bookings}
                        handleDeleteBooking={handleDeleteBooking}
                    />
                )}

                {/* Blog Management Tab */}
                {activeTab === 'blogs' && (
                    <BlogsTab
                        blogs={blogs}
                        onRefresh={fetchData}
                    />
                )}
            </div>
        </div>
    );
}
