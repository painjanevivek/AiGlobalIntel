'use client';

// ============================================
// AGIP — OSINT Intelligence Panel
// ============================================

import { useState } from 'react';

interface OSINTSignal {
    id: string;
    source: string;
    sourceType: 'social' | 'open-intel' | 'crowd-sourced' | 'dark-web';
    content: string;
    credibility: number;
    region: string;
    timestamp: string;
    signalStrength: 'weak' | 'moderate' | 'strong';
    verified: boolean;
}

const MOCK_SIGNALS: OSINTSignal[] = [
    { id: 'o1', source: 'Twitter/X OSINT', sourceType: 'social', content: 'Multiple reports of military convoy movement along northern border highway. Verified by 3 independent sources with geolocated imagery.', credibility: 0.82, region: 'Eastern Europe', timestamp: new Date(Date.now() - 1200000).toISOString(), signalStrength: 'strong', verified: true },
    { id: 'o2', source: 'Telegram Channel', sourceType: 'social', content: 'Unconfirmed reports of explosions heard near military airfield. No visual confirmation yet.', credibility: 0.45, region: 'Middle East', timestamp: new Date(Date.now() - 3600000).toISOString(), signalStrength: 'weak', verified: false },
    { id: 'o3', source: 'Reddit OSINT', sourceType: 'crowd-sourced', content: 'AIS data shows unusual pattern of cargo vessels diverting from standard Suez Canal route since yesterday.', credibility: 0.73, region: 'North Africa', timestamp: new Date(Date.now() - 7200000).toISOString(), signalStrength: 'moderate', verified: true },
    { id: 'o4', source: 'Dark Web Forum', sourceType: 'dark-web', content: 'Threat actor claims to possess access credentials for critical energy infrastructure SCADA systems in Western Europe.', credibility: 0.58, region: 'Western Europe', timestamp: new Date(Date.now() - 10800000).toISOString(), signalStrength: 'moderate', verified: false },
    { id: 'o5', source: 'Open Data Portal', sourceType: 'open-intel', content: 'Government procurement data reveals accelerated purchase of emergency medical supplies and field hospital equipment.', credibility: 0.91, region: 'South Asia', timestamp: new Date(Date.now() - 14400000).toISOString(), signalStrength: 'strong', verified: true },
    { id: 'o6', source: 'Flight Tracking', sourceType: 'open-intel', content: 'Unusual number of military transport aircraft observed operating between two military installations. 14 flights in 48 hours.', credibility: 0.88, region: 'East Asia', timestamp: new Date(Date.now() - 18000000).toISOString(), signalStrength: 'strong', verified: true },
    { id: 'o7', source: 'Crowd Reports', sourceType: 'crowd-sourced', content: 'Citizens reporting internet service disruptions across multiple cities. DNS resolution failing for government domains.', credibility: 0.67, region: 'Central Africa', timestamp: new Date(Date.now() - 21600000).toISOString(), signalStrength: 'moderate', verified: false },
    { id: 'o8', source: 'Ship Tracking', sourceType: 'open-intel', content: 'Submarine tender vessel departed naval base. AIS signal went dark 12 nautical miles from coast — consistent with submarine operations.', credibility: 0.79, region: 'Northern Europe', timestamp: new Date(Date.now() - 25200000).toISOString(), signalStrength: 'strong', verified: true },
];

const SOURCE_ICONS: Record<string, string> = {
    'social': '📱',
    'open-intel': '🔓',
    'crowd-sourced': '👥',
    'dark-web': '🕸️',
};

const STRENGTH_COLORS: Record<string, string> = {
    'weak': '#ff3344',
    'moderate': '#ffb800',
    'strong': '#00ff88',
};

function timeAgo(timestamp: string): string {
    const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

export default function OSINTPanel() {
    const [sourceFilter, setSourceFilter] = useState<string | null>(null);

    const filteredSignals = sourceFilter
        ? MOCK_SIGNALS.filter(s => s.sourceType === sourceFilter)
        : MOCK_SIGNALS;

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="status-indicator bg-agip-cyan" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        OSINT Intelligence
                    </h3>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                    {filteredSignals.length} signals
                </span>
            </div>

            {/* Source filters */}
            <div className="px-4 py-2 flex gap-1 border-b border-agip-border">
                <button
                    onClick={() => setSourceFilter(null)}
                    className={`px-2 py-1 text-[9px] font-mono uppercase rounded transition-colors ${!sourceFilter ? 'bg-agip-cyan/15 text-agip-cyan' : 'text-slate-500 hover:text-white'}`}
                >
                    All
                </button>
                {Object.entries(SOURCE_ICONS).map(([type, icon]) => (
                    <button
                        key={type}
                        onClick={() => setSourceFilter(type === sourceFilter ? null : type)}
                        className={`px-2 py-1 text-[9px] font-mono rounded transition-colors flex items-center gap-1 ${sourceFilter === type ? 'bg-agip-cyan/15 text-agip-cyan' : 'text-slate-500 hover:text-white'}`}
                    >
                        <span className="text-xs">{icon}</span>
                    </button>
                ))}
            </div>

            {/* Signal list */}
            <div className="flex-1 overflow-y-auto">
                {filteredSignals.map((signal) => (
                    <div
                        key={signal.id}
                        className="px-4 py-3 border-b border-agip-border hover:bg-white/[0.02] transition-all"
                    >
                        <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-xs">{SOURCE_ICONS[signal.sourceType]}</span>
                            <span className="text-[10px] font-mono text-agip-cyan">{signal.source}</span>
                            {signal.verified && (
                                <span className="text-[8px] font-mono px-1 py-0.5 bg-agip-green/15 text-agip-green rounded">
                                    VERIFIED
                                </span>
                            )}
                            <span className="ml-auto text-[10px] text-slate-500">{timeAgo(signal.timestamp)}</span>
                        </div>

                        <p className="text-[11px] text-slate-300 leading-relaxed mb-2 line-clamp-3">
                            {signal.content}
                        </p>

                        <div className="flex items-center gap-3 text-[10px]">
                            <span className="text-slate-500">🌍 {signal.region}</span>
                            <span className="flex items-center gap-1">
                                <span
                                    className="w-1.5 h-1.5 rounded-full"
                                    style={{ backgroundColor: STRENGTH_COLORS[signal.signalStrength] }}
                                />
                                <span style={{ color: STRENGTH_COLORS[signal.signalStrength] }}>
                                    {signal.signalStrength}
                                </span>
                            </span>
                            <span className="ml-auto text-slate-500">
                                Cred: {Math.round(signal.credibility * 100)}%
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
