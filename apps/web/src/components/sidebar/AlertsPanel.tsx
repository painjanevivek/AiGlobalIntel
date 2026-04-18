'use client';

// ============================================
// AGIP — Alerts Panel
// ============================================

import { useState, useEffect } from 'react';
import { useEventStore } from '@/stores/eventStore';
import { CATEGORY_CONFIG, SEVERITY_COLORS, ALL_CATEGORIES } from '@/types';
import type { EventCategory, IntelEvent } from '@/types';

interface AlertRule {
    id: string;
    name: string;
    categories: EventCategory[];
    minSeverity: number;
    active: boolean;
}

interface TriggeredAlert {
    id: string;
    ruleId: string;
    event: IntelEvent;
    timestamp: string;
    acknowledged: boolean;
}

const DEFAULT_RULES: AlertRule[] = [
    { id: 'r1', name: 'Critical Events', categories: ALL_CATEGORIES as EventCategory[], minSeverity: 5, active: true },
    { id: 'r2', name: 'Conflict Alerts', categories: ['conflict', 'terror_alert'], minSeverity: 4, active: true },
    { id: 'r3', name: 'Cyber Threats', categories: ['cyber_incident'], minSeverity: 3, active: true },
    { id: 'r4', name: 'Nuclear Monitoring', categories: ['nuclear_site'], minSeverity: 3, active: false },
    { id: 'r5', name: 'Maritime Security', categories: ['maritime_chokepoint'], minSeverity: 4, active: true },
];

export default function AlertsPanel() {
    const [rules, setRules] = useState<AlertRule[]>(DEFAULT_RULES);
    const [triggeredAlerts, setTriggeredAlerts] = useState<TriggeredAlert[]>([]);
    const { liveEvents } = useEventStore();

    // Check live events against alert rules
    useEffect(() => {
        if (liveEvents.length === 0) return;
        const latest = liveEvents[0];

        for (const rule of rules) {
            if (!rule.active) continue;
            if (
                rule.categories.includes(latest.category as EventCategory) &&
                latest.severity >= rule.minSeverity
            ) {
                setTriggeredAlerts((prev) => [
                    {
                        id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                        ruleId: rule.id,
                        event: latest,
                        timestamp: new Date().toISOString(),
                        acknowledged: false,
                    },
                    ...prev,
                ].slice(0, 50));
                break;
            }
        }
    }, [liveEvents, rules]);

    const toggleRule = (ruleId: string) => {
        setRules((prev) =>
            prev.map((r) => r.id === ruleId ? { ...r, active: !r.active } : r)
        );
    };

    const acknowledgeAlert = (alertId: string) => {
        setTriggeredAlerts((prev) =>
            prev.map((a) => a.id === alertId ? { ...a, acknowledged: true } : a)
        );
    };

    const unacknowledgedCount = triggeredAlerts.filter((a) => !a.acknowledged).length;

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className={`status-indicator ${unacknowledgedCount > 0 ? 'bg-agip-red' : 'bg-agip-green'}`} />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Alert System
                    </h3>
                </div>
                {unacknowledgedCount > 0 && (
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-agip-red/20 text-agip-red rounded-full animate-pulse-glow">
                        {unacknowledgedCount} active
                    </span>
                )}
            </div>

            <div className="flex-1 overflow-y-auto">
                {/* Alert Rules */}
                <div className="border-b border-agip-border">
                    <div className="px-4 py-2 text-[10px] font-mono uppercase text-slate-500 tracking-wider">
                        Alert Rules
                    </div>
                    {rules.map((rule) => (
                        <div
                            key={rule.id}
                            className="px-4 py-2 flex items-center gap-3 border-b border-agip-border last:border-0 hover:bg-white/[0.02] transition-colors"
                        >
                            <button
                                onClick={() => toggleRule(rule.id)}
                                className={`w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center transition-all ${rule.active
                                    ? 'bg-agip-green border-agip-green'
                                    : 'border-slate-600 bg-transparent'
                                    }`}
                            >
                                {rule.active && (
                                    <svg className="w-2 h-2 text-agip-bg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </button>
                            <div className="flex-1 min-w-0">
                                <div className="text-xs text-slate-300">{rule.name}</div>
                                <div className="text-[10px] text-slate-500">
                                    Sev ≥ {rule.minSeverity} · {rule.categories.length} categories
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Triggered Alerts */}
                <div>
                    <div className="px-4 py-2 text-[10px] font-mono uppercase text-slate-500 tracking-wider flex items-center justify-between">
                        <span>Triggered Alerts</span>
                        <span className="text-agip-cyan">{triggeredAlerts.length}</span>
                    </div>

                    {triggeredAlerts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                            <span className="text-2xl mb-2">🔔</span>
                            <span className="text-[10px]">No alerts triggered yet</span>
                            <span className="text-[9px] text-slate-600 mt-1">Monitoring live events...</span>
                        </div>
                    ) : (
                        triggeredAlerts.map((alert) => {
                            const config = CATEGORY_CONFIG[alert.event.category as EventCategory];
                            const sevColor = SEVERITY_COLORS[alert.event.severity];
                            return (
                                <div
                                    key={alert.id}
                                    className={`px-4 py-2.5 border-b border-agip-border transition-all ${alert.acknowledged
                                        ? 'opacity-50'
                                        : 'bg-agip-red/[0.03] border-l-2 border-l-agip-red'
                                        }`}
                                >
                                    <div className="flex items-start gap-2">
                                        <span className="text-xs mt-0.5">{config?.icon || '⚠️'}</span>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-xs text-slate-200 font-medium truncate">
                                                {alert.event.title}
                                            </div>
                                            <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500">
                                                <span style={{ color: sevColor }}>● Sev {alert.event.severity}</span>
                                                <span>{alert.event.country}</span>
                                            </div>
                                        </div>
                                        {!alert.acknowledged && (
                                            <button
                                                onClick={() => acknowledgeAlert(alert.id)}
                                                className="text-[9px] font-mono px-2 py-1 bg-white/5 text-slate-400 border border-white/10 rounded hover:bg-white/10 hover:text-white transition-colors"
                                            >
                                                ACK
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
