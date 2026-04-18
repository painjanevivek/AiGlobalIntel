'use client';

// ============================================
// AGIP — Digital Twin Simulation Panel
// ============================================

import { useState, useEffect, useRef } from 'react';

interface Scenario {
    id: string;
    name: string;
    type: 'conflict' | 'disaster' | 'supply-chain' | 'cyber';
    description: string;
    steps: string[];
    duration: string;
    icon: string;
}

const SCENARIOS: Scenario[] = [
    {
        id: 'sc1', name: 'Baltic Escalation', type: 'conflict', icon: '⚔️',
        description: 'Simulates a military escalation scenario in the Baltic region with phased force deployments and alliance responses.',
        steps: ['Initial border incident detected', 'Diplomatic channels activated', 'NATO raises readiness level to BRAVO', 'Military mobilization in Suwałki corridor', 'Air defense systems activated', 'Maritime exclusion zone declared', 'Ceasefire negotiations initiated', 'De-escalation achieved'],
        duration: '72h simulated',
    },
    {
        id: 'sc2', name: 'Cascading Earthquake', type: 'disaster', icon: '🌋',
        description: 'Models a major seismic event with cascading infrastructure failures, tsunami propagation, and multi-nation relief response.',
        steps: ['M7.8 earthquake detected', 'Tsunami warning issued — 300km coastline', 'Power grid failure cascading across region', 'Communication infrastructure compromised', 'International relief mobilization begins', 'Aftershock M6.2 compounds damage', 'Maritime rescue operations underway', 'Reconstruction phase initiated'],
        duration: '168h simulated',
    },
    {
        id: 'sc3', name: 'Global Chip Shortage', type: 'supply-chain', icon: '📦',
        description: 'Simulates the impact of a major semiconductor supply chain disruption with economic cascading effects.',
        steps: ['TSMC production halt announced', 'Global semiconductor prices spike 40%', 'Automotive manufacturing slowdown', 'Consumer electronics shortages declared', 'Government stockpile releases activated', 'Alternative fab capacity negotiated', 'Emergency trade agreements formed', 'Gradual supply recovery begins'],
        duration: '90d simulated',
    },
    {
        id: 'sc4', name: 'Critical Infrastructure Attack', type: 'cyber', icon: '🔒',
        description: 'Models a coordinated cyber attack on critical infrastructure with cascading impacts across energy, financial, and communications sectors.',
        steps: ['Initial SCADA breach detected', 'Power grid anomalies reported', 'Banking systems show unusual activity', 'Emergency incident response activated', 'Attribution analysis underway', 'Backup systems engagement', 'International cyber coordination', 'Systems restoration and hardening'],
        duration: '48h simulated',
    },
];

const TYPE_COLORS: Record<string, string> = {
    conflict: '#ff3344',
    disaster: '#ff6600',
    'supply-chain': '#ffb800',
    cyber: '#00ff88',
};

