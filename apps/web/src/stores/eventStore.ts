// ============================================
// AGIP — Event Store (Zustand)
// ============================================

import { create } from 'zustand';
import type { IntelEvent, AnalyticsSummary, TrendDataPoint } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface EventState {
    events: IntelEvent[];
    filteredEvents: IntelEvent[];
    liveEvents: IntelEvent[];
    analytics: AnalyticsSummary | null;
    trends: TrendDataPoint[];
    loading: boolean;
    error: string | null;

    // Filters
    searchQuery: string;
    dateRange: [string, string] | null;
    severityFilter: [number, number];

    // Actions
    fetchEvents: () => Promise<void>;
    fetchAnalytics: () => Promise<void>;
    fetchTrends: (days?: number) => Promise<void>;
    setSearchQuery: (query: string) => void;
    setDateRange: (range: [string, string] | null) => void;
    setSeverityFilter: (range: [number, number]) => void;
    addLiveEvent: (event: IntelEvent) => void;
    applyFilters: () => void;
}

export const useEventStore = create<EventState>((set, get) => ({
    events: [],
    filteredEvents: [],
    liveEvents: [],
    analytics: null,
    trends: [],
    loading: false,
    error: null,
    searchQuery: '',
    dateRange: null,
    severityFilter: [1, 5],

    fetchEvents: async () => {
        set({ loading: true, error: null });
        try {
            const res = await fetch(`${API_URL}/api/events?pageSize=200`);
            const json = await res.json();
            if (json.success) {
                set({ events: json.data, filteredEvents: json.data, loading: false });
            }
        } catch (err) {
            set({ error: 'Failed to fetch events', loading: false });
        }
    },

    fetchAnalytics: async () => {
        try {
            const res = await fetch(`${API_URL}/api/analytics/summary`);
            const json = await res.json();
            if (json.success) set({ analytics: json.data });
        } catch (err) {
            console.error('Failed to fetch analytics:', err);
        }
    },

    fetchTrends: async (days = 30) => {
        try {
            const res = await fetch(`${API_URL}/api/analytics/trends?days=${days}`);
            const json = await res.json();
            if (json.success) set({ trends: json.data });
        } catch (err) {
            console.error('Failed to fetch trends:', err);
        }
    },

    setSearchQuery: (query) => {
        set({ searchQuery: query });
        get().applyFilters();
    },

    setDateRange: (range) => {
        set({ dateRange: range });
        get().applyFilters();
    },

    setSeverityFilter: (range) => {
        set({ severityFilter: range });
        get().applyFilters();
    },

    addLiveEvent: (event) => {
        set((state) => ({
            liveEvents: [event, ...state.liveEvents].slice(0, 50),
            events: [event, ...state.events],
        }));
        get().applyFilters();
    },

    applyFilters: () => {
        const { events, searchQuery, dateRange, severityFilter } = get();
        let filtered = [...events];

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (e) =>
                    e.title.toLowerCase().includes(q) ||
                    e.description.toLowerCase().includes(q) ||
                    e.country.toLowerCase().includes(q) ||
                    e.category.toLowerCase().includes(q)
            );
        }

        if (dateRange) {
            const [from, to] = dateRange;
            filtered = filtered.filter((e) => {
                const t = new Date(e.timestamp).getTime();
                return t >= new Date(from).getTime() && t <= new Date(to).getTime();
            });
        }

        filtered = filtered.filter(
            (e) => e.severity >= severityFilter[0] && e.severity <= severityFilter[1]
        );

        set({ filteredEvents: filtered });
    },
}));
