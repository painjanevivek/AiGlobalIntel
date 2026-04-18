'use client';

// ============================================
// AGIP — Incident Feed (Right Sidebar)
// ============================================

import { useEffect } from 'react';
import { useEventStore } from '@/stores/eventStore';
import { useMapStore } from '@/stores/mapStore';
import { CATEGORY_CONFIG, SEVERITY_COLORS, SEVERITY_LABELS } from '@/types';
import type { IntelEvent } from '@/types';

function timeAgo(timestamp: string): string {
    const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

function EventCard({ event, isLive }: { event: IntelEvent; isLive?: boolean }) {
    const { setSelectedEvent, selectedEvent } = useMapStore();
    const config = CATEGORY_CONFIG[event.category];
    const sevColor = SEVERITY_COLORS[event.severity];
    const isSelected = selectedEvent?.id === event.id;

    return (
        <button
            onClick={() => setSelectedEvent(event)}
            className={`w-full text-left px-3 py-2.5 border-b border-agip-border hover:bg-white/[0.03] transition-all group ${isSelected ? 'bg-agip-cyan/5 border-l-2 border-l-agip-cyan' : ''
                } ${isLive ? 'animate-slide-in-up' : ''}`}
        >
            <div className="flex items-start gap-2.5">
                <div
                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{
                        backgroundColor: sevColor,
                        boxShadow: event.severity >= 4 ? `0 0 8px ${sevColor}60` : 'none',
                    }}
                />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs">{config.icon}</span>
                        <span
                            className="text-[10px] font-mono uppercase tracking-wide"
                            style={{ color: config.color }}
                        >
                            {config.label}
                        </span>
                        {isLive && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 bg-agip-red/20 text-agip-red rounded animate-pulse-glow">
                                LIVE
                            </span>
                        )}
                    </div>

                    <div className="text-xs font-medium text-slate-200 group-hover:text-white truncate leading-relaxed">
                        {event.title}
                    </div>

                    <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-500">
                        <span>🌍 {event.country}</span>
                        <span style={{ color: sevColor }}>
                            ● {SEVERITY_LABELS[event.severity]}
                        </span>
                        <span className="ml-auto">{timeAgo(event.timestamp)}</span>
                    </div>
                </div>
            </div>
        </button>
    );
}

export default function IncidentFeed() {
    const { filteredEvents, liveEvents } = useEventStore();
    const { visibleLayers } = useMapStore();

    const visibleEvents = filteredEvents
        .filter(e => visibleLayers.has(e.category))
        .slice(0, 100);

    const visibleLiveEvents = liveEvents
        .filter(e => visibleLayers.has(e.category))
        .slice(0, 5);

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="status-indicator bg-agip-green" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Intelligence Feed
                    </h3>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                    {visibleEvents.length} events
                </span>
            </div>

            {/* Live events */}
            {visibleLiveEvents.length > 0 && (
                <div className="border-b border-agip-red/20 bg-agip-red/[0.03]">
                    <div className="px-4 py-1.5 text-[10px] font-mono uppercase text-agip-red tracking-wider">
                        ⚡ Live Updates
                    </div>
                    {visibleLiveEvents.map((event) => (
                        <EventCard key={event.id} event={event} isLive />
                    ))}
                </div>
            )}

            {/* Event list */}
            <div className="flex-1 overflow-y-auto">
                {visibleEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                ))}

                {visibleEvents.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                        <span className="text-3xl mb-2">📡</span>
                        <span className="text-xs">No events matching filters</span>
                    </div>
                )}
            </div>
        </div>
    );
}
