'use client';

// ============================================
// AGIP — Timeline Component (Bottom Bar)
// ============================================

import { useState, useMemo } from 'react';
import { useEventStore } from '@/stores/eventStore';

export default function Timeline() {
    const { events, setDateRange, dateRange } = useEventStore();
    const [isPlaying, setIsPlaying] = useState(false);

    // Calculate date range from events
    const { minDate, maxDate } = useMemo(() => {
        if (events.length === 0) return { minDate: new Date(), maxDate: new Date() };
        const timestamps = events.map(e => new Date(e.timestamp).getTime());
        return {
            minDate: new Date(Math.min(...timestamps)),
            maxDate: new Date(Math.max(...timestamps)),
        };
    }, [events]);

    const totalDays = Math.max(1, Math.ceil((maxDate.getTime() - minDate.getTime()) / 86400000));

    const [rangeStart, setRangeStart] = useState(0);
    const [rangeEnd, setRangeEnd] = useState(100);

    const handleRangeChange = (start: number, end: number) => {
        setRangeStart(start);
        setRangeEnd(end);

        const startDate = new Date(minDate.getTime() + (start / 100) * (maxDate.getTime() - minDate.getTime()));
        const endDate = new Date(minDate.getTime() + (end / 100) * (maxDate.getTime() - minDate.getTime()));

        if (start === 0 && end === 100) {
            setDateRange(null);
        } else {
            setDateRange([startDate.toISOString(), endDate.toISOString()]);
        }
    };

    // Day bins for mini histogram
    const dayBins = useMemo(() => {
        const bins = new Array(50).fill(0);
        for (const event of events) {
            const t = new Date(event.timestamp).getTime();
            const pct = (t - minDate.getTime()) / (maxDate.getTime() - minDate.getTime());
            const bin = Math.min(49, Math.floor(pct * 50));
            if (bin >= 0) bins[bin]++;
        }
        return bins;
    }, [events, minDate, maxDate]);

    const maxBin = Math.max(...dayBins, 1);

    const startDateStr = dateRange
        ? new Date(dateRange[0]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : minDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const endDateStr = dateRange
        ? new Date(dateRange[1]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : maxDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return (
        <div className="h-16 bg-agip-panel/95 backdrop-blur-xl border-t border-agip-border flex items-center px-4 gap-4 relative z-30">
            {/* Playback controls */}
            <div className="flex items-center gap-1">
                <button
                    onClick={() => handleRangeChange(0, 100)}
                    className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-white rounded hover:bg-white/5 transition-colors text-xs"
                    title="Reset"
                >
                    ⏮
                </button>
                <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className={`w-7 h-7 flex items-center justify-center rounded transition-colors text-xs ${isPlaying ? 'text-agip-cyan bg-agip-cyan/10' : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                    title={isPlaying ? 'Pause' : 'Play'}
                >
                    {isPlaying ? '⏸' : '▶'}
                </button>
            </div>

            {/* Date range labels */}
            <div className="text-[10px] font-mono text-slate-400 w-20">
                {startDateStr}
            </div>

            {/* Timeline bar with histogram */}
            <div className="flex-1 relative h-10">
                {/* Mini histogram */}
                <div className="absolute bottom-3 left-0 right-0 flex items-end gap-px h-6">
                    {dayBins.map((count, i) => {
                        const pct = i * 2; // Each bin is 2% of range
                        const inRange = pct >= rangeStart && pct <= rangeEnd;
                        return (
                            <div
                                key={i}
                                className="flex-1 rounded-t-sm transition-all duration-200"
                                style={{
                                    height: `${(count / maxBin) * 100}%`,
                                    minHeight: count > 0 ? '2px' : '0px',
                                    backgroundColor: inRange ? '#00f0ff' : '#1e293b',
                                    opacity: inRange ? 0.6 : 0.3,
                                }}
                            />
                        );
                    })}
                </div>

                {/* Range slider */}
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={rangeEnd}
                    onChange={(e) => handleRangeChange(rangeStart, parseInt(e.target.value))}
                    className="absolute bottom-0 left-0 right-0 w-full h-2 appearance-none bg-transparent cursor-pointer z-10"
                    style={{
                        background: `linear-gradient(to right, 
              rgba(255,255,255,0.05) 0%, 
              rgba(255,255,255,0.05) ${rangeStart}%, 
              rgba(0,240,255,0.2) ${rangeStart}%, 
              rgba(0,240,255,0.2) ${rangeEnd}%, 
              rgba(255,255,255,0.05) ${rangeEnd}%, 
              rgba(255,255,255,0.05) 100%)`,
                    }}
                />
            </div>

            {/* End date */}
            <div className="text-[10px] font-mono text-slate-400 w-20 text-right">
                {endDateStr}
            </div>

            {/* Timeline info */}
            <div className="h-6 w-px bg-agip-border" />
            <div className="text-[10px] font-mono text-slate-500">
                <span className="text-agip-cyan">{totalDays}</span>d span
            </div>
        </div>
    );
}
