'use client';

// ============================================
// AGIP — Main Dashboard Page
// Purple Tactical Intelligence Theme
// ============================================

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import CommandBar from '@/components/command/CommandBar';
import IncidentFeed from '@/components/sidebar/IncidentFeed';
import EventDetails from '@/components/sidebar/EventDetails';
import RiskScoring from '@/components/sidebar/RiskScoring';
import AnalyticsWidgets from '@/components/sidebar/AnalyticsWidgets';
import NewsFeed from '@/components/sidebar/NewsFeed';
import PredictiveRisk from '@/components/sidebar/PredictiveRisk';
import AlertsPanel from '@/components/sidebar/AlertsPanel';
import OSINTPanel from '@/components/sidebar/OSINTPanel';
import SatelliteOverlay from '@/components/map/SatelliteOverlay';
import SimulationPanel from '@/components/simulation/SimulationPanel';
import FinancePanel from '@/components/sidebar/FinancePanel';
import LayerControls from '@/components/map/LayerControls';
import Timeline from '@/components/timeline/Timeline';
import { useMapStore } from '@/stores/mapStore';
import { useEventStore } from '@/stores/eventStore';
import { intelSocket } from '@/lib/websocket';

const GlobalMap = dynamic(() => import('@/components/map/GlobalMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full flex items-center justify-center bg-agip-bg">
            <div className="text-center">
                <div className="w-16 h-16 border-2 border-purple-500/30 border-t-purple-400 rounded-full animate-spin mx-auto mb-4" />
                <div className="text-sm font-mono neon-text-purple animate-pulse-glow">
                    INITIALIZING GLOBAL MAP...
                </div>
                <div className="text-[10px] text-purple-300/30 mt-2 font-mono">
                    AGIP Intelligence Platform v2.0
                </div>
            </div>
        </div>
    ),
});

type SidebarTab = {
    id: string;
    label: string;
    icon: string;
    group: 'primary' | 'intel' | 'advanced';
};

const sidebarTabs: SidebarTab[] = [
    { id: 'feed', label: 'Feed', icon: '📡', group: 'primary' },
    { id: 'details', label: 'Details', icon: '🎯', group: 'primary' },
    { id: 'risk', label: 'Risk', icon: '⚠️', group: 'primary' },
    { id: 'analytics', label: 'Charts', icon: '📊', group: 'primary' },
    { id: 'news', label: 'News', icon: '📰', group: 'intel' },
    { id: 'alerts', label: 'Alerts', icon: '🔔', group: 'intel' },
    { id: 'predict', label: 'Predict', icon: '🧠', group: 'advanced' },
    { id: 'osint', label: 'OSINT', icon: '🔓', group: 'advanced' },
    { id: 'satellite', label: 'Sat', icon: '🛰️', group: 'advanced' },
    { id: 'simulation', label: 'Sim', icon: '🔮', group: 'advanced' },
    { id: 'finance', label: 'Finance', icon: '💰', group: 'intel' },
];

export default function DashboardPage() {
    const { sidebarOpen, activePanel, setActivePanel } = useMapStore();
    const { fetchEvents, fetchAnalytics, fetchTrends, addLiveEvent } = useEventStore();
    const [alertToast, setAlertToast] = useState<{ title: string; severity: number } | null>(null);

    useEffect(() => {
        fetchEvents();
        fetchAnalytics();
        fetchTrends(30);
    }, [fetchEvents, fetchAnalytics, fetchTrends]);

    useEffect(() => {
        intelSocket.connect();
        const unsubscribe = intelSocket.subscribe((event) => {
            addLiveEvent(event);
            if (event.severity >= 4) {
                setAlertToast({ title: event.title, severity: event.severity });
                setTimeout(() => setAlertToast(null), 5000);
            }
        });
        return () => { unsubscribe(); intelSocket.disconnect(); };
    }, [addLiveEvent]);

    const renderPanel = () => {
        switch (activePanel) {
            case 'feed': return <IncidentFeed />;
            case 'details': return <EventDetails />;
            case 'risk': return <RiskScoring />;
            case 'analytics': return <AnalyticsWidgets />;
            case 'news': return <NewsFeed />;
            case 'alerts': return <AlertsPanel />;
            case 'predict': return <PredictiveRisk />;
            case 'osint': return <OSINTPanel />;
            case 'satellite': return <SatelliteOverlay />;
            case 'simulation': return <SimulationPanel />;
            case 'finance': return <FinancePanel />;
            default: return <IncidentFeed />;
        }
    };

    return (
        <div className="h-screen w-screen flex flex-col overflow-hidden bg-agip-bg">
            <CommandBar />

            <div className="flex-1 flex overflow-hidden relative">
                {/* Map */}
                <div className="flex-1 relative">
                    <GlobalMap />
                    <LayerControls />

                    {/* Alert toast */}
                    {alertToast && (
                        <div className="absolute top-16 right-4 z-50 animate-slide-in-right">
                            <div className={`glass-panel-bright px-4 py-3 max-w-sm border-l-2 ${alertToast.severity >= 5 ? 'border-l-red-500' : 'border-l-amber-500'}`}>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold animate-pulse-glow ${alertToast.severity >= 5 ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                        {alertToast.severity >= 5 ? '🚨 CRITICAL' : '⚠️ ALERT'}
                                    </span>
                                </div>
                                <div className="text-xs text-white font-medium truncate">{alertToast.title}</div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Sidebar — Purple themed */}
                {sidebarOpen && (
                    <div className="w-80 xl:w-96 flex flex-col bg-agip-panel/60 backdrop-blur-xl border-l border-purple-500/[0.08] animate-slide-in-right">
                        {/* Tab rows */}
                        <div className="border-b border-purple-500/[0.08]">
                            <div className="flex">
                                {sidebarTabs.filter(t => t.group === 'primary').map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActivePanel(tab.id)}
                                        className={`flex-1 py-2 text-[9px] font-mono uppercase tracking-wide transition-all flex items-center justify-center gap-1 ${activePanel === tab.id
                                            ? 'text-purple-400 border-b-2 border-purple-500 bg-purple-500/[0.06]'
                                            : 'text-slate-500 hover:text-slate-300 hover:bg-purple-500/[0.02]'
                                            }`}
                                    >
                                        <span className="text-xs">{tab.icon}</span>
                                        <span className="hidden xl:inline">{tab.label}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="flex border-t border-purple-500/[0.05]">
                                {sidebarTabs.filter(t => t.group !== 'primary').map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActivePanel(tab.id)}
                                        className={`flex-1 py-1.5 text-[8px] font-mono uppercase tracking-wide transition-all flex items-center justify-center gap-1 ${activePanel === tab.id
                                            ? 'text-purple-400 border-b-2 border-purple-500 bg-purple-500/[0.06]'
                                            : 'text-slate-600 hover:text-slate-400 hover:bg-purple-500/[0.02]'
                                            }`}
                                    >
                                        <span className="text-[10px]">{tab.icon}</span>
                                        <span className="hidden xl:inline">{tab.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 overflow-hidden">
                            {renderPanel()}
                        </div>
                    </div>
                )}
            </div>

            <Timeline />
        </div>
    );
}