export default function SimulationPanel() {
    const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
    const [isRunning, setIsRunning] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [progress, setProgress] = useState(0);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const startSimulation = (scenario: Scenario) => {
        setSelectedScenario(scenario);
        setIsRunning(true);
        setCurrentStep(0);
        setProgress(0);
    };

    useEffect(() => {
        if (!isRunning || !selectedScenario) return;

        intervalRef.current = setInterval(() => {
            setCurrentStep((prev) => {
                const next = prev + 1;
                if (next >= selectedScenario.steps.length) {
                    setIsRunning(false);
                    if (intervalRef.current) clearInterval(intervalRef.current);
                    return prev;
                }
                setProgress((next / selectedScenario.steps.length) * 100);
                return next;
            });
        }, 2000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isRunning, selectedScenario]);

    const stopSimulation = () => {
        setIsRunning(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
    };

    const resetSimulation = () => {
        stopSimulation();
        setSelectedScenario(null);
        setCurrentStep(0);
        setProgress(0);
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-agip-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="status-indicator bg-agip-purple" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Digital Twin
                    </h3>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 bg-agip-purple/15 text-agip-purple border border-agip-purple/20 rounded">
                    BETA
                </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
                {!selectedScenario ? (
                    /* Scenario selection */
                    <div className="space-y-2">
                        <div className="text-[10px] font-mono uppercase text-slate-500 mb-3">
                            Select Simulation Scenario
                        </div>
                        {SCENARIOS.map((scenario) => (
                            <button
                                key={scenario.id}
                                onClick={() => startSimulation(scenario)}
                                className="w-full glass-panel p-3 text-left hover:bg-white/[0.03] transition-all group"
                            >
                                <div className="flex items-center gap-2 mb-1.5">
                                    <span className="text-lg">{scenario.icon}</span>
                                    <span className="text-xs font-semibold text-white group-hover:text-agip-cyan transition-colors">
                                        {scenario.name}
                                    </span>
                                    <span
                                        className="ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded"
                                        style={{
                                            color: TYPE_COLORS[scenario.type],
                                            backgroundColor: `${TYPE_COLORS[scenario.type]}15`,
                                        }}
                                    >
                                        {scenario.type.toUpperCase()}
                                    </span>
                                </div>
                                <p className="text-[11px] text-slate-400 line-clamp-2">
                                    {scenario.description}
                                </p>
                                <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-500">
                                    <span>📋 {scenario.steps.length} phases</span>
                                    <span>⏱ {scenario.duration}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                ) : (
                    /* Running simulation */
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-lg">{selectedScenario.icon}</span>
                                <span className="text-sm font-bold text-white">{selectedScenario.name}</span>
                            </div>
                            <button
                                onClick={resetSimulation}
                                className="text-[10px] font-mono px-2 py-1 bg-white/5 text-slate-400 border border-white/10 rounded hover:text-white hover:bg-white/10 transition-colors"
                            >
                                ✕ Exit
                            </button>
                        </div>

                        {/* Progress bar */}
                        <div className="glass-panel p-3">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-mono text-slate-500">
                                    {isRunning ? 'SIMULATION RUNNING' : currentStep >= selectedScenario.steps.length - 1 ? 'SIMULATION COMPLETE' : 'PAUSED'}
                                </span>
                                <span className="text-[10px] font-mono text-agip-cyan">
                                    Phase {currentStep + 1}/{selectedScenario.steps.length}
                                </span>
                            </div>
                            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{
                                        width: `${progress}%`,
                                        backgroundColor: TYPE_COLORS[selectedScenario.type],
                                        boxShadow: `0 0 10px ${TYPE_COLORS[selectedScenario.type]}40`,
                                    }}
                                />
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => isRunning ? stopSimulation() : startSimulation(selectedScenario)}
                                className={`flex-1 py-2 text-[10px] font-mono uppercase rounded border transition-all ${isRunning
                                    ? 'bg-agip-red/15 text-agip-red border-agip-red/30 hover:bg-agip-red/25'
                                    : 'bg-agip-green/15 text-agip-green border-agip-green/30 hover:bg-agip-green/25'
                                    }`}
                            >
                                {isRunning ? '⏸ Pause' : '▶ Resume'}
                            </button>
                            <button
                                onClick={resetSimulation}
                                className="px-4 py-2 text-[10px] font-mono uppercase rounded border bg-white/5 text-slate-400 border-white/10 hover:text-white hover:bg-white/10 transition-colors"
                            >
                                ⏮ Reset
                            </button>
                        </div>

                        {/* Steps timeline */}
                        <div className="space-y-1">
                            <div className="text-[10px] font-mono uppercase text-slate-500 mb-2">
                                Simulation Phases
                            </div>
                            {selectedScenario.steps.map((step, i) => {
                                const isComplete = i < currentStep;
                                const isCurrent = i === currentStep;
                                const typeColor = TYPE_COLORS[selectedScenario.type];
                                return (
                                    <div
                                        key={i}
                                        className={`flex items-start gap-2.5 px-3 py-2 rounded transition-all ${isCurrent ? 'bg-white/[0.04]' : ''
                                            }`}
                                    >
                                        <div
                                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${isComplete ? 'border-transparent' : isCurrent ? 'border-transparent animate-pulse-glow' : 'border-slate-700'
                                                }`}
                                            style={{
                                                backgroundColor: isComplete || isCurrent ? typeColor : 'transparent',
                                                boxShadow: isCurrent ? `0 0 12px ${typeColor}60` : 'none',
                                            }}
                                        >
                                            {isComplete && (
                                                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                            {isCurrent && isRunning && (
                                                <div className="w-1.5 h-1.5 bg-white rounded-full" />
                                            )}
                                        </div>
                                        <span className={`text-[11px] leading-relaxed ${isComplete ? 'text-slate-400' : isCurrent ? 'text-white font-medium' : 'text-slate-600'
                                            }`}>
                                            {step}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
