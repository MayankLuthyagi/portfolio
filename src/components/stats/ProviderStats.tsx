"use client"

import { useEffect, useState, useCallback } from "react"
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler } from 'chart.js'
import { Pie, Bar } from 'react-chartjs-2'
import PriceCard from '@/src/components/ui/PriceCard'
import HistoryChart, { TimeRange } from '@/src/components/ui/HistoryChart'
import { TrendingUp, TrendingDown, Minus, Loader2, AlertCircle } from 'lucide-react'
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler)

interface ModelStats {
    name: string
    modelId: string
    status: string
    inputTokens: number
    outputTokens: number
    totalTokens: number
    cost: number
    inputPricePerMillion?: number
    outputPricePerMillion?: number
}

interface ProviderStat {
    provider: string
    inputTokens: number
    outputTokens: number
    totalCost: number
    credit: number
    models: ModelStats[]
}

interface StatsData {
    overall: {
        totalInputTokens: number
        totalOutputTokens: number
        totalTokens: number
        totalCost: number
        activeModels: number
        totalModels: number
    }
    byProvider: ProviderStat[]
}

interface PriceData {
    symbol: string
    name: string
    currentPrice: number
    high24h: number
    low24h: number
    change24h: number
    changePercentage24h: number
    investedAmount?: number
    investedQuantity?: number
    investedPrice?: number
}

interface CoinPriceResponse {
    coinId: string
    name: string
    symbol: string
    binanceId: string
    coindcxSymbol: string
    currentPrice: number
    high24h: number
    low24h: number
    change24h: number
    changePercentage24h: number
    investedAmount?: number
    investedQuantity?: number
    investedPrice?: number
    history: Array<{ timestamp: number; price: number }>
}

const CHART_COLORS = [
    'rgb(59, 130, 246)',
    'rgb(16, 185, 129)',
    'rgb(245, 158, 11)',
    'rgb(139, 92, 246)',
    'rgb(236, 72, 153)',
    'rgb(239, 68, 68)',
    'rgb(34, 197, 94)',
    'rgb(168, 85, 247)',
]

