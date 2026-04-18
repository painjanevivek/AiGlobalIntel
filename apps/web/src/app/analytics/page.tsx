'use client';

// ============================================
// AGIP — Full Analytics Dashboard Page
// ============================================

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface Analytics {
    totalEvents: number;
    activeConflicts: number;
    criticalAlerts: number;
    globalStabilityScore: number;
    categoryCounts: Record<string, number>;
    severityDistribution: Record<string, number>;
    topCountries: { country: string; count: number }[];
}

interface TrendPoint { date: string; count: number; critical: number; }

interface Prediction {
    region: string;
    conflictRisk: number;
    economicRisk: number;
    cyberRisk: number;
    overallRisk: number;
    trend: string;
    forecast: string;
}

const CATEGORY_COLORS: Record<string, string> = {
    conflict: '#ff3344', military_base: '#ff6b35', nuclear_site: '#ff00ff',
    sanctions: '#ff8800', weather: '#4488ff', economic: '#ffb800',
    cyber_incident: '#00ff88', natural_disaster: '#ff4444',
    infrastructure_outage: '#ff6600', maritime_chokepoint: '#0088ff',
    aviation_incident: '#8844ff', supply_chain: '#ff9900',
    terror_alert: '#ff0044', satellite_observation: '#00ccff',
};

const CATEGORY_LABELS: Record<string, string> = {
    conflict: 'Conflicts', military_base: 'Military', nuclear_site: 'Nuclear',
    sanctions: 'Sanctions', weather: 'Weather', economic: 'Economic',
    cyber_incident: 'Cyber', natural_disaster: 'Disasters',
    infrastructure_outage: 'Infrastructure', maritime_chokepoint: 'Maritime',
    aviation_incident: 'Aviation', supply_chain: 'Supply Chain',
    terror_alert: 'Terror', satellite_observation: 'Satellite',
};

const SEV_COLORS = ['', '#00ff88', '#88ff00', '#ffb800', '#ff6600', '#ff3344'];

