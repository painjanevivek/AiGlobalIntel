// ============================================
// AGIP — Map Store (Zustand)
// ============================================

import { create } from 'zustand';
import type { EventCategory, IntelEvent } from '@/types';

interface MapState {
    // Layer visibility
    visibleLayers: Set<EventCategory>;
    layerOpacity: Record<string, number>;
    toggleLayer: (category: EventCategory) => void;
    setLayerOpacity: (category: string, opacity: number) => void;
    showAllLayers: () => void;
    hideAllLayers: () => void;

    // Selected event
    selectedEvent: IntelEvent | null;
    setSelectedEvent: (event: IntelEvent | null) => void;

    // Map view
    mapStyle: string;
    setMapStyle: (style: string) => void;
    is3DMode: boolean;
    toggle3DMode: () => void;

    // View mode
    showHeatmap: boolean;
    toggleHeatmap: () => void;
    showFinance: boolean;
    toggleFinance: () => void;

    // Sidebar
    sidebarOpen: boolean;
    toggleSidebar: () => void;
    activePanel: string;
    setActivePanel: (panel: string) => void;

    // Layers panel
    layersPanelOpen: boolean;
    toggleLayersPanel: () => void;
}

const ALL_CATS: EventCategory[] = [
    'conflict', 'military_base', 'nuclear_site', 'sanctions', 'weather',
    'economic', 'cyber_incident', 'natural_disaster', 'infrastructure_outage',
    'maritime_chokepoint', 'aviation_incident', 'supply_chain', 'terror_alert',
    'satellite_observation',
];

export const useMapStore = create<MapState>((set, get) => ({
    visibleLayers: new Set<EventCategory>(ALL_CATS),
    layerOpacity: Object.fromEntries(ALL_CATS.map(c => [c, 0.85])),

    toggleLayer: (category) =>
        set((state) => {
            const next = new Set(state.visibleLayers);
            if (next.has(category)) next.delete(category);
            else next.add(category);
            return { visibleLayers: next };
        }),

    setLayerOpacity: (category, opacity) =>
        set((state) => ({
            layerOpacity: { ...state.layerOpacity, [category]: opacity },
        })),

    showAllLayers: () => set({ visibleLayers: new Set(ALL_CATS) }),
    hideAllLayers: () => set({ visibleLayers: new Set() }),

    selectedEvent: null,
    setSelectedEvent: (event) => set({ selectedEvent: event, activePanel: event ? 'details' : 'feed', sidebarOpen: event ? true : get().sidebarOpen }),

    mapStyle: 'mapbox://styles/mapbox/dark-v11',
    setMapStyle: (style) => set({ mapStyle: style }),

    is3DMode: false,
    toggle3DMode: () => set((s) => ({ is3DMode: !s.is3DMode })),

    showHeatmap: false,
    toggleHeatmap: () => set((s) => ({ showHeatmap: !s.showHeatmap })),

    showFinance: false,
    toggleFinance: () => set((s) => ({ showFinance: !s.showFinance })),

    sidebarOpen: true,
    toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

    activePanel: 'feed',
    setActivePanel: (panel) => set({ activePanel: panel }),

    layersPanelOpen: false,
    toggleLayersPanel: () => set((s) => ({ layersPanelOpen: !s.layersPanelOpen })),
}));