export default function ProviderStats() {
    const [stats, setStats] = useState<StatsData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [recalculating, setRecalculating] = useState(false)
    const [isMounted, setIsMounted] = useState(false)
    const [activeSection, setActiveSection] = useState<'ai-stats' | 'crypto'>('ai-stats')

    const [timeRange, setTimeRange] = useState<TimeRange>('1d')
    const [priceData, setPriceData] = useState<PriceData[]>([])
    const [historyData, setHistoryData] = useState<any[]>([])
    const [cryptoLoading, setCryptoLoading] = useState(false)
    const [cryptoError, setCryptoError] = useState<string | null>(null)
    const [allCoinsPortfolio, setAllCoinsPortfolio] = useState<PriceData[]>([])
    const [portfolioLoading, setPortfolioLoading] = useState(false)
    const [chartLoading, setChartLoading] = useState(false)
    const [previousTimeRange, setPreviousTimeRange] = useState<TimeRange | null>(null)

    useEffect(() => {
        setIsMounted(true)
        fetchStats()
    }, [])

    // Debug: log bar data and stats to help diagnose production-only rendering issues
    useEffect(() => {
        try {
            // eslint-disable-next-line no-console
            const bd = getModelPricingBarChartData()
            console.debug('ProviderStats debug - barData:', bd, 'stats:', stats)
        } catch (e) {
            // ignore
        }
    }, [stats])

    const fetchStats = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/stats')

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            const data = await response.json()

            if (data.success) {
                setStats(data.stats)
                setError(null)
            } else {
                setError(data.error || 'Failed to fetch stats')
            }
        } catch (err) {
            setError('Failed to load statistics')
            console.error('Error fetching stats:', err)
        } finally {
            setLoading(false)
        }
    }

    const recalculateCosts = async () => {
        try {
            setRecalculating(true)
            const response = await fetch('/api/modals/recalculate-costs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            })

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            const data = await response.json()

            if (data.success) {
                alert(`✅ Successfully recalculated ${data.updated.length} models!\n\nTotal cost adjustment: $${data.totalCostAdjustment.toFixed(4)}`)
                await fetchStats()
            } else {
                alert(`❌ Failed to recalculate: ${data.error}`)
            }
        } catch (err) {
            console.error('Error recalculating costs:', err)
            alert('❌ Failed to recalculate costs')
        } finally {
            setRecalculating(false)
        }
    }

    const calculateRemainingCredit = (provider: ProviderStat) => {
        return provider.credit
    }

    const calculateInitialCredit = (provider: ProviderStat) => {
        return provider.credit + provider.totalCost
    }

    const calculateTotalCredit = () => {
        if (!stats) return 0
        return stats.byProvider.reduce((sum, provider) => sum + provider.credit, 0)
    }

    const calculateTotalInitialCredit = () => {
        if (!stats) return 0
        return stats.byProvider.reduce((sum, provider) => sum + provider.credit + provider.totalCost, 0)
    }

    const calculateTotalTokens = (provider: ProviderStat) => {
        return provider.inputTokens + provider.outputTokens
    }

    const calculateRemainingTokens = (remainingCredit: number, avgPricePerMillion: number) => {
        if (avgPricePerMillion === 0) return 0
        return Math.floor((remainingCredit / avgPricePerMillion) * 1000000)
    }

    const calculateAvgPricePerMillion = (provider: ProviderStat) => {
        const totalTokens = provider.inputTokens + provider.outputTokens
        if (totalTokens === 0 || provider.totalCost === 0) return 0
        return (provider.totalCost / totalTokens) * 1000000
    }

    const fetchCurrentPrices = useCallback(async () => {
        setCryptoError(null)

        try {
            const coinsResponse = await fetch('/api/coins')

            if (!coinsResponse.ok) {
                throw new Error(`HTTP error! status: ${coinsResponse.status}`)
            }

            const coinsData = await coinsResponse.json()

            if (coinsData.success && coinsData.coins.length > 0) {
                const allCoinIds = coinsData.coins.map((coin: any) => coin.binanceId)

                if (allCoinIds.length > 0) {
                    const coinIdsQuery = allCoinIds.join(',')
                    const response = await fetch(`/api/coins/prices?coinIds=${coinIdsQuery}&range=${timeRange}`)

                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`)
                    }

                    const data = await response.json()

                    if (data.success) {
                        const prices: PriceData[] = data.data.map((coin: CoinPriceResponse) => ({
                            symbol: coin.symbol,
                            name: coin.name,
                            currentPrice: coin.currentPrice,
                            high24h: coin.high24h,
                            low24h: coin.low24h,
                            change24h: coin.change24h,
                            changePercentage24h: coin.changePercentage24h,
                            investedAmount: coin.investedAmount,
                            investedQuantity: coin.investedQuantity,
                            investedPrice: coin.investedPrice,
                        }))

                        setPriceData(prices)
                    } else {
                        setCryptoError(data.error || 'Failed to fetch price data')
                    }
                } else {
                    setPriceData([])
                }
            } else {
                setPriceData([])
            }
        } catch (err: any) {
            setCryptoError(err.message || 'An error occurred while fetching price data')
            console.error('Error fetching price data:', err)
        }
    }, [timeRange])

    const fetchChartHistory = useCallback(async () => {
        setChartLoading(true)

        try {
            const coinsResponse = await fetch('/api/coins')

            if (!coinsResponse.ok) {
                throw new Error(`HTTP error! status: ${coinsResponse.status}`)
            }

            const coinsData = await coinsResponse.json()

            if (coinsData.success && coinsData.coins.length > 0) {
                const allCoinIds = coinsData.coins.map((coin: any) => coin.binanceId)
                if (allCoinIds.length > 0) {
                    const coinIdsQuery = allCoinIds.join(',')
                    const response = await fetch(`/api/coins/prices?coinIds=${coinIdsQuery}&range=${timeRange}`)

                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`)
                    }

                    const data = await response.json()

                    if (data.success) {
                        const history = data.data.map((coin: CoinPriceResponse, index: number) => {
                            let normalized: Array<{ timestamp: number; price: number }> = []
                            if (Array.isArray(coin.history)) {
                                normalized = coin.history
                                    .map(h => ({
                                        timestamp: typeof h.timestamp === 'string' ? Number(h.timestamp) : h.timestamp,
                                        price: typeof h.price === 'string' ? Number(h.price) : h.price,
                                    }))
                                    .filter(h => Number.isFinite(h.timestamp) && Number.isFinite(h.price))

                                if (normalized.length > 0 && normalized[0].timestamp < 1e11) {
                                    normalized = normalized.map(h => ({ ...h, timestamp: h.timestamp * 1000 }))
                                }

                                normalized.sort((a, b) => a.timestamp - b.timestamp)
                            }

                            return {
                                coinId: coin.coinId,
                                name: coin.name,
                                symbol: coin.symbol,
                                data: normalized,
                                color: CHART_COLORS[index % CHART_COLORS.length],
                            }
                        })

                        console.log('Setting history data:', history)
                        console.log('History data for first coin length:', history[0]?.data?.length)
                        setHistoryData(history)
                        setPreviousTimeRange(timeRange)
                        setChartLoading(false)
                    } else {
                        setChartLoading(false)
                    }
                } else {
                    setHistoryData([])
                    setChartLoading(false)
                }
            } else {
                setHistoryData([])
                setChartLoading(false)
            }
        } catch (err: any) {
            console.error('Error fetching chart history:', err)
            setChartLoading(false)
        }
    }, [timeRange])

    const fetchAllCoinsPortfolio = useCallback(async () => {
        try {
            const coinsResponse = await fetch('/api/coins')

            if (!coinsResponse.ok) {
                throw new Error(`HTTP error! status: ${coinsResponse.status}`)
            }

            const coinsData = await coinsResponse.json()

            if (coinsData.success && coinsData.coins.length > 0) {
                const coinsWithInvestment = coinsData.coins.filter((coin: any) => coin.investedAmount && coin.investedQuantity)

                if (coinsWithInvestment.length > 0) {
                    const coinIds = coinsWithInvestment.map((coin: any) => coin.binanceId).join(',')
                    const pricesResponse = await fetch(`/api/coins/prices?coinIds=${coinIds}&range=1d`)

                    if (!pricesResponse.ok) {
                        throw new Error(`HTTP error! status: ${pricesResponse.status}`)
                    }

                    const pricesData = await pricesResponse.json()

                    if (pricesData.success) {
                        const portfolioData: PriceData[] = pricesData.data.map((coin: CoinPriceResponse) => ({
                            symbol: coin.symbol,
                            name: coin.name,
                            currentPrice: coin.currentPrice,
                            high24h: coin.high24h,
                            low24h: coin.low24h,
                            change24h: coin.change24h,
                            changePercentage24h: coin.changePercentage24h,
                            investedAmount: coin.investedAmount,
                            investedQuantity: coin.investedQuantity,
                            investedPrice: coin.investedPrice,
                        }))

                        setAllCoinsPortfolio(portfolioData)
                    }
                } else {
                    setAllCoinsPortfolio([])
                }
            } else {
                setAllCoinsPortfolio([])
            }
        } catch (err) {
            console.error('Error fetching portfolio data:', err)
            setAllCoinsPortfolio([])
        }
    }, [])

    useEffect(() => {
        fetchAllCoinsPortfolio()
        fetchCurrentPrices()
        fetchChartHistory()

        const priceRefreshInterval = setInterval(() => {
            fetchAllCoinsPortfolio()
            fetchCurrentPrices()
        }, 2000)

        return () => clearInterval(priceRefreshInterval)
    }, [fetchAllCoinsPortfolio, fetchCurrentPrices, fetchChartHistory])

    useEffect(() => {
        if (timeRange !== previousTimeRange) {
            fetchChartHistory()
        }
    }, [timeRange, previousTimeRange, fetchChartHistory])

    const handleTimeRangeChange = (range: TimeRange) => {
        setTimeRange(range)
    }

    const getPieChartData = () => {
        if (!stats) return null

        const colors = [
            'rgba(59, 130, 246, 0.8)',
            'rgba(16, 185, 129, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(139, 92, 246, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(239, 68, 68, 0.8)',
            'rgba(34, 197, 94, 0.8)',
            'rgba(168, 85, 247, 0.8)',
        ]

        const borderColors = [
            'rgba(59, 130, 246, 1)',
            'rgba(16, 185, 129, 1)',
            'rgba(245, 158, 11, 1)',
            'rgba(139, 92, 246, 1)',
            'rgba(236, 72, 153, 1)',
            'rgba(239, 68, 68, 1)',
            'rgba(34, 197, 94, 1)',
            'rgba(168, 85, 247, 1)',
        ]

        return {
            labels: stats.byProvider.map((p) => p.provider),
            datasets: [
                {
                    label: 'Total Cost',
                    data: stats.byProvider.map((p) => p.totalCost),
                    backgroundColor: colors.slice(0, stats.byProvider.length),
                    borderColor: borderColors.slice(0, stats.byProvider.length),
                    borderWidth: 2,
                },
            ],
        }
    }

    const getProviderPieChartData = (provider: ProviderStat) => {
        const modelColors = [
            'rgba(0,0,0,0.85)',
            'rgba(40, 39, 39, 0.85)',
            'rgba(120,120,120,0.85)',
            'rgba(180,180,180,0.85)',
            'rgba(220,220,220,0.85)',
            'rgba(40,40,40,0.85)',
            'rgba(90,90,90,0.85)',
            'rgba(150,150,150,0.85)',
            'rgba(200,200,200,0.85)',
            'rgba(230,230,230,0.85)',
        ]

        const borderColors = [
            'rgba(0,0,0,1)',
            'rgba(40, 39, 39, 0.85)',
            'rgba(120,120,120,1)',
            'rgba(180,180,180,1)',
            'rgba(220,220,220,1)',
            'rgba(40,40,40,1)',
            'rgba(90,90,90,1)',
            'rgba(150,150,150,1)',
            'rgba(200,200,200,1)',
            'rgba(230,230,230,1)',
        ]

        const totalCost = provider.models.reduce((sum, m) => sum + m.cost, 0)
        const totalTokens = provider.models.reduce((sum, m) => sum + m.totalTokens, 0)
        const useTokens = totalCost === 0

        let data
        if (totalCost === 0 && totalTokens === 0) {
            data = provider.models.map(() => 1)
        } else {
            data = provider.models.map((m) => (useTokens ? m.totalTokens : m.cost))
        }

        return {
            labels: provider.models.map((m) => m.name),
            datasets: [
                {
                    label: useTokens ? 'Models' : 'Model Cost',
                    data: data,
                    backgroundColor: modelColors.slice(0, provider.models.length),
                    borderColor: borderColors.slice(0, provider.models.length),
                    borderWidth: 2,
                },
            ],
        }
    }

    const pieChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    color: '#d1d5db',
                    font: {
                        size: 12,
                        weight: '500',
                    },
                    padding: 15,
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
                        const provider = stats?.byProvider[context.dataIndex]
                        if (!provider) return ''

                        const cost = formatCurrency(context.parsed)
                        const percentage = ((context.parsed / stats!.overall.totalCost) * 100).toFixed(1)
                        const tokens = formatNumber(provider.inputTokens + provider.outputTokens)
                        const remaining = formatCurrency(provider.credit)

                        return [
                            `Cost: ${cost} (${percentage}%)`,
                            `Tokens: ${tokens}`,
                            `Remaining: ${remaining}`,
                            `Models: ${provider.models.length}`,
                        ]
                    },
                },
            },
        },
    }

    const getProviderPieChartOptions = (provider: ProviderStat) => {
        const totalCost = provider.models.reduce((sum, m) => sum + m.cost, 0)
        const useTokens = totalCost === 0

        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false,
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    padding: 12,
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#4b5563',
                    borderWidth: 1,
                    callbacks: {
                        label: function (context: any) {
                            const model = provider.models[context.dataIndex]
                            if (!model) return ''

                            const cost = formatCurrency(model.cost)
                            const tokens = formatNumber(model.totalTokens)
                            const inputTokens = formatNumber(model.inputTokens)
                            const outputTokens = formatNumber(model.outputTokens)

                            if (useTokens) {
                                const totalTokens = provider.models.reduce((sum, m) => sum + m.totalTokens, 0)
                                const percentage = totalTokens > 0 ? ((model.totalTokens / totalTokens) * 100).toFixed(1) : '0.0'
                                return [
                                    `Total Tokens: ${tokens} (${percentage}%)`,
                                    `Input: ${inputTokens}`,
                                    `Output: ${outputTokens}`,
                                    `Status: ${model.status}`,
                                    model.inputPricePerMillion !== undefined
                                        ? `Pricing: $${model.inputPricePerMillion}/$${model.outputPricePerMillion} per 1M`
                                        : '',
                                ].filter(Boolean)
                            } else {
                                const percentage = ((model.cost / provider.totalCost) * 100).toFixed(1)
                                return [
                                    `Cost: ${cost} (${percentage}%)`,
                                    `Total Tokens: ${tokens}`,
                                    `Input: ${inputTokens}`,
                                    `Output: ${outputTokens}`,
                                    `Status: ${model.status}`,
                                    model.inputPricePerMillion !== undefined
                                        ? `Pricing: $${model.inputPricePerMillion}/$${model.outputPricePerMillion} per 1M`
                                        : '',
                                ].filter(Boolean)
                            }
                        },
                    },
                },
            },
        }
    }

    const formatNumber = (num: number) => {
        return new Intl.NumberFormat().format(Math.round(num))
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
        }).format(amount)
    }

    const getModelPricingBarChartData = () => {
        if (!stats) return null

        const allModels = stats.byProvider
            .flatMap((provider) =>
                provider.models.map((model) => ({
                    ...model,
                    providerName: provider.provider,
                    totalPrice: (model.inputPricePerMillion || 0) + (model.outputPricePerMillion || 0),
                }))
            )
            .sort((a, b) => a.totalPrice - b.totalPrice)

        return {
            labels: allModels.map((m) => `${m.name} (${m.providerName})`),
            datasets: [
                {
                    label: 'Input Price',
                    data: allModels.map((m) => m.inputPricePerMillion || 0),
                    backgroundColor: 'rgba(0, 0, 0, 1)',
                    borderColor: 'rgba(0, 0, 0, 1)',
                    borderWidth: 1,
                },
                {
                    label: 'Output Price',
                    data: allModels.map((m) => m.outputPricePerMillion || 0),
                    backgroundColor: 'rgba(180, 180, 180, 0.85)',
                    borderColor: 'rgba(180, 180, 180, 1)',
                    borderWidth: 1,
                },
            ],
        }
    }

    const barChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {
                ticks: {
                    color: '#d1d5db',
                    font: {
                        size: 10,
                    },
                    maxRotation: 45,
                    minRotation: 45,
                },
                grid: {
                    color: 'rgba(75, 85, 99, 0.3)',
                },
            },
            y: {
                ticks: {
                    color: '#d1d5db',
                    callback: function (value: any) {
                        return '$' + value.toFixed(2)
                    },
                },
                grid: {
                    color: 'rgba(75, 85, 99, 0.3)',
                },
                title: {
                    display: true,
                    text: 'Price per 1M Tokens ($)',
                    color: '#d1d5db',
                    font: {
                        size: 12,
                        weight: 'bold' as const,
                    },
                },
            },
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
                        const label = context.dataset.label || ''
                        const value = context.parsed.y
                        return `${label}: $${value.toFixed(3)}`
                    },
                    afterBody: function (context: any) {
                        const dataIndex = context[0].dataIndex
                        const allModels = stats?.byProvider
                            .flatMap((provider) =>
                                provider.models.map((model) => ({
                                    ...model,
                                    providerName: provider.provider,
                                    totalPrice: (model.inputPricePerMillion || 0) + (model.outputPricePerMillion || 0),
                                }))
                            )
                            .sort((a, b) => a.totalPrice - b.totalPrice)

                        if (allModels && allModels[dataIndex]) {
                            const model = allModels[dataIndex]
                            return ['', `Total: $${model.totalPrice.toFixed(3)}`, `Status: ${model.status}`]
                        }
                        return []
                    },
                },
            },
        },
    }

    if (loading) {
        return (
            <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto"></div>
                <p className="mt-4 text-gray-400">Loading statistics...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
                <p className="text-red-400">{error}</p>
                <button
                    onClick={fetchStats}
                    className="mt-2 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
                >
                    Retry
                </button>
            </div>
        )
    }

    if (!stats || stats.byProvider.length === 0) {
        return (
            <div className="bg-gray-900 rounded-lg p-6 text-center border border-gray-700">
                <p className="text-gray-400">No provider statistics available yet.</p>
                <p className="text-sm text-gray-500 mt-2">Configure providers and start chatting to see statistics.</p>
            </div>
        )
    }

    const pieData = getPieChartData()
    const barData = getModelPricingBarChartData()
    return (
        <div className="flex gap-6">
            <div className="w-64 flex-shrink-0">
                <div className="bg-[#38343a] rounded-xl border border-gray-700 p-4 sticky top-6">
                    <nav className="space-y-2">
                        <button
                            onClick={() => setActiveSection('ai-stats')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeSection === 'ai-stats'
                                ? 'bg-purple-500/20 border border-purple-500/50 text-purple-300'
                                : 'bg-[#131111] border border-gray-700 text-gray-400 hover:bg-[#1b191d] hover:text-gray-300'
                                }`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                />
                            </svg>
                            <span className="font-medium">AI Provider Stats</span>
                        </button>

                        <button
                            onClick={() => setActiveSection('crypto')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeSection === 'crypto'
                                ? 'bg-blue-500/20 border border-blue-500/50 text-blue-300'
                                : 'bg-[#131111] border border-gray-700 text-gray-400 hover:bg-[#1b191d] hover:text-gray-300'
                                }`}
                        >
                            <TrendingUp className="w-5 h-5" />
                            <span className="font-medium">Crypto Tracker</span>
                        </button>
                    </nav>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 space-y-6">
                {/* AI Provider Stats Section */}
                {activeSection === 'ai-stats' && (
                    <div className="space-y-6">
                        {/* Overall Statistics #131111 */}
                        <div className="bg-[#38343a] rounded-xl p-8 border border-gray-700 shadow-2xl">
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                                <div className="bg-[#131111] rounded-lg p-4 border border-gray-700">
                                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Total Tokens</p>
                                    <p className="sm:text-md lg:text-2xl font-bold text-white">
                                        {formatNumber(stats.overall.totalTokens)}
                                    </p>
                                </div>
                                <div className="bg-[#131111] rounded-lg p-4 border border-gray-700">
                                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Total Spent</p>
                                    <p className="sm:text-md lg:text-2xl font-bold text-gray-300">
                                        {formatCurrency(stats.overall.totalCost)}
                                    </p>
                                </div>
                                <div className="bg-[#131111] rounded-lg p-4 border border-gray-700">
                                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Initial Credit</p>
                                    <p className="sm:text-md lg:text-2xl font-bold text-white">
                                        {formatCurrency(calculateTotalInitialCredit())}
                                    </p>
                                </div>
                                <div className="bg-[#131111] rounded-lg p-4 border border-gray-700">
                                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Credit Left</p>
                                    <p className="sm:text-md lg:text-2xl font-bold text-gray-200">
                                        {formatCurrency(calculateTotalCredit())}
                                    </p>
                                </div>
                                <div className="bg-[#131111] rounded-lg p-4 border border-gray-700">
                                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Total Models</p>
                                    <p className="sm:text-md lg:text-2xl font-bold text-white">
                                        {stats.overall.totalModels}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Model Pricing Bar Chart */}
                        <div className="bg-[#38343a] rounded-xl p-8 border border-gray-700 shadow-2xl">
                            <div className="overflow-x-auto">
                                <div className="min-w-[800px] h-[500px]">
                                    {isMounted && barData && (
                                        <Bar data={barData} options={barChartOptions} />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Provider-wise Statistics with Pie Charts */}
                        <div >
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {stats.byProvider.map((provider) => {
                                    const remainingCredit = calculateRemainingCredit(provider);
                                    const initialCredit = calculateInitialCredit(provider);
                                    const totalTokens = calculateTotalTokens(provider);
                                    const avgPricePerMillion = calculateAvgPricePerMillion(provider);
                                    const remainingTokens = calculateRemainingTokens(remainingCredit, avgPricePerMillion);
                                    const creditPercentage = initialCredit > 0
                                        ? ((remainingCredit / initialCredit) * 100)
                                        : 0;
                                    const providerPieData = getProviderPieChartData(provider);

                                    return (
                                        <div
                                            key={provider.provider}
                                            className="bg-[#38343a] rounded-xl shadow-xl p-6 border border-gray-700 hover:border-gray-600 transition-all duration-300"
                                        >
                                            {/* Provider Header */}
                                            <div className="flex items-center justify-center mb-6">
                                                <h4 className="text-xl font-bold text-white tracking-tight">
                                                    {provider.provider}
                                                </h4>
                                            </div>
                                            {/* Pie Chart */}
                                            {isMounted && provider.models.length > 0 && (
                                                <div className="w-full h-64 mb-4 relative">
                                                    {/* Chart colors are explicitly NOT changed */}
                                                    <Pie data={providerPieData} options={getProviderPieChartOptions(provider)} />
                                                </div>
                                            )}


                                            {/* Credit Progress Bar */}
                                            <div className="mb-4 bg-[#131111] rounded-lg p-4 border border-gray-700/50">
                                                <div className="flex justify-between text-xs font-medium text-gray-300 mb-2">
                                                    <span className="uppercase tracking-wider">Credit Usage</span>
                                                    <span className="text-gray-400">
                                                        {creditPercentage.toFixed(1)}% remaining
                                                    </span>
                                                </div>
                                                <div className="w-full bg-gray-700/50 rounded-full h-2.5 overflow-hidden">
                                                    <div
                                                        className={`h-2.5 rounded-full transition-all duration-500 ${creditPercentage > 50
                                                            ? 'bg-gradient-to-r from-gray-300 to-gray-400'
                                                            : creditPercentage > 20
                                                                ? 'bg-gradient-to-r from-gray-400 to-gray-500'
                                                                : 'bg-gradient-to-r from-gray-500 to-gray-600'
                                                            }`}
                                                        style={{ width: `${Math.max(0, Math.min(100, creditPercentage))}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Refresh Button */}
                        <div className="flex justify-center items-center gap-4 mt-8">

                            <button
                                onClick={recalculateCosts}
                                disabled={recalculating}
                                className="h-10 px-4 sm:h-12 sm:px-8 bg-[#131111] text-white font-medium rounded-lg 
                            transition-all duration-300 shadow-lg border border-gray-600 
                            hover:shadow-xl hover:bg-[#1b191d] flex items-center gap-3
                            disabled:opacity-50 cursor-pointer justify-center"
                            >
                                {recalculating ? (
                                    <>
                                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                                        <span>Recalculating...</span>
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                                            />
                                        </svg>
                                        <span>Recalculate</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* Cryptocurrency Tracker Section */}
                {activeSection === 'crypto' && (
                    <div>

                        {/* Error Alert */}
                        {cryptoError && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-center gap-3">
                                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                                <div>
                                    <p className="text-red-800 dark:text-red-300 font-medium">Error</p>
                                    <p className="text-red-700 dark:text-red-400 text-sm">{cryptoError}</p>
                                </div>
                                <button
                                    onClick={() => {
                                        fetchCurrentPrices();
                                        fetchChartHistory();
                                    }}
                                    className="ml-auto px-4 py-2 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded hover:bg-red-200 dark:hover:bg-red-900/60 text-sm font-medium"
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {/* Overall Portfolio Summary */}
                        {(() => {
                            const portfolioCoins = allCoinsPortfolio.filter(coin => coin.investedAmount && coin.investedQuantity);

                            if (portfolioCoins.length > 0) {
                                const totalInvested = portfolioCoins.reduce((sum, coin) => sum + (coin.investedAmount || 0), 0);
                                const totalCurrentValue = portfolioCoins.reduce((sum, coin) => {
                                    const currentValue = coin.currentPrice * (coin.investedQuantity || 0);
                                    return sum + currentValue;
                                }, 0);
                                const totalProfitLoss = totalCurrentValue - totalInvested;
                                const totalProfitLossPercentage = totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;
                                const isOverallProfit = totalProfitLoss > 0;
                                const isOverallLoss = totalProfitLoss < 0;

                                const formatINR = (amount: number) => {
                                    return new Intl.NumberFormat('en-IN', {
                                        style: 'currency',
                                        currency: 'INR',
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    }).format(amount);
                                };

                                return (
                                    <div className="bg-gradient-to-br from-[#38343a] to-[#2d2a2f] rounded-xl p-8 border border-gray-700 shadow-2xl mb-6">
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                            {/* Total Invested */}
                                            <div className="bg-[#131111] rounded-lg p-5 border border-gray-700">
                                                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                                                    Total Invested
                                                </p>
                                                <p className="text-2xl font-bold text-white">
                                                    {formatINR(totalInvested)}
                                                </p>
                                            </div>

                                            {/* Current Value */}
                                            <div className="bg-[#131111] rounded-lg p-5 border border-gray-700">
                                                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                                                    Current Value
                                                </p>
                                                <p className="text-2xl font-bold text-white">
                                                    {formatINR(totalCurrentValue)}
                                                </p>
                                            </div>

                                            {/* Total P/L */}
                                            <div className={`
                                            rounded-lg p-5 border
                                            ${isOverallProfit ? 'bg-green-900/20 border-green-700/50' : ''}
                                            ${isOverallLoss ? 'bg-red-900/20 border-red-700/50' : ''}
                                            ${!isOverallProfit && !isOverallLoss ? 'bg-[#131111] border-gray-700' : ''}
                                            `}>
                                                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                                                    Total Profit/Loss
                                                </p>
                                                <p className={`
                                                text-2xl font-bold
                                                ${isOverallProfit ? 'text-green-400' : ''}
                                                ${isOverallLoss ? 'text-red-400' : ''}
                                                ${!isOverallProfit && !isOverallLoss ? 'text-gray-400' : ''}
                                                `}>
                                                    {totalProfitLoss > 0 ? '+' : ''}{formatINR(totalProfitLoss)}
                                                </p>

                                            </div>

                                            {/* ROI Indicator */}
                                            <div className="bg-[#131111] rounded-lg p-5 border border-gray-700">
                                                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                                                    Return on Investment
                                                </p>
                                                <p className={`
                                                text-2xl font-bold
                                                ${isOverallProfit ? 'text-green-400' : ''}
                                                ${isOverallLoss ? 'text-red-400' : ''}
                                                ${!isOverallProfit && !isOverallLoss ? 'text-gray-400' : ''}
                                                `}>
                                                    {totalProfitLossPercentage > 0 ? '+' : ''}{totalProfitLossPercentage.toFixed(2)}%
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }
                            return null;
                        })()}

                        <div className="space-y-6">
                            {/* Price Cards and Chart */}
                            {priceData.length === 0 && !cryptoError && (
                                <div className="bg-[#38343a] rounded-lg shadow-md p-12 text-center border border-gray-700">
                                    <p className="text-gray-400 text-lg mb-2">
                                        No coins available
                                    </p>
                                    <p className="text-gray-500 text-sm">
                                        Add coins from the profile page to track their prices
                                    </p>
                                </div>
                            )}

                            {priceData.length > 0 && (
                                <>
                                    {/* Price Cards Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {priceData.map((price) => (
                                            <PriceCard key={price.symbol} priceData={price} />
                                        ))}
                                    </div>

                                    {/* History Chart */}
                                    {(() => {
                                        const coinsForChart = historyData
                                            .map((h) => {
                                                // If we have actual history points (more than 1), use them as is.
                                                if (h.data && h.data.length > 1) return h; 

                                                // FALLBACK LOGIC: If 0 or 1 point, generate ~20 points for proper labeling
                                                const pd = priceData.find(p => p.symbol === h.symbol || p.name === h.name);
                                                if (pd && pd.currentPrice) {
                                                    const now = Date.now();
                                                    
                                                    // Determine total duration based on selected timeRange
                                                    let duration = 24 * 60 * 60 * 1000; // default 1d
                                                    if (timeRange === '1h') duration = 60 * 60 * 1000;
                                                    else if (timeRange === '1w') duration = 7 * 24 * 60 * 60 * 1000;
                                                    else if (timeRange === '1m') duration = 30 * 24 * 60 * 60 * 1000;
                                                    else if (timeRange === '3m') duration = 3 * 30 * 24 * 60 * 60 * 1000;
                                                    else if (timeRange === '6m') duration = 6 * 30 * 24 * 60 * 60 * 1000;
                                                    else if (timeRange === '1y') duration = 365 * 24 * 60 * 60 * 1000;

                                                    // Generate 20 points evenly spaced across the duration
                                                    // This forces Chart.js to render intermediate labels (months, days, etc.)
                                                    const points = [];
                                                    const steps = 20; 
                                                    const stepSize = duration / steps;

                                                    for (let i = 0; i <= steps; i++) {
                                                        points.push({
                                                            timestamp: now - duration + (stepSize * i),
                                                            price: pd.currentPrice
                                                        });
                                                    }

                                                    return { 
                                                        ...h, 
                                                        data: points
                                                    };
                                                }
                                                return h;
                                            })
                                            .filter(c => c.data && c.data.length > 0);

                                        return coinsForChart.length === 0 ? (
                                            <div className="bg-[#38343a] rounded-lg shadow-md p-12 flex flex-col items-center justify-center border border-gray-700">
                                                {chartLoading ? (
                                                    <>
                                                        <Loader2 className="w-12 h-12 animate-spin text-blue-400 mb-4" />
                                                        <p className="text-gray-400">Loading price history...</p>
                                                    </>
                                                ) : (
                                                    <>
                                                        <AlertCircle className="w-12 h-12 text-yellow-400 mb-4" />
                                                        <p className="text-gray-400 mb-2">No price history data available.</p>
                                                        <p className="text-gray-500 text-sm">Try selecting a different time range or check if coins have valid Binance symbols.</p>
                                                        <button
                                                            onClick={fetchChartHistory}
                                                            className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition-colors"
                                                        >
                                                            Retry
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="relative">
                                                {chartLoading && (
                                                    <div className="absolute inset-0 bg-[#38343a]/80 rounded-lg flex items-center justify-center z-10 backdrop-blur-sm">
                                                        <div className="flex flex-col items-center">
                                                            <Loader2 className="w-8 h-8 animate-spin text-blue-400 mb-2" />
                                                            <p className="text-sm text-gray-400">Updating prices...</p>
                                                        </div>
                                                    </div>
                                                )}
                                                <HistoryChart
                                                    coinsHistory={coinsForChart}
                                                    timeRange={timeRange}
                                                    onTimeRangeChange={handleTimeRangeChange}
                                                />
                                            </div>
                                        )
                                    })()}
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}