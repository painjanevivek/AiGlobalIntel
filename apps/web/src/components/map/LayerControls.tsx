'use client';

// ============================================
// AGIP — Layer Controls Panel
// ============================================

import { useMapStore } from '@/stores/mapStore';
import { CATEGORY_CONFIG, ALL_CATEGORIES } from '@/types';
import type { EventCategory } from '@/types';

export default function LayerControls() {
    const {
        visibleLayers, toggleLayer, layerOpacity, setLayerOpacity,
        layersPanelOpen, toggleLayersPanel, showAllLayers, hideAllLayers,
        showHeatmap, toggleHeatmap, is3DMode, toggle3DMode, mapStyle, setMapStyle,
    } = useMapStore();

    if (!layersPanelOpen) return null;

    return (
        <div className="absolute top-14 left-3 z-30 w-72 glass-panel-bright animate-slide-in-right overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-agip-border">
                <h3 className="text-xs font-bold uppercase tracking-wider neon-text-cyan">
                    Intelligence Layers
                </h3>
                <button
                    onClick={toggleLayersPanel}
                    className="text-slate-400 hover:text-white transition-colors text-lg"
                >
                    ✕
                </button>
            </div>

            {/* Quick actions */}
            <div className="px-4 py-2 flex gap-2 border-b border-agip-border">
                <button
                    onClick={showAllLayers}
                    className="px-2 py-1 text-[10px] font-mono uppercase bg-agip-cyan/10 text-agip-cyan border border-agip-cyan/20 rounded hover:bg-agip-cyan/20 transition-colors"
                >
                    All On
                </button>
                <button
                    onClick={hideAllLayers}
                    className="px-2 py-1 text-[10px] font-mono uppercase bg-agip-red/10 text-agip-red border border-agip-red/20 rounded hover:bg-agip-red/20 transition-colors"
                >
                    All Off
                </button>
                <button
                    onClick={toggleHeatmap}
                    className={`px-2 py-1 text-[10px] font-mono uppercase border rounded transition-colors ${showHeatmap
                            ? 'bg-agip-amber/20 text-agip-amber border-agip-amber/30'
                            : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                        }`}
                >
                    Heatmap
                </button>
                <button
                    onClick={toggle3DMode}
                    className={`px-2 py-1 text-[10px] font-mono uppercase border rounded transition-colors ${is3DMode
                            ? 'bg-agip-purple/20 text-agip-purple border-agip-purple/30'
                            : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                        }`}
                >
                    3D
                </button>
            </div>

            {/* Layer list */}
            <div className="max-h-[60vh] overflow-y-auto">
                {ALL_CATEGORIES.map((cat) => {
                    const config = CATEGORY_CONFIG[cat];
                    const isVisible = visibleLayers.has(cat);
                    const opacity = layerOpacity[cat] || 0.85;

                    return (
                        <div
                            key={cat}
                            className={`px-4 py-2 border-b border-agip-border last:border-0 transition-all ${isVisible ? 'bg-white/[0.02]' : 'opacity-40'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => toggleLayer(cat)}
                                    className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${isVisible
                                            ? 'border-transparent'
                                            : 'border-slate-600'
                                        }`}
                                    style={{
                                        backgroundColor: isVisible ? config.color : 'transparent',
                                        boxShadow: isVisible ? `0 0 8px ${config.color}40` : 'none',
                                    }}
                                >
                                    {isVisible && (
                                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </button>

                                <span className="text-sm">{config.icon}</span>

                                <span className="text-xs font-medium text-slate-300 flex-1">
                                    {config.label}
                                </span>
                            </div>

                            {isVisible && (
                                <div className="mt-1.5 ml-7">
                                    <input
                                        type="range"
                                        min="0"
                                        max="1"
                                        step="0.05"
                                        value={opacity}
                                        onChange={(e) => setLayerOpacity(cat, parseFloat(e.target.value))}
                                        className="w-full h-1 rounded-full appearance-none cursor-pointer"
                                        style={{
                                            background: `linear-gradient(to right, ${config.color}, ${config.color}20)`,
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Map style selector */}
            <div className="px-4 py-3 border-t border-agip-border">
                <div className="text-[10px] font-mono uppercase text-slate-500 mb-2">Map Style</div>
                <div className="flex gap-1">
                    {[
                        { id: 'mapbox://styles/mapbox/dark-v11', label: 'Dark' },
                        { id: 'mapbox://styles/mapbox/satellite-streets-v12', label: 'Sat' },
                    ].map((s) => (
                        <button
                            key={s.id}
                            onClick={() => setMapStyle(s.id)}
                            className={`flex-1 px-2 py-1 text-[10px] font-mono uppercase rounded transition-colors ${mapStyle === s.id
                                    ? 'bg-agip-cyan/20 text-agip-cyan border border-agip-cyan/30'
                                    : 'bg-white/5 text-slate-400 border border-white/10 hover:text-white'
                                }`}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
