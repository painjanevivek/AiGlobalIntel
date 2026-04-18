'use client';

// ============================================
// AGIP — Financial Intelligence Panel
// Market nodes, trade flows, commodities ticker
// ============================================

import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface MarketNode {
    id: string;
    city: string;
    country: string;
    exchange: string;
    marketCap: string;
    dailyVolume: string;
    change24h: number;
    status: 'bull' | 'bear' | 'neutral';
    tier: number;
}

interface TradeFlow {
    id: string;
    from: { name: string };
    to: { name: string };
    volume: number;
    commodity: string;
    direction: string;
}

interface Commodity {
    name: string;
    symbol: string;
    price: number;
    unit: string;
    change24h: number;
    trend: string;
}

interface FinanceSummary {
    crisisCount: number;
    volatileCount: number;
    stableCount: number;
    avgVolatility: number;
    totalGDP: number;
    topRisk: { name: string; financeImpact: number; status: string }[];
}

export default function FinancePanel() {
    const [markets, setMarkets] = useState<MarketNode[]>([]);
    const [trades, setTrades] = useState<TradeFlow[]>([]);
    const [commodities, setCommodities] = useState<Commodity[]>([]);
    const [summary, setSummary] = useState<FinanceSummary | null>(null);
    const [activeTab, setActiveTab] = useState<'markets' | 'trades' | 'commodities'>('markets');

    useEffect(() => {
        Promise.all([
            fetch(`${API_URL}/api/finance/market-nodes`).then(r => r.json()),
            fetch(`${API_URL}/api/finance/trade-flows`).then(r => r.json()),
            fetch(`${API_URL}/api/finance/commodities`).then(r => r.json()),
            fetch(`${API_URL}/api/finance/summary`).then(r => r.json()),
        ]).then(([m, t, c, s]) => {
            if (m.success) setMarkets(m.data);
            if (t.success) setTrades(t.data);
            if (c.success) setCommodities(c.data);
            if (s.success) setSummary(s.data);
        }).catch(console.error);
    }, []);

    const statusColor = (s: string) =>
        s === 'bull' || s === 'growth' ? '#34d399' :
            s === 'bear' || s === 'crisis' ? '#ef4444' : '#fbbf24';

    const statusIcon = (s: string) =>
        s === 'bull' || s === 'growth' ? '▲' :
            s === 'bear' || s === 'crisis' ? '▼' : '►';

    return (
        <div className="h-full flex flex-col">
            {/* Summary strip */}
            {summary && (
                <div className="px-3 py-2 border-b border-purple-500/[0.08] flex items-center gap-3 text-[9px] font-mono">
                    <span className="text-red-400">🔴 {summary.crisisCount} Crisis</span>
                    <span className="text-amber-400">🟡 {summary.volatileCount} Volatile</span>
                    <span className="text-emerald-400">🟢 {summary.stableCount} Stable</span>
                    <span className="text-slate-500 ml-auto">Vol: {summary.avgVolatility}</span>
                </div>
            )}

            {/* Tabs */}
            <div className="flex border-b border-purple-500/[0.08]">
                {(['markets', 'trades', 'commodities'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-2 text-[9px] font-mono uppercase tracking-wide transition-all ${activeTab === tab
                                ? 'text-purple-400 border-b-2 border-purple-500 bg-purple-500/[0.06]'
                                : 'text-slate-500 hover:text-slate-300'
                            }`}
                    >
                        {tab === 'markets' ? '🏦' : tab === 'trades' ? '🔄' : '📦'} {tab}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {/* Market Nodes */}
                {activeTab === 'markets' && markets
                    .sort((a, b) => b.tier === a.tier ? Math.abs(b.change24h) - Math.abs(a.change24h) : a.tier - b.tier)
                    .map(m => (
                        <div key={m.id} className="glass-panel p-3 hover:bg-purple-500/[0.03] transition-colors">
                            <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-white">{m.city}</span>
                                    {m.tier === 1 && <span className="text-[8px] px-1 py-0.5 bg-purple-500/20 text-purple-400 rounded font-mono">T1</span>}
                                </div>
                                <span
                                    className="text-xs font-mono font-bold flex items-center gap-1"
                                    style={{ color: statusColor(m.status) }}
                                >
                                    {statusIcon(m.status)} {m.change24h > 0 ? '+' : ''}{m.change24h}%
                                </span>
                            </div>
                            <div className="text-[10px] text-slate-400 mb-1">{m.exchange}</div>
                            <div className="flex gap-4 text-[9px] font-mono">
                                <span className="text-slate-500">Cap: <span className="text-slate-300">{m.marketCap}</span></span>
                                <span className="text-slate-500">Vol: <span className="text-slate-300">{m.dailyVolume}</span></span>
                            </div>
                        </div>
                    ))}

                {/* Trade Flows */}
                {activeTab === 'trades' && trades.map(t => (
                    <div key={t.id} className="glass-panel p-3 hover:bg-purple-500/[0.03] transition-colors">
                        <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-xs text-white font-bold">{t.from.name}</span>
                            <span className="text-purple-400 text-xs">
                                {t.direction === 'export' ? '→' : t.direction === 'import' ? '←' : '⇄'}
                            </span>
                            <span className="text-xs text-white font-bold">{t.to.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mb-1.5">{t.commodity}</div>
                        <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full"
                                    style={{
                                        width: `${t.volume}%`,
                                        background: `linear-gradient(90deg, #8b5cf6, ${t.volume > 80 ? '#a855f7' : t.volume > 50 ? '#c084fc' : '#6366f1'})`,
                                    }}
                                />
                            </div>
                            <span className="text-[9px] font-mono text-purple-400">{t.volume}</span>
                        </div>
                    </div>
                ))}

                {/* Commodities */}
                {activeTab === 'commodities' && commodities.map(c => (
                    <div key={c.symbol} className="glass-panel p-3 hover:bg-purple-500/[0.03] transition-colors">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-white">{c.name}</span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-agip-surface/50 text-slate-400">{c.symbol}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-mono font-bold text-slate-200">
                                {c.price.toLocaleString()} <span className="text-[9px] text-slate-500">{c.unit}</span>
                            </span>
                            <span
                                className="text-xs font-mono font-bold"
                                style={{ color: c.change24h > 0 ? '#34d399' : c.change24h < 0 ? '#ef4444' : '#fbbf24' }}
                            >
                                {c.change24h > 0 ? '▲' : c.change24h < 0 ? '▼' : '►'} {c.change24h > 0 ? '+' : ''}{c.change24h}%
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Top risk countries */}
            {summary && (
                <div className="px-3 py-2 border-t border-purple-500/[0.08]">
                    <div className="text-[8px] font-mono uppercase text-slate-600 mb-1.5">Highest Financial Risk</div>
                    <div className="flex flex-wrap gap-1">
                        {summary.topRisk.map(r => (
                            <span
                                key={r.name}
                                className="text-[8px] font-mono px-1.5 py-0.5 rounded"
                                style={{
                                    color: statusColor(r.status),
                                    backgroundColor: `${statusColor(r.status)}15`,
                                }}
                            >
                                {r.name.length > 12 ? r.name.slice(0, 12) + '…' : r.name}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