function StabilityGauge({ score }: { score: number }) {
    const color = score >= 70 ? '#00ff88' : score >= 40 ? '#ffb800' : '#ff3344';
    return (
        <div className="flex flex-col items-center">
            <div className="relative w-32 h-32">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                    <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="6"
                        strokeDasharray={`${(score / 100) * 264} 264`}
                        strokeLinecap="round"
                        style={{ filter: `drop-shadow(0 0 12px ${color}50)` }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold font-mono" style={{ color }}>{score}</span>
                    <span className="text-[9px] font-mono text-slate-500 uppercase">/ 100</span>
                </div>
            </div>
            <span className="text-xs font-mono mt-2" style={{ color }}>
                {score >= 70 ? 'STABLE' : score >= 40 ? 'ELEVATED RISK' : 'CRITICAL'}
            </span>
        </div>
    );
}

const tooltipStyle = {
    backgroundColor: '#151c2c',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    fontSize: '11px',
    fontFamily: 'JetBrains Mono, monospace',
};

export default function AnalyticsPage() {
    const [analytics, setAnalytics] = useState<Analytics | null>(null);
    const [trends, setTrends] = useState<TrendPoint[]>([]);
    const [predictions, setPredictions] = useState<Prediction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch(`${API_URL}/api/analytics/summary`).then(r => r.json()),
            fetch(`${API_URL}/api/analytics/trends?days=30`).then(r => r.json()),
            fetch(`${API_URL}/api/analytics/predictions`).then(r => r.json()),
        ]).then(([a, t, p]) => {
            if (a.success) setAnalytics(a.data);
            if (t.success) setTrends(t.data);
            if (p.success) setPredictions(p.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-agip-bg">
                <div className="text-center">
                    <div className="w-16 h-16 border-2 border-agip-cyan/30 border-t-agip-cyan rounded-full animate-spin mx-auto mb-4" />
                    <div className="text-sm font-mono neon-text-cyan">LOADING ANALYTICS...</div>
                </div>
            </div>
        );
    }

    const categoryData = analytics?.categoryCounts
        ? Object.entries(analytics.categoryCounts)
            .map(([name, value]) => ({ name: CATEGORY_LABELS[name] || name, value, color: CATEGORY_COLORS[name] || '#666' }))
            .sort((a, b) => b.value - a.value)
        : [];

    const severityData = analytics?.severityDistribution
        ? Object.entries(analytics.severityDistribution)
            .map(([level, count]) => ({ level: `Sev ${level}`, count, color: SEV_COLORS[parseInt(level)] }))
        : [];

    const countryRiskData = predictions.map(p => ({
        region: p.region,
        overall: p.overallRisk,
        conflict: p.conflictRisk,
        economic: p.economicRisk,
        cyber: p.cyberRisk,
    })).sort((a, b) => b.overall - a.overall);

    return (
        <div className="min-h-screen bg-agip-bg text-slate-200">
            {/* Header */}
            <div className="h-12 bg-agip-panel/95 backdrop-blur-xl border-b border-agip-border flex items-center px-6 gap-4">
                <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <div className="w-7 h-7 rounded bg-gradient-to-br from-agip-cyan to-agip-blue flex items-center justify-center">
                        <span className="text-xs font-bold text-agip-bg">AG</span>
                    </div>
                    <span className="text-xs font-bold tracking-widest neon-text-cyan">AGIP</span>
                </Link>
                <div className="h-6 w-px bg-agip-border" />
                <span className="text-xs font-mono uppercase text-slate-400">Analytics Dashboard</span>
                <div className="flex-1" />
                <Link
                    href="/"
                    className="px-3 py-1.5 text-[10px] font-mono uppercase bg-agip-surface/50 text-slate-400 border border-agip-border rounded hover:text-white hover:border-white/20 transition-colors"
                >
                    ← Map View
                </Link>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
                {/* Top Stats Row */}
                <div className="grid grid-cols-4 gap-4">
                    <div className="glass-panel p-5 text-center">
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-2">Total Events</div>
                        <div className="text-3xl font-bold font-mono neon-text-cyan">{analytics?.totalEvents?.toLocaleString()}</div>
                    </div>
                    <div className="glass-panel p-5 text-center">
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-2">Active Conflicts</div>
                        <div className="text-3xl font-bold font-mono neon-text-red">{analytics?.activeConflicts}</div>
                    </div>
                    <div className="glass-panel p-5 text-center">
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-2">Critical Alerts</div>
                        <div className="text-3xl font-bold font-mono neon-text-amber">{analytics?.criticalAlerts}</div>
                    </div>
                    <div className="glass-panel p-5 flex items-center justify-center">
                        <StabilityGauge score={analytics?.globalStabilityScore ?? 50} />
                    </div>
                </div>

                {/* Charts Row 1 */}
                <div className="grid grid-cols-2 gap-4">
                    {/* Event Trends */}
                    <div className="glass-panel p-5">
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-4">Event Trend (30 Days)</div>
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trends}>
                                    <defs>
                                        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="critFill" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ff3344" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#ff3344" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#64748b' }} tickFormatter={(v: string) => v.slice(5)} />
                                    <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
                                    <Tooltip contentStyle={tooltipStyle} />
                                    <Area type="monotone" dataKey="count" stroke="#00f0ff" fill="url(#areaFill)" strokeWidth={2} name="Total" />
                                    <Area type="monotone" dataKey="critical" stroke="#ff3344" fill="url(#critFill)" strokeWidth={1.5} strokeDasharray="4 4" name="Critical" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Category Distribution */}
                    <div className="glass-panel p-5">
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-4">Category Distribution</div>
                        <div className="h-56 flex items-center">
                            <div className="w-1/2 h-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                                            outerRadius={85} innerRadius={45} paddingAngle={2} strokeWidth={0}>
                                            {categoryData.map((entry, i) => (
                                                <Cell key={i} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={tooltipStyle} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="w-1/2 space-y-1 overflow-y-auto max-h-56 pl-2">
                                {categoryData.map((cat) => (
                                    <div key={cat.name} className="flex items-center gap-2 text-[10px]">
                                        <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: cat.color }} />
                                        <span className="text-slate-400 truncate flex-1">{cat.name}</span>
                                        <span className="font-mono text-slate-300">{cat.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Row 2 */}
                <div className="grid grid-cols-3 gap-4">
                    {/* Severity Distribution */}
                    <div className="glass-panel p-5">
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-4">Severity Distribution</div>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={severityData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis type="number" tick={{ fontSize: 9, fill: '#64748b' }} />
                                    <YAxis dataKey="level" type="category" tick={{ fontSize: 9, fill: '#64748b' }} width={45} />
                                    <Tooltip contentStyle={tooltipStyle} />
                                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                                        {severityData.map((entry, i) => (
                                            <Cell key={i} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Top Affected Countries */}
                    <div className="glass-panel p-5 col-span-2">
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-4">Top Affected Countries</div>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics?.topCountries?.slice(0, 10)} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis type="number" tick={{ fontSize: 9, fill: '#64748b' }} />
                                    <YAxis dataKey="country" type="category" tick={{ fontSize: 9, fill: '#94a3b8' }} width={90} />
                                    <Tooltip contentStyle={tooltipStyle} />
                                    <Bar dataKey="count" fill="#00f0ff" radius={[0, 4, 4, 0]} opacity={0.8} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Country Risk Index */}
                <div className="glass-panel p-5">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-4">Regional Risk Index (Predictive)</div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                            <thead>
                                <tr className="border-b border-agip-border text-[10px] font-mono uppercase text-slate-500">
                                    <th className="text-left py-2 px-3">#</th>
                                    <th className="text-left py-2 px-3">Region</th>
                                    <th className="text-center py-2 px-3">Overall</th>
                                    <th className="text-center py-2 px-3">Conflict</th>
                                    <th className="text-center py-2 px-3">Economic</th>
                                    <th className="text-center py-2 px-3">Cyber</th>
                                    <th className="text-left py-2 px-3">Trend</th>
                                </tr>
                            </thead>
                            <tbody>
                                {countryRiskData.map((row, i) => {
                                    const overallColor = row.overall >= 70 ? '#ff3344' : row.overall >= 45 ? '#ffb800' : '#00ff88';
                                    return (
                                        <tr key={row.region} className="border-b border-agip-border/50 hover:bg-white/[0.02] transition-colors">
                                            <td className="py-2.5 px-3 font-mono text-slate-500">{i + 1}</td>
                                            <td className="py-2.5 px-3 font-medium text-slate-200">{row.region}</td>
                                            <td className="py-2.5 px-3 text-center">
                                                <span className="font-mono font-bold" style={{ color: overallColor }}>{row.overall}</span>
                                            </td>
                                            <td className="py-2.5 px-3 text-center">
                                                <RiskBar value={row.conflict} color="#ff3344" />
                                            </td>
                                            <td className="py-2.5 px-3 text-center">
                                                <RiskBar value={row.economic} color="#ffb800" />
                                            </td>
                                            <td className="py-2.5 px-3 text-center">
                                                <RiskBar value={row.cyber} color="#00ff88" />
                                            </td>
                                            <td className="py-2.5 px-3">
                                                <TrendBadge trend={predictions.find(p => p.region === row.region)?.trend || 'stable'} />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

function RiskBar({ value, color }: { value: number; color: string }) {
    return (
        <div className="flex items-center gap-2">
            <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
            </div>
            <span className="text-[10px] font-mono" style={{ color }}>{value}</span>
        </div>
    );
}

function TrendBadge({ trend }: { trend: string }) {
    const config = {
        increasing: { icon: '▲', color: '#ff3344', bg: 'rgba(255,51,68,0.1)' },
        stable: { icon: '►', color: '#ffb800', bg: 'rgba(255,184,0,0.1)' },
        decreasing: { icon: '▼', color: '#00ff88', bg: 'rgba(0,255,136,0.1)' },
    }[trend] || { icon: '►', color: '#ffb800', bg: 'rgba(255,184,0,0.1)' };

    return (
        <span
            className="text-[9px] font-mono px-1.5 py-0.5 rounded"
            style={{ color: config.color, backgroundColor: config.bg }}
        >
            {config.icon} {trend}
        </span>
    );
}
