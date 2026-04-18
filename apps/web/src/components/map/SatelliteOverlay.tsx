'use client';

// ============================================
// AGIP — Satellite Intelligence Overlay
// ============================================

import { useState } from 'react';
import { useMapStore } from '@/stores/mapStore';

interface SatellitePass {
    id: string;
    name: string;
    type: 'optical' | 'sar' | 'sigint' | 'elint';
    orbit: string;
    nextPass: string;
    coverage: string;
    resolution: string;
    status: 'active' | 'scheduled' | 'completed';
}

interface MonitoringZone {
    id: string;
    name: string;
    center: [number, number];
    radiusKm: number;
    priority: 'low' | 'medium' | 'high' | 'critical';
    lastObservation: string;
    changeDetected: boolean;
}

const SATELLITE_PASSES: SatellitePass[] = [
    { id: 's1', name: 'SENTINEL-2A', type: 'optical', orbit: 'Sun-Synchronous 786km', nextPass: '14:32 UTC', coverage: 'Eastern Europe', resolution: '10m', status: 'active' },
    { id: 's2', name: 'RADARSAT-C1', type: 'sar', orbit: 'Sun-Synchronous 600km', nextPass: '16:45 UTC', coverage: 'Middle East', resolution: '3m', status: 'scheduled' },
    { id: 's3', name: 'WORLDVIEW-3', type: 'optical', orbit: 'Sun-Synchronous 617km', nextPass: '09:15 UTC', coverage: 'East Asia - Taiwan Strait', resolution: '0.31m', status: 'completed' },
    { id: 's4', name: 'COSMO-SKYMED', type: 'sar', orbit: 'Sun-Synchronous 620km', nextPass: '22:08 UTC', coverage: 'Central Africa', resolution: '1m', status: 'scheduled' },
    { id: 's5', name: 'SIGINT-7', type: 'sigint', orbit: 'Low Earth 400km', nextPass: '11:52 UTC', coverage: 'South China Sea', resolution: 'RF Intercept', status: 'active' },
];

const MONITORING_ZONES: MonitoringZone[] = [
    { id: 'z1', name: 'Kaliningrad Enclave', center: [20.5, 54.7], radiusKm: 50, priority: 'critical', lastObservation: '2h ago', changeDetected: true },
    { id: 'z2', name: 'Natanz Nuclear Facility', center: [51.7, 33.5], radiusKm: 15, priority: 'critical', lastObservation: '6h ago', changeDetected: false },
    { id: 'z3', name: 'Spratly Islands', center: [114.0, 9.8], radiusKm: 100, priority: 'high', lastObservation: '4h ago', changeDetected: true },
    { id: 'z4', name: 'Bab el-Mandeb Strait', center: [43.3, 12.6], radiusKm: 30, priority: 'high', lastObservation: '1h ago', changeDetected: false },
    { id: 'z5', name: 'Severodvinsk Shipyard', center: [39.9, 64.6], radiusKm: 20, priority: 'medium', lastObservation: '12h ago', changeDetected: false },
];

const TYPE_COLORS: Record<string, string> = {
    optical: '#4488ff',
    sar: '#00ff88',
    sigint: '#ff3344',
    elint: '#ffb800',
};

const PRIORITY_COLORS: Record<string, string> = {
    low: '#00ff88',
    medium: '#ffb800',
    high: '#ff6600',
    critical: '#ff3344',
};

const STATUS_COLORS: Record<string, string> = {
    active: '#00ff88',
    scheduled: '#ffb800',
    completed: '#4488ff',
};

export default function SatelliteOverlay() {
    const [activeTab, setActiveTab] = useState<'passes' | 'zones'>('passes');

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="status-indicator bg-agip-blue" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Satellite Intel
                    </h3>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 bg-agip-blue/15 text-agip-blue border border-agip-blue/20 rounded">
                    BETA
                </span>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-agip-border">
                {(['passes', 'zones'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-2 text-[10px] font-mono uppercase tracking-wide transition-all ${activeTab === tab
                            ? 'text-agip-cyan border-b-2 border-agip-cyan bg-agip-cyan/[0.05]'
                            : 'text-slate-500 hover:text-slate-300'
                            }`}
                    >
                        {tab === 'passes' ? '🛰️ Sat Passes' : '🎯 Monitor Zones'}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {activeTab === 'passes' ? (
                    SATELLITE_PASSES.map((sat) => (
                        <div key={sat.id} className="glass-panel p-3">
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-bold font-mono text-white">{sat.name}</span>
                                <span
                                    className="text-[9px] font-mono px-1.5 py-0.5 rounded"
                                    style={{
                                        color: STATUS_COLORS[sat.status],
                                        backgroundColor: `${STATUS_COLORS[sat.status]}15`,
                                    }}
                                >
                                    {sat.status.toUpperCase()}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 mb-1">
                                <span
                                    className="text-[9px] font-mono px-1.5 py-0.5 rounded"
                                    style={{
                                        color: TYPE_COLORS[sat.type],
                                        backgroundColor: `${TYPE_COLORS[sat.type]}15`,
                                        border: `1px solid ${TYPE_COLORS[sat.type]}30`,
                                    }}
                                >
                                    {sat.type.toUpperCase()}
                                </span>
                                <span className="text-[10px] text-slate-400">{sat.orbit}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1 mt-2 text-[10px]">
                                <div><span className="text-slate-500">Next: </span><span className="text-agip-cyan font-mono">{sat.nextPass}</span></div>
                                <div><span className="text-slate-500">Res: </span><span className="text-slate-300">{sat.resolution}</span></div>
                                <div className="col-span-2"><span className="text-slate-500">Coverage: </span><span className="text-slate-300">{sat.coverage}</span></div>
                            </div>
                        </div>
                    ))
                ) : (
                    MONITORING_ZONES.map((zone) => (
                        <div
                            key={zone.id}
                            className={`glass-panel p-3 ${zone.changeDetected ? 'border-l-2' : ''}`}
                            style={zone.changeDetected ? { borderLeftColor: PRIORITY_COLORS[zone.priority] } : {}}
                        >
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-semibold text-white">{zone.name}</span>
                                {zone.changeDetected && (
                                    <span className="text-[8px] font-mono px-1.5 py-0.5 bg-agip-red/20 text-agip-red rounded animate-pulse-glow">
                                        CHANGE DETECTED
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-3 text-[10px]">
                                <span className="flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: PRIORITY_COLORS[zone.priority] }} />
                                    <span style={{ color: PRIORITY_COLORS[zone.priority] }}>{zone.priority}</span>
                                </span>
                                <span className="text-slate-500">📏 {zone.radiusKm}km radius</span>
                                <span className="text-slate-500 ml-auto">Last: {zone.lastObservation}</span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 mt-1">
                                {zone.center[1].toFixed(2)}°N, {zone.center[0].toFixed(2)}°E
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
