'use client';

// ============================================
// AGIP — Analytics Widgets Panel
// ============================================

import { useEventStore } from '@/stores/eventStore';
import { CATEGORY_CONFIG } from '@/types';
import type { EventCategory } from '@/types';

export default function AnalyticsWidgets() {
    const { analytics, trends } = useEventStore();

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Analytics Dashboard
                </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Trend sparkline */}
                <div className="glass-panel p-3">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-3">
                        Event Trend (30d)
                    </div>
                    <MiniTrendChart data={trends} />
                </div>

                {/* Category breakdown */}
                <div className="glass-panel p-3">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-3">
                        Category Distribution
                    </div>
                    <div className="space-y-2">
                        {analytics?.categoryCounts &&
                            Object.entries(analytics.categoryCounts)
                                .sort((a, b) => b[1] - a[1])
                                .map(([cat, count]) => {
                                    const config = CATEGORY_CONFIG[cat as EventCategory];
                                    if (!config) return null;
                                    const total = analytics?.totalEvents || 1;
                                    const pct = (count / total) * 100;

                                    return (
                                        <div key={cat} className="flex items-center gap-2">
                                            <span className="text-xs w-5">{config.icon}</span>
                                            <span className="text-[10px] text-slate-400 w-24 truncate">
                                                {config.label}
                                            </span>
                                            <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-500"
                                                    style={{
                                                        width: `${pct}%`,
                                                        backgroundColor: config.color,
                                                    }}
                                                />
                                            </div>
                                            <span className="text-[10px] font-mono text-slate-500 w-6 text-right">
                                                {count}
                                            </span>
                                        </div>
                                    );
                                })}
                    </div>
                </div>

                {/* Region heatmap grid */}
                <div className="glass-panel p-3">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-3">
                        Threat Matrix
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                        {['Conflict', 'Cyber', 'Economic', 'Terror'].map((type) => (
                            <div key={type} className="text-center">
                                <div className="text-[8px] font-mono text-slate-500 mb-1">{type}</div>
                                {['High', 'Med', 'Low'].map((level) => {
                                    const intensity = level === 'High' ? 0.8 : level === 'Med' ? 0.4 : 0.15;
                                    const color = type === 'Conflict' ? '#ff3344' :
                                        type === 'Cyber' ? '#00ff88' :
                                            type === 'Economic' ? '#ffb800' : '#ff0044';
                                    return (
                                        <div
                                            key={level}
                                            className="h-4 rounded-sm mb-0.5"
                                            style={{
                                                backgroundColor: color,
                                                opacity: intensity,
                                            }}
                                        />
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-1">
                        <span className="text-[8px] text-slate-600">Low</span>
                        <span className="text-[8px] text-slate-600">High</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MiniTrendChart({ data }: { data: { date: string; count: number; critical: number }[] }) {
    if (!data || data.length === 0) {
        return <div className="h-16 flex items-center justify-center text-[10px] text-slate-500">Loading trends...</div>;
    }

    const maxCount = Math.max(...data.map(d => d.count), 1);
    const width = 100;
    const height = 50;

    const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - (d.count / maxCount) * height;
        return `${x},${y}`;
    }).join(' ');

    const critPoints = data.map((d, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - (d.critical / maxCount) * height;
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-16" preserveAspectRatio="none">
            <defs>
                <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
                </linearGradient>
            </defs>
            <polygon
                points={`0,${height} ${points} ${width},${height}`}
                fill="url(#trendFill)"
            />
            <polyline
                points={points}
                fill="none"
                stroke="#00f0ff"
                strokeWidth="1"
                strokeLinejoin="round"
            />
            <polyline
                points={critPoints}
                fill="none"
                stroke="#ff3344"
                strokeWidth="0.8"
                strokeDasharray="2,2"
                strokeLinejoin="round"
            />
        </svg>
    );
}
