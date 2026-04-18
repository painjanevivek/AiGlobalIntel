'use client';

// ============================================
// AGIP — Event Details Panel
// ============================================

import { useMapStore } from '@/stores/mapStore';
import { CATEGORY_CONFIG, SEVERITY_COLORS, SEVERITY_LABELS } from '@/types';

export default function EventDetails() {
    const { selectedEvent, setSelectedEvent, setActivePanel } = useMapStore();

    if (!selectedEvent) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 px-4">
                <span className="text-4xl mb-3">🎯</span>
                <span className="text-xs text-center">
                    Select an event on the map or feed to view details
                </span>
            </div>
        );
    }

    const config = CATEGORY_CONFIG[selectedEvent.category];
    const sevColor = SEVERITY_COLORS[selectedEvent.severity];

    return (
        <div className="flex flex-col h-full animate-fade-in">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Event Details
                </h3>
                <button
                    onClick={() => {
                        setSelectedEvent(null);
                        setActivePanel('feed');
                    }}
                    className="text-slate-400 hover:text-white text-sm transition-colors"
                >
                    ✕
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Category badge */}
                <div className="flex items-center gap-2">
                    <span className="text-xl">{config.icon}</span>
                    <span
                        className="text-xs font-mono uppercase tracking-wide font-bold"
                        style={{ color: config.color }}
                    >
                        {config.label}
                    </span>
                </div>

                {/* Title */}
                <h2 className="text-sm font-semibold text-white leading-relaxed">
                    {selectedEvent.title}
                </h2>

                {/* Meta grid */}
                <div className="grid grid-cols-2 gap-2">
                    <MetaCard
                        label="Severity"
                        value={SEVERITY_LABELS[selectedEvent.severity]}
                        color={sevColor}
                        sub={`Level ${selectedEvent.severity}/5`}
                    />
                    <MetaCard
                        label="Confidence"
                        value={`${Math.round(selectedEvent.confidence * 100)}%`}
                        color={selectedEvent.confidence > 0.7 ? '#00ff88' : '#ffb800'}
                        sub="Assessment"
                    />
                    <MetaCard
                        label="Country"
                        value={selectedEvent.country}
                        color="#4488ff"
                        sub={selectedEvent.region}
                    />
                    <MetaCard
                        label="Source"
                        value={selectedEvent.source}
                        color="#8844ff"
                        sub="Intel Source"
                    />
                </div>

                {/* Description */}
                <div>
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-1.5">
                        Intelligence Brief
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed bg-agip-surface/50 p-3 rounded border border-agip-border">
                        {selectedEvent.description}
                    </p>
                </div>

                {/* Coordinates */}
                <div>
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-1.5">
                        Location
                    </div>
                    <div className="text-xs font-mono text-agip-cyan bg-agip-surface/50 p-2 rounded border border-agip-border">
                        {selectedEvent.location.coordinates[1].toFixed(4)}°N,{' '}
                        {selectedEvent.location.coordinates[0].toFixed(4)}°E
                    </div>
                </div>

                {/* Timestamp */}
                <div>
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-1.5">
                        Timestamp
                    </div>
                    <div className="text-xs text-slate-300 bg-agip-surface/50 p-2 rounded border border-agip-border">
                        {new Date(selectedEvent.timestamp).toLocaleString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            timeZoneName: 'short',
                        })}
                    </div>
                </div>

                {/* Tags */}
                {selectedEvent.tags.length > 0 && (
                    <div>
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-1.5">
                            Tags
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {selectedEvent.tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="text-[10px] font-mono px-2 py-0.5 bg-white/5 text-slate-400 border border-white/10 rounded"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function MetaCard({ label, value, color, sub }: { label: string; value: string; color: string; sub: string }) {
    return (
        <div className="bg-agip-surface/50 rounded border border-agip-border p-2.5">
            <div className="text-[9px] font-mono uppercase text-slate-500 mb-1">
                {label}
            </div>
            <div className="text-sm font-bold" style={{ color }}>
                {value}
            </div>
            <div className="text-[9px] text-slate-500 mt-0.5">{sub}</div>
        </div>
    );
}
