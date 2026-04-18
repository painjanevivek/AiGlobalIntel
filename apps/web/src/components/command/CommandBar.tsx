'use client';

// ============================================
// AGIP — Command Bar (Top) with NL Query
// Purple Tactical Theme
// ============================================

import { useState, useCallback } from 'react';
import { useEventStore } from '@/stores/eventStore';
import { useMapStore } from '@/stores/mapStore';
import { CATEGORY_CONFIG, ALL_CATEGORIES } from '@/types';
import type { EventCategory } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface NLQueryResult {
    filters: {
        categories?: string[];
        severityMin?: number;
        severityMax?: number;
        dateFrom?: string;
        dateTo?: string;
        search?: string;
        country?: string;
    };
    interpretation: string;
    confidence: number;
}

export default function CommandBar() {
    const { searchQuery, setSearchQuery, setDateRange, setSeverityFilter } = useEventStore();
    const {
        toggleLayersPanel, layersPanelOpen, toggleSidebar, sidebarOpen,
        visibleLayers, toggleLayer, toggle3DMode, is3DMode, showAllLayers, hideAllLayers,
        toggleHeatmap, showHeatmap, toggleFinance, showFinance,
    } = useMapStore();
    const [showCategoryFilter, setShowCategoryFilter] = useState(false);
    const [nlMode, setNlMode] = useState(false);
    const [nlResult, setNlResult] = useState<NLQueryResult | null>(null);
    const [nlLoading, setNlLoading] = useState(false);
    const [inputValue, setInputValue] = useState('');

    const isNLQuery = (text: string) => {
        const nlPatterns = /^(show|find|where|what|display|list|search|filter|get|locate|give|how many|any|are there)/i;
        return nlPatterns.test(text.trim()) || text.length > 40;
    };

    const handleInputChange = (value: string) => {
        setInputValue(value);
        const isNL = isNLQuery(value);
        setNlMode(isNL);
        if (!isNL) {
            setSearchQuery(value);
            setNlResult(null);
        }
    };

    const handleNLQuery = useCallback(async () => {
        if (!inputValue.trim()) return;
        setNlLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/ai/query`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: inputValue }),
            });
            const json = await res.json();
            if (json.success) {
                const result: NLQueryResult = json.data;
                setNlResult(result);
                const { filters } = result;
                if (filters.categories?.length) {
                    hideAllLayers();
                    for (const cat of filters.categories) {
                        if (!visibleLayers.has(cat as EventCategory)) toggleLayer(cat as EventCategory);
                    }
                }
                if (filters.dateFrom || filters.dateTo) {
                    setDateRange([filters.dateFrom || new Date(0).toISOString(), filters.dateTo || new Date().toISOString()]);
                }
                if (filters.severityMin || filters.severityMax) {
                    setSeverityFilter([filters.severityMin || 1, filters.severityMax || 5]);
                }
                if (filters.search) setSearchQuery(filters.search);
                else if (filters.country) setSearchQuery(filters.country);
            }
        } catch (err) {
            console.error('NL Query failed:', err);
        } finally {
            setNlLoading(false);
        }
    }, [inputValue, hideAllLayers, toggleLayer, setDateRange, setSeverityFilter, setSearchQuery, visibleLayers]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && nlMode) { e.preventDefault(); handleNLQuery(); }
    };

    const clearQuery = () => {
        setInputValue('');
        setSearchQuery('');
        setNlResult(null);
        setNlMode(false);
        showAllLayers();
        setDateRange(null);
        setSeverityFilter([1, 5]);
    };

    return (
        <div className="h-12 bg-agip-panel/95 backdrop-blur-xl border-b border-agip-border flex items-center px-4 gap-3 relative z-40">
            {/* Logo */}
            <div className="flex items-center gap-2 mr-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-glow-purple">
                    <span className="text-xs font-bold text-white">AG</span>
                </div>
                <span className="text-xs font-bold tracking-widest neon-text-purple hidden lg:block">
                    AGIP
                </span>
            </div>

            <div className="h-6 w-px bg-purple-500/10" />

            {/* Search / NL Query */}
            <div className="relative flex-1 max-w-lg">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-xs">
                    {nlMode ? <span className="text-purple-400">🧠</span> : <span className="text-slate-500">🔍</span>}
                </div>
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={nlMode ? 'Ask: "Show conflicts in Eastern Europe last 7 days"' : 'Search events, countries, regions...'}
                    className={`w-full h-8 pl-8 pr-16 bg-agip-surface/80 border rounded-lg text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 font-mono transition-all ${nlMode
                        ? 'border-purple-500/30 focus:border-purple-500/50 focus:ring-purple-500/20'
                        : 'border-agip-border focus:border-purple-500/30 focus:ring-purple-500/15'
                        }`}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {nlLoading && <div className="w-4 h-4 border border-purple-500/50 border-t-purple-400 rounded-full animate-spin" />}
                    {nlMode && !nlLoading && inputValue && (
                        <button onClick={handleNLQuery}
                            className="text-[9px] font-mono px-1.5 py-0.5 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded hover:bg-purple-500/30 transition-colors">
                            AI ↵
                        </button>
                    )}
                    {inputValue && (
                        <button onClick={clearQuery} className="text-slate-500 hover:text-white text-xs ml-1">✕</button>
                    )}
                </div>
            </div>

            {/* NL Query result */}
            {nlResult && (
                <div className="hidden lg:flex items-center gap-1.5 px-2 py-1 bg-purple-500/10 border border-purple-500/20 rounded-lg text-[9px] font-mono text-purple-400 max-w-xs truncate">
                    <span className="opacity-60">AI:</span>
                    <span className="truncate">{nlResult.interpretation}</span>
                    <span className="opacity-60">{Math.round(nlResult.confidence * 100)}%</span>
                </div>
            )}

            <div className="h-6 w-px bg-purple-500/10" />

            {/* 2D / 3D Globe Toggle */}
            <div className="flex rounded-lg overflow-hidden border border-agip-border">
                <button
                    onClick={() => is3DMode && toggle3DMode()}
                    className={`px-2.5 h-8 text-[9px] font-mono uppercase tracking-wide transition-all ${!is3DMode
                        ? 'bg-purple-500/15 text-purple-400'
                        : 'text-slate-500 hover:text-slate-300'
                        }`}
                >
                    2D MAP
                </button>
                <button
                    onClick={() => !is3DMode && toggle3DMode()}
                    className={`px-2.5 h-8 text-[9px] font-mono uppercase tracking-wide transition-all ${is3DMode
                        ? 'bg-purple-500/15 text-purple-400'
                        : 'text-slate-500 hover:text-slate-300'
                        }`}
                >
                    3D GLOBE
                </button>
            </div>

            {/* Heatmap toggle */}
            <button
                onClick={toggleHeatmap}
                className={`px-3 h-8 text-[10px] font-mono uppercase tracking-wide rounded-lg border transition-all flex items-center gap-1.5 ${showHeatmap
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    : 'bg-agip-surface/50 text-slate-500 border-agip-border hover:text-slate-300 hover:border-purple-500/20'
                    }`}
            >
                🔥 Heat
            </button>

            {/* Finance toggle */}
            <button
                onClick={toggleFinance}
                className={`px-3 h-8 text-[10px] font-mono uppercase tracking-wide rounded-lg border transition-all flex items-center gap-1.5 ${showFinance
                    ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                    : 'bg-agip-surface/50 text-slate-500 border-agip-border hover:text-slate-300 hover:border-purple-500/20'
                    }`}
            >
                💰 Finance
            </button>

            {/* Layer toggle */}
            <button
                onClick={toggleLayersPanel}
                className={`px-3 h-8 text-[10px] font-mono uppercase tracking-wide rounded-lg border transition-all flex items-center gap-1.5 ${layersPanelOpen
                    ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                    : 'bg-agip-surface/50 text-slate-500 border-agip-border hover:text-slate-300 hover:border-purple-500/20'
                    }`}
            >
                ◉ Layers
            </button>

            {/* Category filters */}
            <button
                onClick={() => setShowCategoryFilter(!showCategoryFilter)}
                className={`px-3 h-8 text-[10px] font-mono uppercase tracking-wide rounded-lg border transition-all flex items-center gap-1.5 ${showCategoryFilter
                    ? 'bg-violet-500/15 text-violet-400 border-violet-500/30'
                    : 'bg-agip-surface/50 text-slate-500 border-agip-border hover:text-slate-300 hover:border-purple-500/20'
                    }`}
            >
                ⚙ Filters
            </button>

            <div className="h-6 w-px bg-purple-500/10" />

            {/* Sidebar toggle */}
            <button
                onClick={toggleSidebar}
                className={`px-3 h-8 text-[10px] font-mono uppercase tracking-wide rounded-lg border transition-all ${sidebarOpen
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-agip-surface/50 text-slate-500 border-agip-border hover:text-slate-300 hover:border-purple-500/20'
                    }`}
            >
                {sidebarOpen ? '◨' : '◧'} Intel
            </button>

            {/* Time */}
            <div className="hidden xl:flex items-center gap-2 text-[10px] font-mono text-purple-300/40">
                <span className="status-indicator bg-emerald-400" />
                <span>{new Date().toUTCString().slice(0, -4)} UTC</span>
            </div>

            {/* Category dropdown */}
            {showCategoryFilter && (
                <div className="absolute top-12 left-1/2 -translate-x-1/2 glass-panel-bright p-3 animate-fade-in z-50 w-[500px]">
                    <div className="grid grid-cols-3 gap-1">
                        {ALL_CATEGORIES.map((cat) => {
                            const config = CATEGORY_CONFIG[cat];
                            const isActive = visibleLayers.has(cat);
                            return (
                                <button
                                    key={cat}
                                    onClick={() => toggleLayer(cat)}
                                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-[10px] transition-all ${isActive
                                        ? 'bg-purple-500/[0.08]'
                                        : 'opacity-40 hover:opacity-70'
                                        }`}
                                >
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: isActive ? config.color : '#666' }} />
                                    <span className="truncate">{config.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
