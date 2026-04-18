'use client';

// ============================================
// AGIP — Risk Scoring Panel
// ============================================

import { useEventStore } from '@/stores/eventStore';
import { SEVERITY_COLORS } from '@/types';

export default function RiskScoring() {
    const { analytics } = useEventStore();

    const stabilityScore = analytics?.globalStabilityScore ?? 62;
    const criticalAlerts = analytics?.criticalAlerts ?? 0;
    const activeConflicts = analytics?.activeConflicts ?? 0;
    const totalEvents = analytics?.totalEvents ?? 0;

    const stabilityColor =
        stabilityScore >= 70 ? '#00ff88' :
            stabilityScore >= 40 ? '#ffb800' : '#ff3344';

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Risk Assessment
                </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Global Stability Score */}
                <div className="glass-panel p-4 text-center relative overflow-hidden">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-2">
                        Global Stability Index
                    </div>
                    <div className="relative w-24 h-24 mx-auto mb-2">
                        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                            <circle
                                cx="50" cy="50" r="40"
                                fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8"
                            />
                            <circle
                                cx="50" cy="50" r="40"
                                fill="none" stroke={stabilityColor} strokeWidth="8"
                                strokeDasharray={`${(stabilityScore / 100) * 251} 251`}
                                strokeLinecap="round"
                                style={{ filter: `drop-shadow(0 0 8px ${stabilityColor}40)` }}
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-2xl font-bold font-mono" style={{ color: stabilityColor }}>
                                {stabilityScore}
                            </span>
                        </div>
                    </div>
                    <div className="text-[10px] text-slate-400">
                        {stabilityScore >= 70 ? 'STABLE' : stabilityScore >= 40 ? 'ELEVATED RISK' : 'CRITICAL'}
                    </div>
                </div>

                {/* Quick stats */}
                <div className="grid grid-cols-2 gap-2">
                    <StatCard label="Total Events" value={totalEvents} color="#00f0ff" />
                    <StatCard label="Critical Alerts" value={criticalAlerts} color="#ff3344" />
                    <StatCard label="Active Conflicts" value={activeConflicts} color="#ff6b35" />
                    <StatCard label="Regions Affected" value={analytics?.topCountries?.length ?? 0} color="#ffb800" />
                </div>

                {/* Severity breakdown */}
                <div className="glass-panel p-3">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-3">
                        Severity Distribution
                    </div>
                    {[5, 4, 3, 2, 1].map((sev) => {
                        const count = Number(analytics?.severityDistribution?.[String(sev)] ?? 0);
                        const pct = totalEvents > 0 ? (count / totalEvents) * 100 : 0;
                        const labels = ['', 'Low', 'Moderate', 'Elevated', 'High', 'Critical'];
                        const color = SEVERITY_COLORS[sev];

                        return (
                            <div key={sev} className="flex items-center gap-2 mb-2 last:mb-0">
                                <span className="text-[10px] font-mono w-16 text-slate-400">
                                    {labels[sev]}
                                </span>
                                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-700"
                                        style={{
                                            width: `${pct}%`,
                                            backgroundColor: color,
                                            boxShadow: `0 0 6px ${color}40`,
                                        }}
                                    />
                                </div>
                                <span className="text-[10px] font-mono text-slate-500 w-8 text-right">
                                    {count}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* Top affected countries */}
                {analytics?.topCountries && (
                    <div className="glass-panel p-3">
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-3">
                            Most Affected Regions
                        </div>
                        {analytics.topCountries.slice(0, 8).map((c, i) => (
                            <div key={c.country} className="flex items-center gap-2 mb-1.5 last:mb-0">
                                <span className="text-[10px] font-mono text-slate-500 w-4">
                                    {i + 1}
                                </span>
                                <span className="text-xs text-slate-300 flex-1">{c.country}</span>
                                <span className="text-[10px] font-mono text-agip-cyan">{c.count}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
    return (
        <div className="glass-panel p-3 text-center">
            <div className="text-[9px] font-mono uppercase text-slate-500 mb-1">{label}</div>
            <div className="text-lg font-bold font-mono" style={{ color }}>
                {value.toLocaleString()}
            </div>
        </div>
    );
}
