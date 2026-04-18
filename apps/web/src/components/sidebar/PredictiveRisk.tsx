'use client';

// ============================================
// AGIP — Predictive Risk Panel
// ============================================

import { useEffect, useState } from 'react';

interface Prediction {
    region: string;
    conflictRisk: number;
    economicRisk: number;
    cyberRisk: number;
    overallRisk: number;
    trend: 'increasing' | 'stable' | 'decreasing';
    forecast: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function RiskGauge({ value, label, color }: { value: number; label: string; color: string }) {
    return (
        <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-500 w-14 truncate">{label}</span>
            <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                        width: `${value}%`,
                        backgroundColor: color,
                        boxShadow: `0 0 6px ${color}40`,
                    }}
                />
            </div>
            <span className="text-[10px] font-mono w-8 text-right" style={{ color }}>
                {value}
            </span>
        </div>
    );
}

function TrendArrow({ trend }: { trend: string }) {
    if (trend === 'increasing') return <span className="text-agip-red text-xs">▲</span>;
    if (trend === 'decreasing') return <span className="text-agip-green text-xs">▼</span>;
    return <span className="text-agip-amber text-xs">►</span>;
}

export default function PredictiveRisk() {
    const [predictions, setPredictions] = useState<Prediction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchPredictions() {
            try {
                const res = await fetch(`${API_URL}/api/analytics/predictions`);
                const json = await res.json();
                if (json.success) setPredictions(json.data);
            } catch (err) {
                console.error('Failed to fetch predictions:', err);
            } finally {
                setLoading(false);
            }
        }
        fetchPredictions();
    }, []);

    const topRisk = predictions.sort((a, b) => b.overallRisk - a.overallRisk)[0];

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="status-indicator bg-agip-red" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Predictive Risk Engine
                    </h3>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 bg-agip-purple/15 text-agip-purple border border-agip-purple/20 rounded">
                    AI BETA
                </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                        <div className="w-8 h-8 border-2 border-agip-purple/30 border-t-agip-purple rounded-full animate-spin mb-3" />
                        <span className="text-[10px] font-mono">COMPUTING RISK MODELS...</span>
                    </div>
                ) : (
                    <>
                        {/* Highest risk callout */}
                        {topRisk && (
                            <div className="glass-panel p-3 border-l-2 border-l-agip-red relative overflow-hidden">
                                <div className="text-[9px] font-mono uppercase text-agip-red mb-1 flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-agip-red animate-pulse-glow" />
                                    HIGHEST THREAT REGION
                                </div>
                                <div className="text-sm font-bold text-white mb-1">{topRisk.region}</div>
                                <div className="text-[11px] text-slate-400">{topRisk.forecast}</div>
                                <div className="text-2xl font-bold font-mono text-agip-red mt-2">
                                    {topRisk.overallRisk}
                                    <span className="text-xs text-slate-500 font-normal ml-1">/100</span>
                                </div>
                            </div>
                        )}

                        {/* Regional risk cards */}
                        {predictions.map((pred) => {
                            const riskColor = pred.overallRisk >= 70 ? '#ff3344' :
                                pred.overallRisk >= 45 ? '#ffb800' : '#00ff88';

                            return (
                                <div key={pred.region} className="glass-panel p-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-semibold text-slate-200">{pred.region}</span>
                                        <div className="flex items-center gap-1.5">
                                            <TrendArrow trend={pred.trend} />
                                            <span className="text-xs font-bold font-mono" style={{ color: riskColor }}>
                                                {pred.overallRisk}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <RiskGauge value={pred.conflictRisk} label="Conflict" color="#ff3344" />
                                        <RiskGauge value={pred.economicRisk} label="Economic" color="#ffb800" />
                                        <RiskGauge value={pred.cyberRisk} label="Cyber" color="#00ff88" />
                                    </div>

                                    <div className="mt-2 text-[10px] text-slate-500 italic">
                                        {pred.forecast}
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>
        </div>
    );
}
